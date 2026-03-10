import express from 'express';
import fs from 'fs';
import path from 'path';

import { renderTemplate } from '../utils/renderHTML';
import { htmlToPdf } from '../utils/htmlToPdf';
import { mergePdfBuffers } from '../utils/mergePdf';
import { fileToPdfBuffer } from '../utils/fileToPdf';
import type { DocumentInfo, FormData as ServerFormData, TemplateData } from '../types';
import { ANNEXURE_MAP } from '../config/annexureMap';
import * as Mappings from '../mappings';

const router = express.Router();

/* =========================================================
   LETTER TEMPLATE MAP
   ========================================================= */
const LETTER_MAP: Record<string, string> = {
    bank: 'bank_intimation.html',
    dav: 'dav_intimation.html',
    afgis: 'afgis_affidavit.html',
    afa: 'afa_intimation.html',
    afwwa: 'awwa_intimation.html',
    fas: 'fas_benefit.html',
    afgis_investments: 'afgis_investments.html',
    avic_claim: 'avic_claim.html',
};

function sanitizePathSegment(value: string): string | null {
    const trimmed = value.trim();
    if (!trimmed) return null;
    if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) return null;
    if (trimmed === '.' || trimmed === '..') return null;
    return trimmed;
}

function normalizeCaseId(value: string): string | null {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const replaced = trimmed.replace(/[^a-zA-Z0-9._-]+/g, '_');
    const collapsed = replaced.replace(/_+/g, '_');
    const cleaned = collapsed.replace(/^[._-]+/, '').replace(/[._-]+$/, '');
    if (!cleaned) return null;
    if (cleaned === '.' || cleaned === '..') return null;
    return cleaned;
}

function getDocStorageName(doc: DocumentInfo): string | null {
    if (doc.storageName) return path.basename(doc.storageName);
    const ext = doc.name ? path.extname(doc.name) : '';
    const safeId = sanitizePathSegment(doc.id);
    if (!safeId) return null;
    return `${safeId}${ext}`;
}
router.get('/static/form222', (req, res) => {
    const filePath = path.join(process.cwd(), 'templates', 'FORM_222.pdf');

    if (fs.existsSync(filePath)) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename="Form_222.pdf"');

        const fileStream = fs.createReadStream(filePath);
        fileStream.pipe(res);
    } else {
        res.status(404).json({ message: 'Static form not found' });
    }
});

router.post('/:letterType', async (req, res) => {
    try {
        const { letterType } = req.params;
        const body = req.body as Partial<ServerFormData>;
        const documents: DocumentInfo[] = (body.documents as DocumentInfo[] | undefined) ?? [];
        const rawCaseId =
            (body.veteranDetails as ServerFormData['veteranDetails'] | undefined)?.serviceNumber ??
            (typeof (req.body as { caseId?: unknown }).caseId === 'string'
                ? (req.body as { caseId: string }).caseId
                : undefined);
        const caseId = rawCaseId ? normalizeCaseId(rawCaseId) : null;

        const template = LETTER_MAP[letterType];
        const annexureIds = ANNEXURE_MAP[letterType];

        if (!template || !annexureIds) {
            return res.status(400).json({ message: 'Invalid letter type' });
        }

        if (annexureIds.length > 0 && !caseId) {
            return res.status(400).json({ message: 'Missing or invalid service number' });
        }

        const formData = body as ServerFormData;

        const annexureInputs: string[] = [];

        if (caseId && annexureIds.length > 0) {
            const caseDir = path.join(process.cwd(), 'uploads', caseId);
            const missingAnnexures: string[] = [];

            for (const annexureId of annexureIds) {
                const doc = documents.find(d => d.id === annexureId);
                if (!doc || doc.status !== 'UPLOADED') {
                    missingAnnexures.push(annexureId);
                    continue;
                }

                // Prioritize Vercel Blob URL
                if (doc.url) {
                    annexureInputs.push(doc.url);
                    continue;
                }

                // Fallback to local storage
                const storageName = getDocStorageName(doc);
                if (!storageName) {
                    missingAnnexures.push(annexureId);
                    continue;
                }

                const filePath = path.join(caseDir, storageName);
                if (!fs.existsSync(filePath)) {
                    missingAnnexures.push(annexureId);
                    continue;
                }

                annexureInputs.push(filePath);
            }

            if (missingAnnexures.length > 0) {
                return res.status(400).json({
                    message: 'Missing required annexure documents',
                    missingAnnexures,
                });
            }
        }

        /* 0️⃣ Map Data */
        let mappedData: TemplateData = {};
        switch (letterType) {
            case 'bank':
                mappedData = Mappings.mapBankIntimation(formData);
                break;
            case 'dav':
                mappedData = Mappings.mapDAVIntimation(formData);
                break;
            case 'afgis':
                mappedData = Mappings.mapAFGISAffidavit(formData);
                break;
            case 'afa':
                mappedData = Mappings.mapAFAIntimation(formData);
                break;
            case 'afwwa':
                mappedData = Mappings.mapAWWAIntimation(formData);
                break;
            case 'fas':
                mappedData = Mappings.mapFamilyPensionIntimation(formData);
                break;
            case 'afgis_investments':
                mappedData = Mappings.mapAFGISInvestments(formData);
                break;
            case 'avic_claim':
                mappedData = Mappings.mapAVICClaim(formData);
                break;
            default:
                return res.status(400).json({ message: 'Invalid letter type' });
        }

        /* 1️⃣ Letter PDF */
        const html = renderTemplate(template, mappedData);
        const letterPdf = await htmlToPdf(html);

        /* 2️⃣ Filter annexure documents */
        const annexurePdfs: Buffer[] = [];

        for (const input of annexureInputs) {
            const pdf = await fileToPdfBuffer(input);
            annexurePdfs.push(pdf);
        }

        /* 3️⃣ Merge in correct order */
        const finalPdf = await mergePdfBuffers([
            letterPdf,
            ...annexurePdfs,
        ]);

        /* 4️⃣ Send */
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
            'Content-Disposition',
            `attachment; filename="${letterType.toUpperCase()}_Letter.pdf"`
        );
        res.send(finalPdf);

    } catch (err) {
        console.error('Generate Error:', err);
        res.status(500).json({ message: 'PDF generation failed' });
    }
});

export default router;

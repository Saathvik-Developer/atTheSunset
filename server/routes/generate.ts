import express from 'express';
import fs from 'fs';
import path from 'path';
import { Packer, Paragraph, TextRun, AlignmentType } from 'docx';

import { fileToImageBuffer } from '../utils/fileToImageBuffer';
import type { DocumentInfo, FormData as ServerFormData, TemplateData } from '../types';
import { ANNEXURE_MAP } from '../config/annexureMap';
import * as Mappings from '../mappings';
import {
    buildBankDocx, buildDavDocx, buildAfgisDocx, buildAfaDocx,
    buildAwwaDocx, buildFasDocx, buildAfgisInvestmentsDocx, buildAvicClaimDocx, buildForm222Templater,
    createAnnexureSection, defaultRunOptions
} from '../docx-templates';

const DOC_NAMES: Record<string, string> = {
    'ppo': 'PPO Copy',
    'death_cert': 'Death Certificate',
    'marriage_cert': 'Marriage Certificate',
    'bank_passbook': 'Bank Passbook / Cheque',
    'afwwa_card': 'AFWWA Card Copy',
    'aadhar_card': 'Aadhaar Card',
    'pan_card': 'PAN Card',
    'legal_heir_cert': 'Legal Heir Certificate'
};

const router = express.Router();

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

        const annexureIds = ANNEXURE_MAP[letterType] || [];

        if (annexureIds.length > 0 && !caseId) {
            return res.status(400).json({ message: 'Missing or invalid service number' });
        }

        const formData = body as ServerFormData;
        const annexureInputs: string[] = [];
        const annexureNames: string[] = [];

        if (caseId && annexureIds.length > 0) {
            const caseDir = path.join(process.cwd(), 'uploads', caseId);
            const missingAnnexures: string[] = [];

            for (const annexureId of annexureIds) {
                const doc = documents.find(d => d.id === annexureId);
                // For optional documents like legal_heir_cert, they may not be present
                if (!doc || doc.status !== 'UPLOADED') {
                    // if it's required (default) we might track missing, but for now we just skip optional ones if not found
                    // Wait, ANNEXURE_MAP defines expected. Let's just skip if not present. The frontend warns if required missing.
                    continue;
                }

                const humanReadableName = DOC_NAMES[annexureId] || doc.name;

                if (doc.url && doc.url.startsWith('http')) {
                    annexureInputs.push(doc.url);
                    annexureNames.push(humanReadableName);
                    continue;
                }

                let filePath = '';
                if (doc.url && doc.url.startsWith('/api/files/')) {
                    const parts = doc.url.split('/');
                    if (parts.length >= 5) {
                        filePath = path.join(process.cwd(), 'uploads', parts[3], parts.slice(4).join('/'));
                    }
                }
                
                if (!filePath || !fs.existsSync(filePath)) {
                    const storageName = getDocStorageName(doc);
                    if (storageName) {
                        filePath = path.join(caseDir, storageName);
                    }
                }

                if (filePath && fs.existsSync(filePath)) {
                    annexureInputs.push(filePath);
                    annexureNames.push(humanReadableName);
                }
            }
        }

        let mappedData: TemplateData = {};
        let docGenerator: ((data: Record<string, string>, annexures?: any[]) => any) | null = null;

        switch (letterType) {
            case 'bank':
                mappedData = Mappings.mapBankIntimation(formData);
                docGenerator = buildBankDocx;
                break;
            case 'dav':
                mappedData = Mappings.mapDAVIntimation(formData);
                docGenerator = buildDavDocx;
                break;
            case 'afgis':
                mappedData = Mappings.mapAFGISAffidavit(formData);
                docGenerator = buildAfgisDocx;
                break;
            case 'afa':
                mappedData = Mappings.mapAFAIntimation(formData);
                docGenerator = buildAfaDocx;
                break;
            case 'afwwa':
                mappedData = Mappings.mapAWWAIntimation(formData);
                docGenerator = buildAwwaDocx;
                break;
            case 'fas':
                mappedData = Mappings.mapFamilyPensionIntimation(formData);
                docGenerator = buildFasDocx;
                break;
            case 'afgis_investments':
                mappedData = Mappings.mapAFGISInvestments(formData);
                docGenerator = buildAfgisInvestmentsDocx;
                break;
            case 'avic_claim':
                mappedData = Mappings.mapAVICClaim(formData);
                docGenerator = buildAvicClaimDocx;
                break;
            case 'form222':
                mappedData = Mappings.mapForm222(formData);
                break;
            default:
                return res.status(400).json({ message: 'Invalid letter type' });
        }

        const annexureSections: any[] = [];

        // Process Annexures
        for (let i = 0; i < annexureInputs.length; i++) {
            const input = annexureInputs[i];
            const name = annexureNames[i];
            
            try {
                const imgData = await fileToImageBuffer(input);
                if (imgData) {
                    annexureSections.push(createAnnexureSection(imgData.buffer, imgData.extension, name));
                } else {
                    // PDF or other - add placeholder
                    annexureSections.push({
                        properties: { type: "nextPage" as any },
                        children: [
                            new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [
                                    new TextRun({ 
                                        text: `[Annexure: ${name}]`, 
                                        bold: true,
                                        ...defaultRunOptions 
                                    }),
                                ],
                            }),
                            new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [
                                    new TextRun({ 
                                        text: `(This file was uploaded as a PDF and cannot be embedded directly in the DOCX file. Please attach it separately.)`,
                                        ...defaultRunOptions
                                    }),
                                ],
                            })
                        ]
                    });
                }
            } catch (err) {
                console.error(`Failed to process annexure ${input}:`, err);
            }
        }

        let docxBuffer: Buffer;
        if (letterType === 'form222') {
            docxBuffer = buildForm222Templater(mappedData as Record<string, string>);
        } else {
            const doc = docGenerator!(mappedData as Record<string, string>, annexureSections);
            docxBuffer = await Packer.toBuffer(doc);
        }

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
        res.setHeader(
            'Content-Disposition',
            `attachment; filename="${letterType.toUpperCase()}_Letter.docx"`
        );
        res.send(docxBuffer);

    } catch (err) {
        console.error('Generate Error:', err);
        res.status(500).json({ message: 'DOCX generation failed' });
    }
});

export default router;

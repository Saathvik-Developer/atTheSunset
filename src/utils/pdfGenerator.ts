import { PDFDocument } from 'pdf-lib';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { renderTemplate } from './templateRenderer';
import { ANNEXURE_MAP } from '@/config/annexureMap';
import * as Mappings from '@/mappings';
import { FormData } from '@/context/FormContext';

/**
 * Generates a PDF for a given letter type and merges it with uploaded annexures.
 */
export async function generateClientSidePdf(
    letterType: string,
    formData: FormData
): Promise<Blob> {
    // 1. Get mapped data for the template
    let mappedData: Record<string, any> = {};
    const mappingFuncs: Record<string, any> = {
        bank: Mappings.mapBankIntimation,
        dav: Mappings.mapDAVIntimation,
        afgis: Mappings.mapAFGISAffidavit,
        afa: Mappings.mapAFAIntimation,
        afwwa: Mappings.mapAWWAIntimation,
        fas: Mappings.mapFamilyPensionIntimation,
        afgis_investments: Mappings.mapAFGISInvestments,
        avic_claim: Mappings.mapAVICClaim,
    };

    if (mappingFuncs[letterType]) {
        mappedData = mappingFuncs[letterType](formData);
    }

    // 2. Fetch the template
    // Note: We'll fetch from /templates which should be in public folder
    const response = await fetch(`/templates/${letterType === 'bank' ? 'bank_intimation.html' :
        letterType === 'dav' ? 'dav_intimation.html' :
            letterType === 'afgis' ? 'afgis_affidavit.html' :
                letterType === 'afa' ? 'afa_intimation.html' :
                    letterType === 'afwwa' ? 'awwa_intimation.html' :
                        letterType === 'fas' ? 'fas_benefit.html' :
                            letterType === 'afgis_investments' ? 'afgis_investments.html' :
                                'avic_claim.html'}`);

    if (!response.ok) throw new Error(`Failed to fetch template for ${letterType}`);
    const templateText = await response.text();

    // 3. Render HTML
    const renderedHtml = renderTemplate(templateText, mappedData);

    // 4. Fetch CSS to inject
    const cssResponse = await fetch('/templates/shared-styles.css');
    const cssText = cssResponse.ok ? await cssResponse.text() : '';

    // 5. Convert HTML to PDF using a hidden container
    const container = document.createElement('div');
    container.style.position = 'absolute';
    container.style.left = '-9999px';
    container.style.top = '0';
    container.style.width = '210mm'; // Standard A4 width

    // Inject CSS into a style tag inside the container
    const styleTag = document.createElement('style');
    styleTag.textContent = cssText;
    container.appendChild(styleTag);

    const contentDiv = document.createElement('div');
    contentDiv.innerHTML = renderedHtml;
    container.appendChild(contentDiv);

    document.body.appendChild(container);

    // Wait for dynamic assets and fonts
    await new Promise(r => setTimeout(r, 500));
    if ((document as any).fonts) {
        await (document as any).fonts.ready;
    }

    const canvas = await html2canvas(container, {
        scale: 4, // Increased scale for better quality
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        windowWidth: 794, // 210mm at 96 DPI
        onclone: (clonedDoc) => {
            // Ensure the container is visible in the clone for canvas capture
            const clonedContainer = clonedDoc.querySelector('div[style*="left: -9999px"]');
            if (clonedContainer) {
                (clonedContainer as HTMLElement).style.left = '0';
                (clonedContainer as HTMLElement).style.position = 'relative';
            }
        }
    });

    document.body.removeChild(container);

    const imgData = canvas.toDataURL('image/jpeg', 1.0);
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfPageHeight = pdf.internal.pageSize.getHeight();

    // Calculate rendered content height in mm
    const contentHeightMm = (canvas.height * pdfWidth) / canvas.width;

    // Official letters must fit on a single A4 page.
    // If content is taller than the page, scale it down to fit.
    if (contentHeightMm <= pdfPageHeight) {
        pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, contentHeightMm);
    } else {
        // Scale down to fit entire content on one page
        const scale = pdfPageHeight / contentHeightMm;
        const scaledWidth = pdfWidth * scale;
        const xOffset = (pdfWidth - scaledWidth) / 2; // Center horizontally
        pdf.addImage(imgData, 'JPEG', xOffset, 0, scaledWidth, pdfPageHeight);
    }

    const letterPdfBytes = pdf.output('arraybuffer');

    // 5. Fetch and merge annexures (uploaded documents)
    const annexureIds = ANNEXURE_MAP[letterType] || [];
    const mainPdf = await PDFDocument.load(letterPdfBytes);
    const caseId = formData.veteranDetails.serviceNumber;

    console.log(`[PDF] Merging annexures for ${letterType}:`, annexureIds);

    for (const annexureId of annexureIds) {
        const doc = formData.documents.find(d => d.id === annexureId);
        if (!doc || doc.status !== 'UPLOADED') {
            console.log(`[PDF] Skipping annexure ${annexureId}: not found or not uploaded`);
            continue;
        }

        // Build URL: use doc.url if available, otherwise construct from storageName/caseId
        const docUrl = doc.url || (doc.storageName && caseId
            ? `/api/files/${caseId}/${doc.storageName}`
            : null);

        if (!docUrl) {
            console.log(`[PDF] Skipping annexure ${annexureId}: no URL or storageName`);
            continue;
        }

        try {
            console.log(`[PDF] Fetching annexure ${annexureId} from: ${docUrl}`);
            const annexResp = await fetch(docUrl);
            if (!annexResp.ok) {
                console.error(`[PDF] Failed to fetch ${annexureId}: ${annexResp.status}`);
                continue;
            }

            const annexBytes = await annexResp.arrayBuffer();
            const ext = doc.name.split('.').pop()?.toLowerCase();

            if (ext === 'pdf') {
                const annexPdf = await PDFDocument.load(annexBytes);
                const pages = await mainPdf.copyPages(annexPdf, annexPdf.getPageIndices());
                pages.forEach(p => mainPdf.addPage(p));
            } else if (['jpg', 'jpeg', 'png'].includes(ext || '')) {
                const image = ext === 'png' ? await mainPdf.embedPng(annexBytes) : await mainPdf.embedJpg(annexBytes);

                // A4 container logic
                const page = mainPdf.addPage([595.28, 841.89]);
                const { width: imgWidth, height: imgHeight } = image.scale(1);
                const scale = Math.min(555 / imgWidth, 801 / imgHeight, 1);

                page.drawImage(image, {
                    x: (595.28 - imgWidth * scale) / 2,
                    y: (841.89 - imgHeight * scale) / 2,
                    width: imgWidth * scale,
                    height: imgHeight * scale
                });
            }
            console.log(`[PDF] Successfully attached annexure ${annexureId}`);
        } catch (err) {
            console.error(`Failed to merge annexure ${annexureId}:`, err);
        }
    }

    const finalBytes = await mainPdf.save();
    return new Blob([finalBytes as any], { type: 'application/pdf' });
}

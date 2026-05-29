import { Document, Paragraph, TextRun } from 'docx';
import { createDocxDocument, createFromBlock, createToBlock, createTitle, createNumberedPara, createDetailsTable, createSignatureBlock, createAnnexureList, defaultRunOptions } from './shared';

export function buildAfaDocx(data: Record<string, string>, annexures: any[] = []): Document {
    return createDocxDocument([

        ...createFromBlock(data.SPOUSE_NAME || '', data.ADDRESS || '', data.MOBILE_NUMBER || ''),
        ...createToBlock([
            "Air Force Association",
            "Air Force Station, Race Course",
            "New Delhi - 110001"
        ]),
        ...createTitle("DEATH INTIMATION OF RETIRED OFFICER", "FOR FAMILY PENSION AND FINANCIAL BENEFITS"),
        new Paragraph({ children: [new TextRun({ text: "Sir,", ...defaultRunOptions })], spacing: { after: 120 } }),
        createNumberedPara("1.", [
            new TextRun({ text: `I regret to inform you that my ${data.VETERAN_RELATION || ''} whose service particulars are appended below expired on `, ...defaultRunOptions }),
            new TextRun({ text: data.DATE_OF_DEATH || '', bold: true, ...defaultRunOptions }),
            new TextRun({ text: " (Death Certificate attached).", ...defaultRunOptions })
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createDetailsTable([
            { label: "(a)", sublabel: "Service No", value: data.SERVICE_NO || '' },
            { label: "(b)", sublabel: "Rank", value: data.RANK || '' },
            { label: "(c)", sublabel: "Name", value: data.VETERAN_NAME || '' },
            { label: "(d)", sublabel: "Date of Discharge", value: data.DATE_OF_DISCHARGE || '' },
            { label: "(e)", sublabel: "PPO No", value: data.PPO_NO || '' },
            { label: "(f)", sublabel: "AFWWA Card No", value: data.AFWWA_CARD_NO || '' },
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("2.", [
            new TextRun({ text: `I wish to enroll as a member of Air Force Association as ${data.CLAIMANT_TITLE || ''}. Kindly advise the formalities required for the same.`, ...defaultRunOptions }),
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("3.", [
            new TextRun({ text: `It is requested to release all financial benefits, if any, in my favour. Further, I state that I am the legally eligible heir (${data.CLAIMANT_TITLE || ''}) of the above-named deceased.`, ...defaultRunOptions }),
        ]),
        ...createSignatureBlock(data.SPOUSE_NAME || ''),
        ...createAnnexureList([
            "Copy of Death Certificate",
            "Copy of PPO",
            "Copy of AFWWA Card"
        ])
    ], annexures);
}

import { Document, Paragraph, TextRun } from 'docx';
import { createDocxDocument, createFromBlock, createToBlock, createTitle, createNumberedPara, createDetailsTable, createSignatureBlock, createAnnexureList, defaultRunOptions } from './shared';

export function buildFasDocx(data: Record<string, string>, annexures: any[] = []): Document {
    return createDocxDocument([

        ...createFromBlock(data.SPOUSE_NAME || '', data.ADDRESS || '', data.MOBILE_NUMBER || ''),
        ...createToBlock([
            "Director, Air HQ Non-Public Funds",
            "AFGIS Building, Subroto Park",
            "New Delhi – 110010"
        ]),
        ...createTitle("DEATH INTIMATION OF RETIRED OFFICER", "FOR FAMILY PENSION AND FINANCIAL BENEFITS"),
        new Paragraph({ children: [new TextRun({ text: "Sir,", ...defaultRunOptions })], spacing: { after: 120 } }),
        createNumberedPara("1.", [
            new TextRun({ text: `I regret to inform you that my ${data.VETERAN_RELATION || ''} whose service particulars are appended below expired on `, ...defaultRunOptions }),
            new TextRun({ text: data.DATE_OF_DEATH || '', bold: true, ...defaultRunOptions }),
            new TextRun({ text: " (Copy of Death Certificate attached).", ...defaultRunOptions })
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createDetailsTable([
            { label: "(a)", sublabel: "Service No", value: data.SERVICE_NO || '' },
            { label: "(b)", sublabel: "Rank", value: data.RANK || '' },
            { label: "(c)", sublabel: "Name", value: data.VETERAN_NAME || '' },
            { label: "(d)", sublabel: "Date of Discharge", value: data.DATE_OF_DISCHARGE || '' },
            { label: "(e)", sublabel: "PPO No", value: data.PPO_NO || '' },
            { label: "(f)", sublabel: "Bank A/C No", value: data.ACCOUNT_NO || '' },
            { label: "(g)", sublabel: "Name of Bank", value: data.BANK_NAME || '' },
            { label: "(h)", sublabel: "IFSC", value: data.IFSC_CODE || '' },
            { label: "(i)", sublabel: "AFWWA Card No", value: data.AFWWA_CARD_NO || '' },
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("2.", [
            new TextRun({ text: `It is requested to release all financial benefits in my favour. Further, I state that I am the legally eligible heir (${data.CLAIMANT_TITLE || ''}) of the above-named deceased.`, ...defaultRunOptions }),
        ]),
        ...createSignatureBlock(data.SPOUSE_NAME || ''),
        new Paragraph({
            children: [
                new TextRun({ text: "AFGIS Investment Status: ", bold: true, ...defaultRunOptions }),
                new TextRun({ text: data.AFGIS_INVESTMENT_STATUS || '', ...defaultRunOptions }),
            ],
            spacing: { before: 240 }
        }),
        new Paragraph({
            children: [
                new TextRun({ text: data.AFGIS_CONTINUATION_TEXT || '', ...defaultRunOptions }),
            ],
            spacing: { after: 240 }
        }),
        ...createAnnexureList([
            "Copy of Death Certificate",
            "Copy of PPO",
            "Copy of AFWWA Card",
            "Copy of Aadhaar",
            "Copy of PAN"
        ])
    ], annexures);
}

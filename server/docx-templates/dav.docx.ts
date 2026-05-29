import { Document, Paragraph, TextRun } from 'docx';
import { createDocxDocument, createFromBlock, createToBlock, createTitle, createNumberedPara, createDetailsTable, createSignatureBlock, createAnnexureList, defaultRunOptions } from './shared';

export function buildDavDocx(data: Record<string, string>, annexures: any[] = []): Document {
    return createDocxDocument([

        ...createFromBlock(data.SPOUSE_NAME || '', data.ADDRESS_LINE_1 || '', data.MOBILE_NUMBER || ''),
        ...createToBlock([
            "Directorate of Air Veterans (OIC Family Pension)",
            "SMC Building, Subroto Park",
            "New Delhi – 110010"
        ]),
        ...createTitle("DEATH INTIMATION OF RETIRED AIR OFFICER", "FOR FAMILY PENSION AND FINANCIAL BENEFITS"),
        new Paragraph({ children: [new TextRun({ text: "Sir,", ...defaultRunOptions })], spacing: { after: 120 } }),
        createNumberedPara("1.", [
            new TextRun({ text: `I regret to inform you that my ${data.VETERAN_RELATION || ''} whose service particulars are appended below expired on `, ...defaultRunOptions }),
            new TextRun({ text: data.DATE_OF_DEATH || '', bold: true, ...defaultRunOptions }),
            new TextRun({ text: " (Death Certificate in original attached).", ...defaultRunOptions })
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createDetailsTable([
            { label: "(a)", sublabel: "Service No", value: data.SERVICE_NO || '' },
            { label: "(b)", sublabel: "Rank", value: data.RANK || '' },
            { label: "(c)", sublabel: "Name", value: data.VETERAN_NAME || '' },
            { label: "(d)", sublabel: "Date of Discharge", value: data.DATE_OF_DISCHARGE || '' },
            { label: "(e)", sublabel: "PPO No", value: data.PPO_NO || '' },
            { label: "(f)", sublabel: "Name of Bank", value: data.BANK_NAME || '' },
            { label: "(g)", sublabel: "Bank A/C No", value: data.ACCOUNT_NO || '' },
            { label: "(h)", sublabel: "IFSC", value: data.IFSC_CODE || '' },
            { label: "(i)", sublabel: "AFWWA Card No", value: data.AFWWA_CARD_NO || '' },
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("2.", [
            new TextRun({ text: "I certify that my PPO (copy attached) is jointly notified and I have approached the bank to convert the joint account into a single account in my name.", ...defaultRunOptions }),
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("3.", [
            new TextRun({ text: `It is requested to release "Home Death Notification" so that all financial benefits (if any) can be released in my favour. Further, I state that I am the legally eligible heir (${data.CLAIMANT_TITLE || ''}) of the above-named deceased.`, ...defaultRunOptions }),
        ]),
        ...createSignatureBlock(data.SPOUSE_NAME || ''),
        ...createAnnexureList([
            "Death Certificate",
            "PPO",
            "AFWWA Card",
            "Aadhaar",
            "PAN"
        ])
    ], annexures);
}

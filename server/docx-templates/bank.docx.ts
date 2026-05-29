import { Document, Paragraph, TextRun } from 'docx';
import { createDocxDocument, createFromBlock, createToBlock, createTitle, createNumberedPara, createDetailsTable, createSignatureBlock, createAnnexureList, defaultRunOptions } from './shared';

export function buildBankDocx(data: Record<string, string>, annexures: any[] = []): Document {
    return createDocxDocument([

        ...createFromBlock(data.SPOUSE_NAME || '', data.ADDRESS || '', data.MOBILE_NUMBER || ''),
        ...createToBlock([
            "Directorate of Air Veterans",
            "Air Headquarters, Subroto Park",
            "New Delhi – 110010"
        ]),
        ...createTitle("DEATH INTIMATION OF RETIRED OFFICER", "FOR FAMILY PENSION AND FINANCIAL BENEFITS"),
        new Paragraph({ children: [new TextRun({ text: "Sir,", ...defaultRunOptions })], spacing: { after: 120 } }),
        createNumberedPara("1.", [
            new TextRun({ text: `I regret to inform you that my ${data.VETERAN_RELATION || ''} whose service particulars are appended below expired on `, ...defaultRunOptions }),
            new TextRun({ text: data.DATE_OF_DEATH || '', bold: true, ...defaultRunOptions }),
            new TextRun({ text: " (Original Death Certificate attached).", ...defaultRunOptions })
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createDetailsTable([
            { label: "(a)", sublabel: "Service No", value: data.SERVICE_NO || '' },
            { label: "(b)", sublabel: "Rank", value: data.RANK || '' },
            { label: "(c)", sublabel: "Name", value: data.VETERAN_NAME || '' },
            { label: "(d)", sublabel: "Date of Retirement", value: data.DATE_OF_RETIREMENT || '' },
            { label: "(e)", sublabel: "PPO No", value: data.PPO_NO || '' },
            { label: "(f)", sublabel: "Address of Pension", value: data.PENSION_ADDRESS || '' },
            { label: "(g)", sublabel: "Disbursing Authority", value: "PCDA(AF) (SPARSH)" },
            { label: "(h)", sublabel: "Bank A/C No", value: data.ACCOUNT_NO || '' },
            { label: "(i)", sublabel: "IFSC", value: data.IFSC_CODE || '' },
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("2.", [
            new TextRun({ text: `Further, I state that I am the legally eligible heir (${data.CLAIMANT_TITLE || ''}) of the above-named deceased.`, ...defaultRunOptions }),
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("3.", [
            new TextRun({ text: "This is for your information with a request to convert the joint account into single account.", ...defaultRunOptions }),
        ]),
        ...createSignatureBlock(data.SPOUSE_NAME || ''),
        ...createAnnexureList([
            "Death Certificate",
            "PPO",
            "Bank Passbook"
        ])
    ], annexures);
}

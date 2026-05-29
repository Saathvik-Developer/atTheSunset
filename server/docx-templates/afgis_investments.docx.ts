import { Document, Paragraph, TextRun } from 'docx';
import { createDocxDocument, createFromBlock, createToBlock, createTitle, createNumberedPara, createSignatureBlock, createAnnexureList, defaultRunOptions } from './shared';

export function buildAfgisInvestmentsDocx(data: Record<string, string>, annexures: any[] = []): Document {
    return createDocxDocument([

        ...createFromBlock(data.SPOUSE_NAME || '', data.ADDRESS || '', data.MOBILE_NUMBER || ''),
        ...createToBlock([
            "PD AFGIS, Subroto Park",
            "New Delhi - 110010"
        ]),
        ...createTitle("IAF SOCIAL SECURITY DEPOSIT", "AFGIS"),
        new Paragraph({ children: [new TextRun({ text: "Sir,", ...defaultRunOptions })], spacing: { after: 120 } }),
        createNumberedPara("1.", [
            new TextRun({ text: `I regret to inform you that my ${data.VETERAN_RELATION || ''} of Late `, ...defaultRunOptions }),
            new TextRun({ text: data.VETERAN_NAME || '', bold: true, ...defaultRunOptions }),
            new TextRun({ text: ` (${data.SERVICE_NO || ''}) expired on `, ...defaultRunOptions }),
            new TextRun({ text: data.DATE_OF_DEATH || '', bold: true, ...defaultRunOptions }),
            new TextRun({ text: ".", ...defaultRunOptions }),
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("2.", [
            new TextRun({ text: `It is intimated that a sum of Rs `, ...defaultRunOptions }),
            new TextRun({ text: data.AFGIS_INVESTMENT_AMOUNT || '', bold: true, ...defaultRunOptions }),
            new TextRun({ text: ` is invested with you in the above-mentioned scheme. Further I am the legal heir of the deceased Veteran.`, ...defaultRunOptions }),
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("3.", [
            new TextRun({ text: `I am `, ...defaultRunOptions }),
            new TextRun({ text: data.INVESTMENT_CONTINUATION || '', bold: true, ...defaultRunOptions }),
            new TextRun({ text: ` in continuing of investments with your esteemed organization.`, ...defaultRunOptions }),
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("4.", [
            new TextRun({ text: `In view of the above, it is requested to:`, ...defaultRunOptions }),
        ]),
        new Paragraph({
            children: [
                new TextRun({ text: data.INVESTMENT_REQUEST || '', ...defaultRunOptions })
            ],
            spacing: { before: 120, left: 360 }
        }),
        ...createSignatureBlock(data.SPOUSE_NAME || ''),
        ...createAnnexureList([
            "Death Certificate",
            "Aadhar/PAN Cards",
            "Cancelled Cheque",
            "Legal Heir Certificate"
        ])
    ], annexures);
}

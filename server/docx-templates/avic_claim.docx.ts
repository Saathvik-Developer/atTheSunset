import { Document, Paragraph, TextRun } from 'docx';
import { createDocxDocument, createFromBlock, createToBlock, createTitle, createNumberedPara, createSignatureBlock, createAnnexureList, defaultRunOptions } from './shared';

export function buildAvicClaimDocx(data: Record<string, string>, annexures: any[] = []): Document {
    return createDocxDocument([

        ...createFromBlock(data.SPOUSE_NAME || '', data.ADDRESS || '', data.MOBILE_NUMBER || ''),
        ...createToBlock([
            "PD AFGIS, Subroto Park",
            "New Delhi - 110010"
        ]),
        ...createTitle("AVIC CLAIM", "AFGIS"),
        new Paragraph({ children: [new TextRun({ text: "Sir,", ...defaultRunOptions })], spacing: { after: 120 } }),
        createNumberedPara("1.", [
            new TextRun({ text: `I regret to inform you that my ${data.VETERAN_RELATION || ''} Late `, ...defaultRunOptions }),
            new TextRun({ text: data.VETERAN_NAME || '', bold: true, ...defaultRunOptions }),
            new TextRun({ text: ` (${data.SERVICE_NO || ''}) expired on `, ...defaultRunOptions }),
            new TextRun({ text: data.DATE_OF_DEATH || '', bold: true, ...defaultRunOptions }),
            new TextRun({ text: ".", ...defaultRunOptions }),
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("2.", [
            new TextRun({ text: "Herewith I am attaching the following documents duly completed in all respects for release of Insurance claim:-", ...defaultRunOptions }),
        ]),
        new Paragraph({ children: [new TextRun({ text: "(a) Original Death Certificate.", ...defaultRunOptions })], spacing: { before: 120, left: 360 } }),
        new Paragraph({ children: [new TextRun({ text: "(b) PRIC/AVIC Card in Original.", ...defaultRunOptions })], spacing: { left: 360 } }),
        new Paragraph({ children: [new TextRun({ text: "(c) Approved copy of Form 224.", ...defaultRunOptions })], spacing: { left: 360 } }),
        new Paragraph({ children: [new TextRun({ text: "(d) Notarized No Objection Certificate of other beneficiaries if they want to forego their share of Insurance claim (Applicable when more than one person is nominated).", ...defaultRunOptions })], spacing: { left: 360 } }),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("3.", [
            new TextRun({ text: `It is requested to release all financial benefits in my favour. Further I state that I am the legally eligible heir of the above-named deceased.`, ...defaultRunOptions }),
        ]),
        ...createSignatureBlock(data.SPOUSE_NAME || ''),
        ...createAnnexureList([
            "As stated above"
        ])
    ], annexures);
}

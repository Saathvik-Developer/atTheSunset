import { Document, Paragraph, TextRun, AlignmentType } from 'docx';
import { createDocxDocument, createTitle, createNumberedPara, defaultRunOptions } from './shared';

export function buildAfgisDocx(data: Record<string, string>, annexures: any[] = []): Document {
    return createDocxDocument([

        new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
                new TextRun({ text: "AFFIDAVIT", bold: true, underline: {}, font: "Times New Roman", size: 28 }), // 14pt
            ],
            spacing: { after: 240 },
        }),
        new Paragraph({
            children: [
                new TextRun({ text: `I, `, ...defaultRunOptions }),
                new TextRun({ text: data.DEPENDANT_NAME || '', bold: true, ...defaultRunOptions }),
                new TextRun({ text: `, S/D/O Late `, ...defaultRunOptions }),
                new TextRun({ text: data.VETERAN_NAME || '', bold: true, ...defaultRunOptions }),
                new TextRun({ text: ` (${data.RELATIONSHIP || ''}), residing at `, ...defaultRunOptions }),
                new TextRun({ text: data.DEPENDANT_ADDRESS || '', bold: true, ...defaultRunOptions }),
                new TextRun({ text: `, aged about `, ...defaultRunOptions }),
                new TextRun({ text: data.DEPENDANT_AGE || '', bold: true, ...defaultRunOptions }),
                new TextRun({ text: ` years, do hereby solemnly affirm and declare as under:`, ...defaultRunOptions }),
            ],
            spacing: { after: 240 },
            alignment: AlignmentType.JUSTIFIED,
        }),
        createNumberedPara("1.", [
            new TextRun({ text: `That my father Late `, ...defaultRunOptions }),
            new TextRun({ text: data.VETERAN_NAME || '', bold: true, ...defaultRunOptions }),
            new TextRun({ text: ` (${data.SERVICE_NO || ''}) expired on `, ...defaultRunOptions }),
            new TextRun({ text: data.DATE_OF_DEATH || '', bold: true, ...defaultRunOptions }),
            new TextRun({ text: ` at `, ...defaultRunOptions }),
            new TextRun({ text: data.PLACE_OF_DEATH || '', bold: true, ...defaultRunOptions }),
            new TextRun({ text: `.`, ...defaultRunOptions }),
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("2.", [
            new TextRun({ text: "That I am the legal heir of the deceased.", ...defaultRunOptions }),
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("3.", [
            new TextRun({ text: `That I am fully aware of the AVIC claim of my late father, which is to be settled.`, ...defaultRunOptions }),
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("4.", [
            new TextRun({ text: data.FORFEIT_DECLARATION || '', ...defaultRunOptions }),
        ]),
        new Paragraph({ spacing: { before: 120, after: 120 } }),
        createNumberedPara("5.", [
            new TextRun({ text: "That the above facts are true to the best of my knowledge and belief.", ...defaultRunOptions }),
        ]),
        new Paragraph({ spacing: { before: 480, after: 240 } }),
        new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
                new TextRun({ text: "Deponent", bold: true, ...defaultRunOptions }),
            ],
            spacing: { after: 240 }
        }),
        new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
                new TextRun({ text: "VERIFICATION", bold: true, underline: {}, ...defaultRunOptions }),
            ],
            spacing: { after: 240 }
        }),
        new Paragraph({
            children: [
                new TextRun({ text: `Verified at `, ...defaultRunOptions }),
                new TextRun({ text: data.PLACE_OF_VERIFICATION || '', bold: true, ...defaultRunOptions }),
                new TextRun({ text: ` on this `, ...defaultRunOptions }),
                new TextRun({ text: data.VERIFICATION_DATE || '', bold: true, ...defaultRunOptions }),
                new TextRun({ text: ` day that the contents of the above affidavit are true and correct to the best of my knowledge and belief, and nothing has been concealed therein.`, ...defaultRunOptions }),
            ],
            alignment: AlignmentType.JUSTIFIED,
            spacing: { after: 480 }
        }),
        new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [
                new TextRun({ text: "Deponent", bold: true, ...defaultRunOptions }),
            ]
        }),
    ], annexures);
}

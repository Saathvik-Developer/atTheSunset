import { Document, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, BorderStyle, WidthType, ImageRun, SectionType, PageBreakBefore } from 'docx';

// Common Font
const FONT_NAME = 'Times New Roman';
const FONT_SIZE = 22; // 11pt

export const defaultRunOptions = {
    font: FONT_NAME,
    size: FONT_SIZE,
};

export function createDocxDocument(children: any[], sections: any[] = []): Document {
    return new Document({
        sections: [
            {
                properties: {
                    page: {
                        margin: {
                            top: 1440,
                            right: 1440,
                            bottom: 1440,
                            left: 1440,
                        },
                    },
                },
                children: children,
            },
            ...sections
        ],
    });
}

export function createFromBlock(name: string, address: string, mobile: string): Paragraph[] {
    return [
        new Paragraph({
            children: [
                new TextRun({ text: "From", bold: true, ...defaultRunOptions }),
            ],
            spacing: { after: 120 },
        }),
        new Paragraph({ children: [new TextRun({ text: name, ...defaultRunOptions })] }),
        new Paragraph({ children: [new TextRun({ text: address, ...defaultRunOptions })] }),
        new Paragraph({
            children: [new TextRun({ text: `Mobile: ${mobile}`, ...defaultRunOptions })],
            spacing: { after: 240 },
        }),
    ];
}

export function createToBlock(lines: string[]): Paragraph[] {
    const paras = [
        new Paragraph({
            children: [
                new TextRun({ text: "To", bold: true, ...defaultRunOptions }),
            ],
            spacing: { after: 120 },
        }),
        ...lines.map(line => new Paragraph({ children: [new TextRun({ text: line, ...defaultRunOptions })] }))
    ];
    paras[paras.length - 1].spacing = { after: 240 };
    return paras;
}

export function createTitle(line1: string, line2?: string, isUnderline: boolean = true): Paragraph[] {
    const paras = [
        new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
                new TextRun({ text: line1, bold: true, ...defaultRunOptions }),
            ],
        }),
    ];
    if (line2) {
        paras.push(
            new Paragraph({
                alignment: AlignmentType.CENTER,
                children: [
                    new TextRun({ text: line2, bold: true, underline: isUnderline ? {} : undefined, ...defaultRunOptions }),
                ],
                spacing: { after: 240 },
            })
        );
    } else {
        paras[0].spacing = { after: 240 };
    }
    return paras;
}

export function createNumberedPara(number: string, textRuns: TextRun[]): Table {
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
            top: { style: BorderStyle.NONE, size: 0, color: "auto" },
            bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
            left: { style: BorderStyle.NONE, size: 0, color: "auto" },
            right: { style: BorderStyle.NONE, size: 0, color: "auto" },
            insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "auto" },
            insideVertical: { style: BorderStyle.NONE, size: 0, color: "auto" },
        },
        rows: [
            new TableRow({
                children: [
                    new TableCell({
                        width: { size: 5, type: WidthType.PERCENTAGE },
                        children: [new Paragraph({ children: [new TextRun({ text: number, bold: true, ...defaultRunOptions })] })],
                    }),
                    new TableCell({
                        width: { size: 95, type: WidthType.PERCENTAGE },
                        children: [new Paragraph({ children: textRuns, alignment: AlignmentType.JUSTIFIED })],
                    }),
                ],
            }),
        ],
    });
}

export function createDetailsTable(rows: { label: string, sublabel: string, value: string }[]): Table {
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: {
            top: { style: BorderStyle.NONE, size: 0, color: "auto" },
            bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
            left: { style: BorderStyle.NONE, size: 0, color: "auto" },
            right: { style: BorderStyle.NONE, size: 0, color: "auto" },
            insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "auto" },
            insideVertical: { style: BorderStyle.NONE, size: 0, color: "auto" },
        },
        rows: rows.map(r => new TableRow({
            children: [
                new TableCell({
                    width: { size: 5, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ children: [new TextRun({ text: r.label, ...defaultRunOptions })] })],
                }),
                new TableCell({
                    width: { size: 30, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ children: [new TextRun({ text: r.sublabel, ...defaultRunOptions })] })],
                }),
                new TableCell({
                    width: { size: 2, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ children: [new TextRun({ text: ":", ...defaultRunOptions })] })],
                }),
                new TableCell({
                    width: { size: 63, type: WidthType.PERCENTAGE },
                    children: [new Paragraph({ children: [new TextRun({ text: r.value, ...defaultRunOptions })] })],
                }),
            ],
        })),
    });
}

export function createSignatureBlock(name: string): Paragraph[] {
    return [
        new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [new TextRun({ text: "Yours faithfully,", ...defaultRunOptions })],
            spacing: { before: 480 },
        }),
        new Paragraph({
            alignment: AlignmentType.RIGHT,
            children: [new TextRun({ text: name, ...defaultRunOptions })],
            spacing: { before: 480, after: 240 },
        }),
    ];
}

export function createAnnexureList(items: string[]): Paragraph[] {
    const paras = [
        new Paragraph({
            children: [new TextRun({ text: "Annexure:", bold: true, underline: {}, ...defaultRunOptions })],
        }),
    ];
    items.forEach((item, index) => {
        paras.push(
            new Paragraph({
                children: [new TextRun({ text: `${index + 1}. ${item}`, ...defaultRunOptions })],
            })
        );
    });
    return paras;
}

export function createAnnexureSection(imageBuffer: Buffer, extension: string, name: string): any {
    return {
        properties: {
            type: SectionType.NEXT_PAGE,
            page: {
                margin: {
                    top: 1440,
                    right: 1440,
                    bottom: 1440,
                    left: 1440,
                },
            },
        },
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
                spacing: { after: 240 },
            }),
            new Paragraph({
                children: [
                    new ImageRun({
                        data: imageBuffer,
                        transformation: {
                            width: 600,
                            height: 800,
                        },
                        type: extension as any,
                    }),
                ],
                alignment: AlignmentType.CENTER,
            }),
        ],
    };
}

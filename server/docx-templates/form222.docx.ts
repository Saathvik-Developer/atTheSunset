import { Document, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, BorderStyle, WidthType, HeightRule, UnderlineType, VerticalAlign } from 'docx';
import { defaultRunOptions } from './shared';

const FONT_SIZE = 20; // 10pt to ensure single page
const FONT_NAME = 'Times New Roman';

const runOpts = {
    font: FONT_NAME,
    size: FONT_SIZE,
};

const boldOpts = {
    ...runOpts,
    bold: true,
};

const noBorders = {
    top: { style: BorderStyle.NONE, size: 0, color: "auto" },
    bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
    left: { style: BorderStyle.NONE, size: 0, color: "auto" },
    right: { style: BorderStyle.NONE, size: 0, color: "auto" },
    insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "auto" },
    insideVertical: { style: BorderStyle.NONE, size: 0, color: "auto" },
};

const bottomBorder = {
    ...noBorders,
    bottom: { style: BorderStyle.SINGLE, size: 6, color: "000000" },
};

function safe(val: string | undefined | null): string {
    return val || '';
}

// Helper to create a single row with multiple cells.
// isField = true means the cell will have a bottom border (underline) and centered text.
function createFillableTable(cells: { text: string, isField: boolean, widthPct: number }[]): Table {
    return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        borders: noBorders,
        rows: [
            new TableRow({
                children: cells.map(c => new TableCell({
                    width: { size: c.widthPct, type: WidthType.PERCENTAGE },
                    borders: c.isField ? bottomBorder : noBorders,
                    verticalAlign: VerticalAlign.BOTTOM,
                    children: [
                        new Paragraph({
                            alignment: c.isField ? AlignmentType.CENTER : AlignmentType.LEFT,
                            children: [new TextRun({ text: c.text, ...runOpts })],
                            spacing: { before: 60, after: 60 }
                        })
                    ]
                }))
            })
        ]
    });
}

export function buildForm222Docx(data: Record<string, string>, annexures: any[] = []): Document {
    const claimantName = safe(data['CLAIMANT_NAME']);
    const relation = safe(data['RELATION']);
    const serviceNo = safe(data['SERVICE_NO']);
    const rank = safe(data['RANK']);
    const veteranName = safe(data['DECEASED_NAME']);
    const dateOfDeath = safe(data['DATE_OF_DEATH']);
    const causeOfDeath = safe(data['CAUSE_OF_DEATH']);
    
    const accountNo = safe(data['SB_ACCOUNT_NO']);
    const bankName = safe(data['BANK_NAME']);
    const branch = safe(data['BRANCH']);
    const ifsc = safe(data['IFSC_CODE']);
    
    const share = safe(data['BENEFIT_SHARE_PERCENT']);
    const legalHeir = safe(data['LEGAL_HEIR']);
    
    const address1 = safe(data['ADDRESS_LINE1']);
    const address2 = safe(data['ADDRESS_LINE2']);
    const address3 = safe(data['ADDRESS_LINE3']);
    const address4 = safe(data['ADDRESS_LINE4']);
    
    const mobile = safe(data['MOBILE_NO']);
    const date = safe(data['DATE']);
    const email = safe(data['EMAIL_ID']);

    const doc = new Document({
        sections: [
            {
                properties: {
                    page: {
                        margin: {
                            top: 720,    // 0.5 inch
                            right: 720,
                            bottom: 720,
                            left: 720,
                        },
                    },
                },
                children: [
                    // Header Right
                    new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        children: [new TextRun({ text: "AFGIS- 222 (WITHOUT PREJUDICE)", ...boldOpts })],
                    }),
                    new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        children: [new TextRun({ text: "(To be raised in single copy)", ...runOpts })],
                        spacing: { after: 120 }
                    }),

                    // Main Title Center
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "AIR FORCE GROUP INSURANCE SOCIETY", ...boldOpts, underline: { type: UnderlineType.SINGLE } })]
                    }),
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "AIR VETERANS DEATH CLAIM FORM", ...boldOpts, underline: { type: UnderlineType.SINGLE } })]
                    }),
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "Part – I", ...boldOpts })]
                    }),
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [new TextRun({ text: "(To be completed by the claimant)", ...runOpts })],
                        spacing: { after: 120 }
                    }),

                    // Particulars
                    new Paragraph({
                        children: [new TextRun({ text: "Particulars", ...boldOpts, underline: { type: UnderlineType.SINGLE } })],
                        spacing: { after: 120 }
                    }),

                    // 1. Fillable lines using robust tables
                    createFillableTable([
                        { text: "1.     I, ", isField: false, widthPct: 10 },
                        { text: claimantName, isField: true, widthPct: 50 },
                        { text: " (Name)", isField: false, widthPct: 40 },
                    ]),
                    createFillableTable([
                        { text: "        ", isField: false, widthPct: 10 },
                        { text: relation, isField: true, widthPct: 25 },
                        { text: " (relation) of Late ", isField: false, widthPct: 30 },
                        { text: serviceNo, isField: true, widthPct: 35 },
                    ]),
                    createFillableTable([
                        { text: "        (Service No)", isField: false, widthPct: 25 },
                        { text: rank, isField: true, widthPct: 20 },
                        { text: " (Rank) ", isField: false, widthPct: 15 },
                        { text: veteranName, isField: true, widthPct: 40 },
                    ]),
                    createFillableTable([
                        { text: "        (Name) who died on ", isField: false, widthPct: 35 },
                        { text: dateOfDeath, isField: true, widthPct: 20 },
                        { text: " due to ", isField: false, widthPct: 15 },
                        { text: causeOfDeath, isField: true, widthPct: 30 },
                    ]),
                    new Paragraph({
                        children: [new TextRun({ text: "        (cause of death) request Air Force Group Insurance Society to remit the amount due to me under Air Veterans Insurance Cover to my SB A/c No:", ...runOpts })],
                        spacing: { before: 60, after: 60 }
                    }),
                    createFillableTable([
                        { text: "        ", isField: false, widthPct: 10 },
                        { text: accountNo, isField: true, widthPct: 90 },
                    ]),
                    createFillableTable([
                        { text: "        Bank Name ", isField: false, widthPct: 20 },
                        { text: bankName, isField: true, widthPct: 40 },
                        { text: " Branch ", isField: false, widthPct: 15 },
                        { text: branch, isField: true, widthPct: 25 },
                    ]),
                    createFillableTable([
                        { text: "        IFSC Code ", isField: false, widthPct: 20 },
                        { text: ifsc, isField: true, widthPct: 80 },
                    ]),

                    new Paragraph({ spacing: { after: 120 } }), // spacer

                    // Declaration
                    new Paragraph({
                        children: [new TextRun({ text: "Declaration", ...boldOpts, underline: { type: UnderlineType.SINGLE } })],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({
                        alignment: AlignmentType.JUSTIFIED,
                        children: [
                            new TextRun({ text: "2.	I am eligible for the said benefits for ", ...runOpts }),
                            new TextRun({ text: share, underline: { type: UnderlineType.SINGLE }, ...runOpts }),
                            new TextRun({ text: "% share, payable as per the rules and regulations of the Society. I say that I receive the payment of insurance benefits as a trustee being the nominee and undertake to disburse the same amongst all other eligible legal heirs of my ", ...runOpts }),
                            new TextRun({ text: legalHeir, underline: { type: UnderlineType.SINGLE }, ...runOpts }),
                            new TextRun({ text: " (Spouse/Son/Daughter etc) in accordance with Law of Succession.", ...runOpts })
                        ],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({
                        alignment: AlignmentType.JUSTIFIED,
                        children: [
                            new TextRun({ text: "I undertake to indemnify the Society i.e. AFGIS from all claims, demands, losses, litigation expenses and undertake to refund the entire amounts along with interest @ 12% p.a (or as applicable from time to time) or any demand of whatsoever nature in the event of any dispute in respect of the death benefits received by me.", ...runOpts })
                        ],
                        spacing: { after: 120 }
                    }),

                    // Documents Checklist
                    new Paragraph({
                        children: [new TextRun({ text: "3.     I am enclosing the following documents along with this claim:", ...runOpts })],
                        spacing: { after: 60 }
                    }),
                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        borders: noBorders,
                        rows: [
                            new TableRow({ children: [
                                new TableCell({ width: { size: 90, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ children: [new TextRun({ text: "        (a)    Death Certificate", ...runOpts })] })] }),
                                new TableCell({ width: { size: 10, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "□", size: 24, font: 'Segoe UI Symbol' })] })] })
                            ]}),
                            new TableRow({ children: [
                                new TableCell({ width: { size: 90, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ children: [new TextRun({ text: "        (b)    Self attested copy of Aadhaar / PAN / Voter ID / Passport", ...runOpts })] })] }),
                                new TableCell({ width: { size: 10, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "□", size: 24, font: 'Segoe UI Symbol' })] })] })
                            ]}),
                            new TableRow({ children: [
                                new TableCell({ width: { size: 90, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ children: [new TextRun({ text: "        (c)    Copy of 1st page of Passbook & Cancelled Cheque (Individual Account)", ...runOpts })] })] }),
                                new TableCell({ width: { size: 10, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "□", size: 24, font: 'Segoe UI Symbol' })] })] })
                            ]})
                        ]
                    }),

                    new Paragraph({
                        spacing: { before: 120, after: 120 },
                        children: [new TextRun({ text: "4.     I hereby acknowledge that I have read and understood the contents of this form and certify that the above particulars are correct.", ...runOpts })]
                    }),

                    // Claimant Info Area
                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        borders: noBorders,
                        rows: [
                            new TableRow({
                                children: [
                                    new TableCell({
                                        width: { size: 40, type: WidthType.PERCENTAGE },
                                        borders: noBorders,
                                        children: [
                                            new Table({
                                                width: { size: 1800, type: WidthType.DXA },
                                                rows: [
                                                    new TableRow({
                                                        height: { value: 1800, rule: HeightRule.EXACT },
                                                        children: [
                                                            new TableCell({
                                                                children: [
                                                                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Self attested photo", ...runOpts })] }),
                                                                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "of claimant", ...runOpts })] })
                                                                ],
                                                                verticalAlign: VerticalAlign.CENTER
                                                            })
                                                        ]
                                                    })
                                                ]
                                            }),
                                            new Paragraph({ spacing: { before: 120 }, children: [new TextRun({ text: "Place: ", ...runOpts }), new TextRun({ text: safe(data['PLACE']), underline: { type: UnderlineType.SINGLE }, ...runOpts })] }),
                                            new Paragraph({ spacing: { before: 60 }, children: [new TextRun({ text: "Date: ", ...runOpts }), new TextRun({ text: date, underline: { type: UnderlineType.SINGLE }, ...runOpts })] })
                                        ]
                                    }),
                                    new TableCell({
                                        width: { size: 60, type: WidthType.PERCENTAGE },
                                        borders: noBorders,
                                        children: [
                                            new Paragraph({ children: [new TextRun({ text: "Signature of the claimant", ...boldOpts, underline: { type: UnderlineType.SINGLE } })], spacing: { after: 120 } }),
                                            createFillableTable([{ text: "Address:", isField: false, widthPct: 20 }, { text: address1, isField: true, widthPct: 80 }]),
                                            createFillableTable([{ text: "", isField: false, widthPct: 20 }, { text: address2, isField: true, widthPct: 80 }]),
                                            createFillableTable([{ text: "", isField: false, widthPct: 20 }, { text: address3, isField: true, widthPct: 80 }]),
                                            createFillableTable([{ text: "Mob no:", isField: false, widthPct: 20 }, { text: mobile, isField: true, widthPct: 80 }]),
                                            createFillableTable([{ text: "E-mail id:", isField: false, widthPct: 20 }, { text: email, isField: true, widthPct: 80 }]),
                                        ]
                                    })
                                ]
                            })
                        ]
                    }),

                    // Part II
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 120 },
                        children: [new TextRun({ text: "Part – II", ...boldOpts, underline: { type: UnderlineType.SINGLE } })]
                    }),
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 120 },
                        children: [new TextRun({ text: "(To be completed by AFGIS)", ...runOpts })]
                    }),

                    new Paragraph({ children: [new TextRun({ text: "Checked and passed for payment of ₹___________________", ...runOpts })] }),
                    new Paragraph({ children: [new TextRun({ text: "Rupees ____________________________________________________________________", ...runOpts })], spacing: { after: 120 } }),
                    
                    new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        children: [new TextRun({ text: "Approved", ...boldOpts, underline: { type: UnderlineType.SINGLE } })],
                        spacing: { after: 480 } // Space for signature
                    }),

                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        borders: noBorders,
                        rows: [
                            new TableRow({
                                children: [
                                    new TableCell({ width: { size: 50, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ children: [new TextRun({ text: "JD(Finance)/Secretary, AFGIS", ...runOpts })] })] }),
                                    new TableCell({ width: { size: 50, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "PD AFGIS", ...runOpts })] })] })
                                ]
                            })
                        ]
                    }),

                    new Paragraph({
                        spacing: { before: 120, after: 60 },
                        children: [new TextRun({ text: "Payment particulars :", ...runOpts, underline: { type: UnderlineType.SINGLE } })]
                    }),
                    new Paragraph({ children: [new TextRun({ text: "Paid ₹________________", ...runOpts })] }),
                    new Paragraph({ children: [new TextRun({ text: "vide CMP/ECS ____________________ Dated ____________________", ...runOpts })], spacing: { after: 120 } }),

                    new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        children: [new TextRun({ text: "(JD Finance), AFGIS", ...runOpts })]
                    }),
                ],
            },
            ...annexures
        ],
    });

    return doc;
}

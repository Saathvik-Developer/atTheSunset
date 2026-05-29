import { Document, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, BorderStyle, WidthType, HeightRule, UnderlineType } from 'docx';
import { defaultRunOptions } from './shared';

function safe(val: string | undefined | null): string {
    return val || '__________________';
}

function createUnderlineText(text: string, width: number = 20): TextRun {
    const padded = text && text !== '__________________' ? ` ${text} ` : ' '.repeat(width);
    return new TextRun({
        text: padded,
        underline: { type: UnderlineType.SINGLE },
        ...defaultRunOptions
    });
}

function emptyCell(): TableCell {
    return new TableCell({ children: [], borders: noBorders });
}

const noBorders = {
    top: { style: BorderStyle.NONE, size: 0, color: "auto" },
    bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
    left: { style: BorderStyle.NONE, size: 0, color: "auto" },
    right: { style: BorderStyle.NONE, size: 0, color: "auto" },
};

export function buildForm222Docx(data: Record<string, string>, annexures: any[] = []): Document {
    const claimantName = data['CLAIMANT_NAME'] || '';
    const relation = data['VETERAN_RELATION'] || '';
    const serviceNo = data['SERVICE_NO'] || '';
    const rank = data['RANK'] || '';
    const veteranName = data['VETERAN_NAME'] || '';
    const dateOfDeath = data['DATE_OF_DEATH'] || '';
    const causeOfDeath = data['CAUSE_OF_DEATH'] || '';
    const accountNo = data['ACCOUNT_NO'] || '';
    const bankName = data['BANK_NAME'] || '';
    const branch = data['BANK_BRANCH'] || '';
    const ifsc = data['IFSC_CODE'] || '';
    const share = data['SHARE_PERCENTAGE'] || '100';
    
    const addressLines = (data['ADDRESS'] || '').split(',').map(s => s.trim()).filter(Boolean);
    const address1 = addressLines[0] || '';
    const address2 = addressLines[1] || '';
    const address3 = addressLines.slice(2).join(', ') || '';

    const mobile = data['MOBILE_NUMBER'] || '';
    const email = data['EMAIL_ID'] || '';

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
                        children: [
                            new TextRun({ text: "AFGIS-222 (WITHOUT PREJUDICE)", bold: true, ...defaultRunOptions }),
                        ],
                    }),
                    new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        children: [
                            new TextRun({ text: "(To be raised in single copy)", ...defaultRunOptions }),
                        ],
                        spacing: { after: 200 }
                    }),

                    // Main Title Center
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                            new TextRun({ text: "AIR FORCE GROUP INSURANCE SOCIETY", bold: true, underline: { type: UnderlineType.SINGLE }, ...defaultRunOptions }),
                        ]
                    }),
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                            new TextRun({ text: "AIR VETERANS DEATH CLAIM FORM", bold: true, underline: { type: UnderlineType.SINGLE }, ...defaultRunOptions }),
                        ]
                    }),
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                            new TextRun({ text: "Part – I", bold: true, ...defaultRunOptions }),
                        ]
                    }),
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        children: [
                            new TextRun({ text: "(To be completed by the claimant)", ...defaultRunOptions }),
                        ],
                        spacing: { after: 240 }
                    }),

                    // Particulars
                    new Paragraph({
                        children: [
                            new TextRun({ text: "Particulars", bold: true, underline: { type: UnderlineType.SINGLE }, ...defaultRunOptions }),
                        ],
                        spacing: { after: 120 }
                    }),

                    // Item 1 Table layout to match lines
                    new Paragraph({
                        children: [
                            new TextRun({ text: "1. I, ", ...defaultRunOptions }),
                            createUnderlineText(claimantName, 40),
                            new TextRun({ text: " (Name)", ...defaultRunOptions })
                        ],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({
                        children: [
                            createUnderlineText(relation, 20),
                            new TextRun({ text: " (relation) of Late ", ...defaultRunOptions }),
                            createUnderlineText(serviceNo, 20),
                        ],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: "(Service No) ", ...defaultRunOptions }),
                            createUnderlineText(rank, 20),
                            new TextRun({ text: " (Rank) ", ...defaultRunOptions }),
                            createUnderlineText(veteranName, 30),
                        ],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: "(Name) who died on ", ...defaultRunOptions }),
                            createUnderlineText(dateOfDeath, 20),
                            new TextRun({ text: " due to ", ...defaultRunOptions }),
                            createUnderlineText(causeOfDeath, 20),
                        ],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: "(cause of death) request Air Force Group Insurance Society to remit the amount due to me under Air Veterans Insurance Cover to my SB A/c No:", ...defaultRunOptions }),
                        ],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({
                        children: [
                            createUnderlineText(accountNo, 60),
                        ],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: "Bank Name ", ...defaultRunOptions }),
                            createUnderlineText(bankName, 40),
                        ],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: "Branch ", ...defaultRunOptions }),
                            createUnderlineText(branch, 40),
                        ],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: "IFSC Code ", ...defaultRunOptions }),
                            createUnderlineText(ifsc, 30),
                        ],
                        spacing: { after: 240 }
                    }),

                    // Declaration
                    new Paragraph({
                        children: [
                            new TextRun({ text: "Declaration", bold: true, underline: { type: UnderlineType.SINGLE }, ...defaultRunOptions }),
                        ],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({
                        alignment: AlignmentType.JUSTIFIED,
                        children: [
                            new TextRun({ text: "2. I am eligible for the said benefits for ", ...defaultRunOptions }),
                            createUnderlineText(share, 5),
                            new TextRun({ text: "% share, payable as per the rules and regulations of the Society. I say that I receive the payment of insurance benefits as a trustee being the nominee and undertake to disburse the same amongst all other eligible legal heirs of my nominee and (Spouse/Son/Daughter etc) in accordance with Law of Succession.", ...defaultRunOptions })
                        ],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({
                        alignment: AlignmentType.JUSTIFIED,
                        children: [
                            new TextRun({ text: "I undertake to indemnify the Society i.e. AFGIS from all claims, demands, losses, litigation expenses and undertake to refund the entire amounts along with interest @ 12% p.a (or as applicable from time to time) or any demand of whatsoever nature in the event of any dispute in respect of the death benefits received by me.", ...defaultRunOptions })
                        ],
                        spacing: { after: 240 }
                    }),

                    // Documents Checklist
                    new Paragraph({
                        children: [
                            new TextRun({ text: "3. I am enclosing the following documents along with this claim:", ...defaultRunOptions }),
                        ],
                        spacing: { after: 120 }
                    }),
                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        borders: noBorders,
                        rows: [
                            new TableRow({
                                children: [
                                    new TableCell({ width: { size: 90, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ children: [new TextRun({ text: "(a) Death Certificate", ...defaultRunOptions })] })] }),
                                    new TableCell({ width: { size: 10, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "□", ...defaultRunOptions })] })] })
                                ]
                            }),
                            new TableRow({
                                children: [
                                    new TableCell({ width: { size: 90, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ children: [new TextRun({ text: "(b) Self attested copy of Aadhaar / PAN / Voter ID / Passport", ...defaultRunOptions })] })] }),
                                    new TableCell({ width: { size: 10, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "□", ...defaultRunOptions })] })] })
                                ]
                            }),
                            new TableRow({
                                children: [
                                    new TableCell({ width: { size: 90, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ children: [new TextRun({ text: "(c) Copy of 1st page of Passbook & Cancelled Cheque (Individual Account)", ...defaultRunOptions })] })] }),
                                    new TableCell({ width: { size: 10, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "□", ...defaultRunOptions })] })] })
                                ]
                            })
                        ]
                    }),

                    new Paragraph({ spacing: { before: 240, after: 120 }, children: [
                        new TextRun({ text: "4. I hereby acknowledge that I have read and understood the contents of this form and certify that the above particulars are correct.", ...defaultRunOptions })
                    ]}),

                    // Claimant Info Area
                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        borders: noBorders,
                        rows: [
                            new TableRow({
                                children: [
                                    new TableCell({
                                        width: { size: 50, type: WidthType.PERCENTAGE },
                                        borders: noBorders,
                                        children: [
                                            new Table({
                                                width: { size: 1500, type: WidthType.DXA },
                                                rows: [
                                                    new TableRow({
                                                        height: { value: 1500, rule: HeightRule.EXACT },
                                                        children: [
                                                            new TableCell({
                                                                children: [
                                                                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Self attested photo", size: 18, font: 'Times New Roman' })] }),
                                                                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "of claimant", size: 18, font: 'Times New Roman' })] })
                                                                ],
                                                                verticalAlign: "center"
                                                            })
                                                        ]
                                                    })
                                                ]
                                            }),
                                            new Paragraph({ spacing: { before: 240 }, children: [new TextRun({ text: "Place: __________________", ...defaultRunOptions })] }),
                                            new Paragraph({ spacing: { before: 120 }, children: [new TextRun({ text: "Date: ___________________", ...defaultRunOptions })] })
                                        ]
                                    }),
                                    new TableCell({
                                        width: { size: 50, type: WidthType.PERCENTAGE },
                                        borders: noBorders,
                                        children: [
                                            new Paragraph({ children: [new TextRun({ text: "Signature of the claimant", bold: true, underline: { type: UnderlineType.SINGLE }, ...defaultRunOptions })], spacing: { after: 240 } }),
                                            new Paragraph({ children: [new TextRun({ text: "Address:", ...defaultRunOptions })] }),
                                            new Paragraph({ children: [createUnderlineText(address1, 30)] }),
                                            new Paragraph({ children: [createUnderlineText(address2, 30)] }),
                                            new Paragraph({ children: [createUnderlineText(address3, 30)] }),
                                            new Paragraph({ spacing: { before: 120 }, children: [new TextRun({ text: "Mob no:/Tele(with STD Code)", ...defaultRunOptions })] }),
                                            new Paragraph({ children: [createUnderlineText(mobile, 30)] }),
                                            new Paragraph({ spacing: { before: 120 }, children: [new TextRun({ text: "E-mail id :", ...defaultRunOptions })] }),
                                            new Paragraph({ children: [createUnderlineText(email, 30)] }),
                                        ]
                                    })
                                ]
                            })
                        ]
                    }),

                    // Part II
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 360 },
                        children: [
                            new TextRun({ text: "Part – II", bold: true, underline: { type: UnderlineType.SINGLE }, ...defaultRunOptions })
                        ]
                    }),
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 240 },
                        children: [
                            new TextRun({ text: "(To be completed by AFGIS)", ...defaultRunOptions })
                        ]
                    }),

                    new Paragraph({
                        children: [
                            new TextRun({ text: "Checked and passed for payment of ₹_____________", ...defaultRunOptions })
                        ]
                    }),
                    new Paragraph({
                        children: [
                            new TextRun({ text: "Rupees ________________________________________", ...defaultRunOptions })
                        ],
                        spacing: { after: 240 }
                    }),
                    
                    new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        children: [
                            new TextRun({ text: "Approved", bold: true, underline: { type: UnderlineType.SINGLE }, ...defaultRunOptions })
                        ],
                        spacing: { after: 600 }
                    }),

                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        borders: noBorders,
                        rows: [
                            new TableRow({
                                children: [
                                    new TableCell({ width: { size: 50, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ children: [new TextRun({ text: "JD(Finance)/Secretary, AFGIS", ...defaultRunOptions })] })] }),
                                    new TableCell({ width: { size: 50, type: WidthType.PERCENTAGE }, borders: noBorders, children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "PD AFGIS", ...defaultRunOptions })] })] })
                                ]
                            })
                        ]
                    }),

                    new Paragraph({
                        spacing: { before: 240, after: 120 },
                        children: [
                            new TextRun({ text: "Payment particulars :", underline: { type: UnderlineType.SINGLE }, ...defaultRunOptions })
                        ]
                    }),
                    new Paragraph({ children: [new TextRun({ text: "Paid ₹_____________", ...defaultRunOptions })] }),
                    new Paragraph({ children: [new TextRun({ text: "vide CMP/ECS ____________________", ...defaultRunOptions })] }),
                    new Paragraph({ children: [new TextRun({ text: "Dated ____________________", ...defaultRunOptions })] }),

                    new Paragraph({
                        alignment: AlignmentType.RIGHT,
                        spacing: { before: 240 },
                        children: [
                            new TextRun({ text: "(JD Finance), AFGIS", ...defaultRunOptions })
                        ]
                    }),
                ],
            },
            ...annexures
        ],
    });

    return doc;
}

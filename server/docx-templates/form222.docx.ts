import { Document, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, BorderStyle, WidthType, HeightRule, UnderlineType, VerticalAlign, TabStopType, TabStopPosition } from 'docx';
import { defaultRunOptions } from './shared';

const FONT_SIZE = 20; // 10pt
const FONT_NAME = 'Arial'; // Using Arial to closely match Image 2 sans-serif look (or Times, but Arial is safer for forms)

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

function safe(val: string | undefined | null): string {
    return val || '';
}

// Pads a string with non-breaking spaces to achieve a minimum visual length
function padUnderline(text: string, minChars: number): TextRun {
    const s = safe(text);
    let padded = s;
    if (s.length < minChars) {
        const diff = minChars - s.length;
        const padL = Math.floor(diff / 2);
        const padR = diff - padL;
        padded = '\u00A0'.repeat(padL) + s + '\u00A0'.repeat(padR);
    } else {
        padded = '\u00A0' + s + '\u00A0'; // Always add at least a little padding
    }
    return new TextRun({ text: padded, underline: { type: UnderlineType.SINGLE }, ...runOpts });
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
    
    const mobile = safe(data['MOBILE_NO']);
    const date = safe(data['DATE']);
    const email = safe(data['EMAIL_ID']);
    const place = safe(data['PLACE']);

    const RIGHT_TAB = 10460; // 8.27in - 1in margins = 7.27in = 10468 twips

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
                        spacing: { after: 200 }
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
                        children: [new TextRun({ text: "Part – I (To be completed by the claimant)", ...boldOpts, underline: { type: UnderlineType.SINGLE } })],
                        spacing: { after: 240 }
                    }),

                    // Particulars
                    new Paragraph({
                        children: [new TextRun({ text: "Particulars", ...boldOpts, underline: { type: UnderlineType.SINGLE } })],
                        spacing: { after: 200 }
                    }),

                    // Paragraph 1: continuous wrapping text
                    new Paragraph({
                        alignment: AlignmentType.JUSTIFIED,
                        spacing: { line: 360 }, // 1.5 line spacing for fillability
                        children: [
                            new TextRun({ text: "1.        I, ", ...runOpts }),
                            padUnderline(claimantName, 35),
                            new TextRun({ text: " (Name) ", ...runOpts }),
                            padUnderline(relation, 20),
                            new TextRun({ text: " (relation) of Late ", ...runOpts }),
                            padUnderline(serviceNo, 25),
                            new TextRun({ text: " (Service No) ", ...runOpts }),
                            padUnderline(rank, 15),
                            new TextRun({ text: " (Rank) ", ...runOpts }),
                            padUnderline(veteranName, 35),
                            new TextRun({ text: " (Name) who died on ", ...runOpts }),
                            padUnderline(dateOfDeath, 20),
                            new TextRun({ text: " due to ", ...runOpts }),
                            padUnderline(causeOfDeath, 25),
                            new TextRun({ text: " (cause of death) request, Air Force Group Insurance Society to remit the amount due to me under the Air Veterans Insurance Cover to my SB A/c No: ", ...runOpts }),
                            padUnderline(accountNo, 35),
                        ]
                    }),

                    new Paragraph({
                        spacing: { before: 200, line: 360 },
                        children: [
                            new TextRun({ text: "Bank Name ", ...runOpts }),
                            padUnderline(bankName, 40),
                            new TextRun({ text: " Branch ", ...runOpts }),
                            padUnderline(branch, 40),
                        ]
                    }),
                    new Paragraph({
                        spacing: { before: 200, after: 240, line: 360 },
                        children: [
                            new TextRun({ text: "IFSC Code ", ...runOpts }),
                            padUnderline(ifsc, 40),
                        ]
                    }),

                    // Declaration
                    new Paragraph({
                        children: [new TextRun({ text: "Declaration", ...boldOpts, underline: { type: UnderlineType.SINGLE } })],
                        spacing: { after: 200 }
                    }),
                    new Paragraph({
                        alignment: AlignmentType.JUSTIFIED,
                        spacing: { line: 280 },
                        children: [
                            new TextRun({ text: "2.        I am eligible for the said benefits for ", ...runOpts }),
                            padUnderline(share, 10),
                            new TextRun({ text: "% share, payable as per the rules and regulations of the Society. I say that I receive the payment of insurance benefits as a trustee being the nominee and undertake to disburse the same amongst all other eligible legal heirs of my ", ...runOpts }),
                            padUnderline(legalHeir, 20),
                            new TextRun({ text: " (Spouse/Son/Daughter etc) in accordance with Law of Succession. I undertake to indemnify the Society i.e. AFGIS from all claims, demands, losses, litigation expenses and undertake to refund the entire amounts along with interest @ 12% p.a (or as applicable from time to time) or any demand of whatsoever nature in the event of any dispute in r/o the death benefits received by me.", ...runOpts })
                        ],
                        spacing: { after: 240 }
                    }),

                    // Documents Checklist
                    new Paragraph({
                        children: [new TextRun({ text: "3.        I am enclosing the following documents along with this claim:", ...runOpts })],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({
                        tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
                        children: [
                            new TextRun({ text: "        (a)    Death Certificate\t", ...runOpts }),
                            new TextRun({ text: "□", size: 32, font: 'Segoe UI Symbol' })
                        ],
                        spacing: { after: 60 }
                    }),
                    new Paragraph({
                        tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
                        children: [
                            new TextRun({ text: "        (b)    Self attested copy of Aadhaar / PAN / Voter Id / Passport\t", ...runOpts }),
                            new TextRun({ text: "□", size: 32, font: 'Segoe UI Symbol' })
                        ],
                        spacing: { after: 60 }
                    }),
                    new Paragraph({
                        tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
                        children: [
                            new TextRun({ text: "        (c)    Copy of 1st page of Passbook & Cancelled Cheque (Individual Account).\t", ...runOpts }),
                            new TextRun({ text: "□", size: 32, font: 'Segoe UI Symbol' })
                        ],
                        spacing: { after: 240 }
                    }),

                    new Paragraph({
                        alignment: AlignmentType.JUSTIFIED,
                        spacing: { after: 240 },
                        children: [new TextRun({ text: "4.        I hereby acknowledge that I have read and understood the contents of this form and certify that the above particulars are correct.", ...runOpts })]
                    }),

                    // Bottom Signatures & Photo Table
                    new Table({
                        width: { size: 100, type: WidthType.PERCENTAGE },
                        borders: noBorders,
                        rows: [
                            new TableRow({
                                children: [
                                    // Left Col: Photo Box
                                    new TableCell({
                                        width: { size: 40, type: WidthType.PERCENTAGE },
                                        borders: noBorders,
                                        children: [
                                            new Table({
                                                width: { size: 2200, type: WidthType.DXA }, // approx 1.5 inches
                                                borders: {
                                                    top: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
                                                    bottom: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
                                                    left: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
                                                    right: { style: BorderStyle.SINGLE, size: 4, color: "000000" },
                                                },
                                                rows: [
                                                    new TableRow({
                                                        height: { value: 2600, rule: HeightRule.EXACT }, // approx 1.8 inches
                                                        children: [
                                                            new TableCell({
                                                                verticalAlign: VerticalAlign.CENTER,
                                                                children: [
                                                                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "Self attested photo", ...boldOpts, size: 16 })] }),
                                                                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: "of claimant", ...boldOpts, size: 16 })] })
                                                                ]
                                                            })
                                                        ]
                                                    })
                                                ]
                                            })
                                        ]
                                    }),
                                    // Right Col: Signatures
                                    new TableCell({
                                        width: { size: 60, type: WidthType.PERCENTAGE },
                                        borders: noBorders,
                                        children: [
                                            new Paragraph({ alignment: AlignmentType.RIGHT, children: [new TextRun({ text: "Signature of the claimant", ...boldOpts, underline: { type: UnderlineType.SINGLE } })], spacing: { after: 400 } }),
                                            new Paragraph({ children: [new TextRun({ text: "Address: ", ...runOpts }), padUnderline(address1, 45)] }),
                                            new Paragraph({ children: [padUnderline(address2, 55)], spacing: { before: 80 } }),
                                            new Paragraph({ children: [padUnderline(address3, 55)], spacing: { before: 80 } }),
                                        ]
                                    })
                                ]
                            }),
                            // Row 2: Place / Mobile
                            new TableRow({
                                children: [
                                    new TableCell({
                                        width: { size: 40, type: WidthType.PERCENTAGE },
                                        borders: noBorders,
                                        children: [
                                            new Paragraph({ spacing: { before: 200 }, children: [new TextRun({ text: "Place: ", ...runOpts }), padUnderline(place, 25)] })
                                        ]
                                    }),
                                    new TableCell({
                                        width: { size: 60, type: WidthType.PERCENTAGE },
                                        borders: noBorders,
                                        children: [
                                            new Paragraph({ spacing: { before: 200 }, children: [new TextRun({ text: "Mob no:/Tele(with STD Code) ", ...runOpts }), padUnderline(mobile, 25)] })
                                        ]
                                    })
                                ]
                            }),
                            // Row 3: Date / Email
                            new TableRow({
                                children: [
                                    new TableCell({
                                        width: { size: 40, type: WidthType.PERCENTAGE },
                                        borders: noBorders,
                                        children: [
                                            new Paragraph({ spacing: { before: 80 }, children: [new TextRun({ text: "Date: ", ...runOpts }), padUnderline(date, 25)] })
                                        ]
                                    }),
                                    new TableCell({
                                        width: { size: 60, type: WidthType.PERCENTAGE },
                                        borders: noBorders,
                                        children: [
                                            new Paragraph({ spacing: { before: 80 }, children: [new TextRun({ text: "E-mail id : ", ...runOpts }), padUnderline(email, 35)] })
                                        ]
                                    })
                                ]
                            })
                        ]
                    }),

                    // Part II
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { before: 300, after: 120 },
                        children: [new TextRun({ text: "Part – II", ...boldOpts, underline: { type: UnderlineType.SINGLE } })]
                    }),
                    new Paragraph({
                        alignment: AlignmentType.CENTER,
                        spacing: { after: 200 },
                        children: [new TextRun({ text: "(To be completed by AFGIS)", ...boldOpts, underline: { type: UnderlineType.SINGLE } })]
                    }),

                    new Paragraph({ children: [
                        new TextRun({ text: "Checked and passed for payment of ₹", ...runOpts }),
                        padUnderline("", 40)
                    ], spacing: { after: 120 } }),
                    
                    new Paragraph({ children: [
                        new TextRun({ text: "Rupees ", ...runOpts }),
                        padUnderline("", 80)
                    ], spacing: { after: 240 } }),
                    
                    new Paragraph({
                        tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
                        children: [new TextRun({ text: "\tApproved", ...boldOpts, underline: { type: UnderlineType.SINGLE } })],
                        spacing: { after: 600 } // Space for signature
                    }),

                    new Paragraph({
                        tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
                        children: [
                            new TextRun({ text: "JD(Finance)/Secretary, AFGIS", ...runOpts }),
                            new TextRun({ text: "\tPD AFGIS", ...boldOpts })
                        ],
                        spacing: { after: 240 }
                    }),

                    new Paragraph({
                        children: [new TextRun({ text: "Payment particulars :", ...runOpts, underline: { type: UnderlineType.SINGLE } })],
                        spacing: { after: 120 }
                    }),
                    new Paragraph({ children: [
                        new TextRun({ text: "        Paid ₹", ...runOpts }),
                        padUnderline("", 25)
                    ], spacing: { after: 120 } }),
                    
                    new Paragraph({ children: [
                        new TextRun({ text: "vide CMP/ECS ", ...runOpts }),
                        padUnderline("", 30),
                        new TextRun({ text: " Dated ", ...runOpts }),
                        padUnderline("", 25)
                    ], spacing: { after: 400 } }),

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

// server/api-handlers/generate.ts
import express2 from "express";

// server/routes/generate.ts
import express from "express";
import fs2 from "fs";
import path2 from "path";
import { Packer, Paragraph as Paragraph11, TextRun as TextRun11, AlignmentType as AlignmentType4 } from "docx";

// server/utils/fileToImageBuffer.ts
import fs from "fs";
import path from "path";
async function fileToImageBuffer(input) {
  const isUrl = input.startsWith("http://") || input.startsWith("https://");
  const ext = path.extname(isUrl ? new URL(input).pathname : input).toLowerCase();
  if (ext === ".pdf") {
    return null;
  }
  let imageBytes;
  if (isUrl) {
    const response = await fetch(input);
    if (!response.ok) throw new Error(`Failed to fetch file from URL: ${input}`);
    const arrayBuffer = await response.arrayBuffer();
    imageBytes = Buffer.from(arrayBuffer);
  } else {
    imageBytes = fs.readFileSync(input);
  }
  let extension = ext.replace(".", "");
  if (extension === "jpg") extension = "jpeg";
  if (extension !== "jpeg" && extension !== "png") {
    throw new Error(`Unsupported file type: ${ext}`);
  }
  return { buffer: imageBytes, extension };
}

// server/config/annexureMap.ts
var ANNEXURE_MAP = {
  bank: [
    "death_cert",
    "ppo",
    "bank_passbook"
  ],
  dav: [
    "death_cert",
    "ppo",
    "afwwa_card",
    "aadhar_card",
    "pan_card"
  ],
  afa: [
    "death_cert",
    "ppo",
    "afwwa_card"
  ],
  afwwa: [
    "death_cert",
    "ppo",
    "afwwa_card"
  ],
  afgis: [
    "death_cert",
    "ppo",
    "afwwa_card"
  ],
  fas: [
    "death_cert",
    "ppo",
    "afwwa_card",
    "aadhar_card",
    "pan_card"
  ],
  afgis_investments: [
    "death_cert",
    "legal_heir_cert",
    "aadhar_card",
    "pan_card",
    "bank_passbook"
  ],
  avic_claim: [
    "death_cert",
    "ppo",
    "afwwa_card"
  ],
  form222: [
    "death_cert",
    "aadhar_card",
    "pan_card",
    "bank_passbook"
  ]
};

// server/mappings/helpers.ts
var safe = (v) => v || "";
var formatVeteranNameWithRank = (v) => {
  const name = `${v.firstName} ${v.middleName || ""} ${v.surname}`.trim();
  return v.rank ? `${v.rank} ${name}` : name;
};
var formatVeteranNameWithoutRank = (v) => {
  return `${v.firstName} ${v.middleName || ""} ${v.surname}`.trim();
};
var formatServiceNumber = (v) => {
  const serviceNo = v.serviceNumber || "";
  const checkSuffix = v.checkSuffix || "";
  return checkSuffix ? `${serviceNo} (${checkSuffix})` : serviceNo;
};
var formatDateDDMMYYYY = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};
function getClaimantInfo(data) {
  const { claimantType } = data.veteranDetails;
  if (claimantType === "SPOUSE" || !claimantType) {
    return {
      name: data.spouseDetails.fullName,
      contactNumber: data.spouseDetails.contactNumber,
      address: data.spouseDetails.residentialAddress,
      relationshipToVeteran: "husband",
      claimantTitle: "widow"
    };
  }
  const claimantDep = data.dependants.find(
    (d) => (d.relationship || "").toUpperCase() === claimantType
  );
  return {
    name: claimantDep?.fullName || "",
    contactNumber: claimantDep?.contactNumber || "",
    address: claimantDep?.residentialAddress || "",
    relationshipToVeteran: "father",
    claimantTitle: claimantType === "SON" ? "son" : "daughter"
  };
}

// server/mappings/bank.mapping.ts
function mapBankIntimation(data) {
  const claimant = getClaimantInfo(data);
  return {
    SERVICE_NO: formatServiceNumber(data.veteranDetails),
    VETERAN_NAME: formatVeteranNameWithoutRank(data.veteranDetails),
    PPO_NO: safe(data.veteranDetails.ppdNumber),
    DATE_OF_DEATH: formatDateDDMMYYYY(data.veteranDetails.dateOfDeath),
    DATE_OF_RETIREMENT: formatDateDDMMYYYY(data.veteranDetails.dateOfRetirement),
    SPOUSE_NAME: safe(claimant.name),
    MOBILE_NUMBER: safe(claimant.contactNumber),
    ADDRESS: safe(claimant.address).toUpperCase(),
    PENSION_ADDRESS: safe(claimant.address).toUpperCase(),
    BANK_NAME: safe(data.bankDetails.bankName),
    BRANCH_NAME: safe(data.bankDetails.branch),
    ACCOUNT_NO: safe(data.bankDetails.accountNumber),
    IFSC_CODE: safe(data.bankDetails.ifscCode),
    DATE: formatDateDDMMYYYY((/* @__PURE__ */ new Date()).toISOString()),
    RANK: safe(data.veteranDetails.rank),
    VETERAN_RELATION: claimant.relationshipToVeteran,
    CLAIMANT_TITLE: claimant.claimantTitle
  };
}

// server/mappings/dav.mapping.ts
function mapDAVIntimation(formData) {
  const { veteranDetails, bankDetails } = formData;
  const claimant = getClaimantInfo(formData);
  return {
    /* =========================
       FROM BLOCK
       ========================= */
    SPOUSE_NAME: safe(claimant.name),
    ADDRESS_LINE_1: safe(claimant.address).toUpperCase(),
    ADDRESS_LINE_2: "",
    // optional second line
    MOBILE_NUMBER: safe(claimant.contactNumber),
    VETERAN_RELATION: claimant.relationshipToVeteran,
    CLAIMANT_TITLE: claimant.claimantTitle,
    /* =========================
       SERVICE PARTICULARS
       ========================= */
    SERVICE_NO: formatServiceNumber(veteranDetails),
    RANK: veteranDetails.rank || "",
    VETERAN_NAME: formatVeteranNameWithoutRank(veteranDetails),
    DATE_OF_DISCHARGE: formatDateDDMMYYYY(veteranDetails.dateOfRetirement),
    PPO_NO: veteranDetails.ppdNumber || "",
    BANK_NAME: bankDetails.bankName || "",
    ACCOUNT_NO: bankDetails.accountNumber || "",
    IFSC_CODE: bankDetails.ifscCode || "",
    AFWWA_CARD_NO: veteranDetails.afwwaCardNumber || "",
    /* =========================
       DATES
       ========================= */
    DATE_OF_DEATH: formatDateDDMMYYYY(veteranDetails.dateOfDeath)
  };
}

// server/utils/derive.ts
function deriveAge(dob) {
  if (!dob) return "";
  const diff = Date.now() - new Date(dob).getTime();
  return Math.floor(diff / (1e3 * 60 * 60 * 24 * 365)).toString();
}

// server/mappings/afgis.mapping.ts
function mapAFGISAffidavit(formData) {
  const { veteranDetails, spouseDetails, dependants = [] } = formData;
  const claimant = getClaimantInfo(formData);
  const claimantType = veteranDetails.claimantType;
  const isChildClaimant = claimantType === "SON" || claimantType === "DAUGHTER";
  const dependant = isChildClaimant ? dependants.find((d) => (d.relationship || "").toUpperCase() === claimantType) || {
    fullName: "",
    relationship: "",
    residentialAddress: "",
    address: "",
    dateOfBirth: "",
    placeofVerification: "",
    willingToForfeitGIS: "",
    isGISJointlyShared: ""
  } : dependants[0] || {
    fullName: "",
    relationship: "",
    residentialAddress: "",
    address: "",
    dateOfBirth: "",
    placeofVerification: "",
    willingToForfeitGIS: "",
    isGISJointlyShared: ""
  };
  return {
    /* ===== DEPENDANT ===== */
    DEPENDANT_NAME: safe(dependant.fullName).toUpperCase(),
    RELATIONSHIP: safe(dependant.relationship).toUpperCase(),
    // SON / DAUGHTER
    DEPENDANT_ADDRESS: safe(dependant.residentialAddress || dependant.address || claimant.address || spouseDetails.residentialAddress),
    DEPENDANT_AGE: deriveAge(dependant.dateOfBirth),
    PLACE_OF_VERIFICATION: safe(dependant.placeofVerification),
    /* ===== VETERAN ===== */
    VETERAN_NAME: formatVeteranNameWithRank(veteranDetails),
    SERVICE_NO: formatServiceNumber(veteranDetails),
    DATE_OF_DEATH: formatDateDDMMYYYY(veteranDetails.dateOfDeath),
    PLACE_OF_DEATH: safe(veteranDetails.placeOfDeath || ""),
    /* ===== SPOUSE ===== */
    SPOUSE_NAME: safe(spouseDetails.fullName || claimant.name).toUpperCase(),
    SPOUSE_RELATIONSHIP: "WIFE",
    /* ===== AFGIS ===== */
    FORFEIT_PERCENTAGE: dependant.willingToForfeitGIS === "YES" ? "50%" : "0%",
    FORFEIT_DECLARATION: dependant.willingToForfeitGIS === "YES" ? `That I hereby declare my willingness to forfeit my share of AVIC claim (i.e. 50%) in favour of my mother ${safe(spouseDetails.fullName).toUpperCase()}, W/O Late ${formatVeteranNameWithRank(veteranDetails)} (WIFE).` : `That I hereby declare that I am not willing to forfeit my share of AVIC claim and wish to continue with the current arrangement.`,
    /* ===== VERIFICATION ===== */
    VERIFICATION_DATE: formatDateDDMMYYYY((/* @__PURE__ */ new Date()).toISOString())
  };
}

// server/mappings/fas.mapping.ts
function mapFamilyPensionIntimation(formData) {
  const { veteranDetails, bankDetails, spouseDetails } = formData;
  const claimant = getClaimantInfo(formData);
  const VETERAN_NAME = formatVeteranNameWithoutRank(veteranDetails);
  return {
    /* =========================
       VETERAN DETAILS
       ========================= */
    SERVICE_NO: formatServiceNumber(veteranDetails),
    RANK: veteranDetails.rank || "",
    VETERAN_NAME,
    ADDRESS: safe(claimant.address).toUpperCase(),
    MOBILE_NUMBER: safe(claimant.contactNumber),
    DATE_OF_DISCHARGE: formatDateDDMMYYYY(veteranDetails.dateOfRetirement),
    PPO_NO: veteranDetails.ppdNumber || "",
    AFWWA_CARD_NO: veteranDetails.afwwaCardNumber || "",
    /* =========================
       DEATH DETAILS
       ========================= */
    DATE_OF_DEATH: formatDateDDMMYYYY(veteranDetails.dateOfDeath),
    /* =========================
       BANK DETAILS
       ========================= */
    BANK_NAME: bankDetails.bankName || "",
    ACCOUNT_NO: bankDetails.accountNumber || "",
    IFSC_CODE: bankDetails.ifscCode || "",
    /* =========================
       CLAIMANT DETAILS
       ========================= */
    SPOUSE_NAME: safe(claimant.name).toUpperCase(),
    VETERAN_RELATION: claimant.relationshipToVeteran,
    CLAIMANT_TITLE: claimant.claimantTitle,
    /* =========================
       AFGIS INVESTMENT DETAILS
       ========================= */
    AFGIS_INVESTMENT_STATUS: spouseDetails.hasInvestedAFGIS === "YES" ? "Invested" : "Not Invested",
    AFGIS_CONTINUATION_TEXT: spouseDetails.hasInvestedAFGIS === "YES" ? spouseDetails.investmentAFGIS === "YES" ? "Wishes to continue investment" : "Does not wish to continue investment" : ""
  };
}

// server/mappings/afa.mapping.ts
function mapAFAIntimation(data) {
  const claimant = getClaimantInfo(data);
  return {
    SERVICE_NO: formatServiceNumber(data.veteranDetails),
    VETERAN_NAME: formatVeteranNameWithoutRank(data.veteranDetails),
    DATE_OF_DEATH: formatDateDDMMYYYY(data.veteranDetails.dateOfDeath),
    RANK: safe(data.veteranDetails.rank),
    ADDRESS: safe(claimant.address).toUpperCase(),
    MOBILE_NUMBER: safe(claimant.contactNumber),
    SPOUSE_NAME: safe(claimant.name),
    CONTACT_NO: safe(claimant.contactNumber),
    DATE_OF_DISCHARGE: formatDateDDMMYYYY(data.veteranDetails.dateOfRetirement),
    PPO_NO: safe(data.veteranDetails.ppdNumber),
    AFWWA_CARD_NO: safe(data.veteranDetails.afwwaCardNumber),
    VETERAN_RELATION: claimant.relationshipToVeteran,
    CLAIMANT_TITLE: claimant.claimantTitle
  };
}

// server/mappings/awwa.mapping.ts
function mapAWWAIntimation(data) {
  const claimant = getClaimantInfo(data);
  return {
    SERVICE_NO: formatServiceNumber(data.veteranDetails),
    VETERAN_NAME: formatVeteranNameWithoutRank(data.veteranDetails),
    DATE_OF_DEATH: formatDateDDMMYYYY(data.veteranDetails.dateOfDeath),
    MOBILE_NUMBER: safe(claimant.contactNumber),
    RANK: safe(data.veteranDetails.rank),
    AFWWA_CARD_NO: safe(data.veteranDetails.afwwaCardNumber),
    SPOUSE_NAME: safe(claimant.name),
    PPO_NO: safe(data.veteranDetails.ppdNumber),
    DATE_OF_DISCHARGE: formatDateDDMMYYYY(data.veteranDetails.dateOfRetirement),
    ADDRESS: safe(claimant.address).toUpperCase(),
    VETERAN_RELATION: claimant.relationshipToVeteran,
    CLAIMANT_TITLE: claimant.claimantTitle
  };
}

// server/mappings/afgis_investments.mapping.ts
function mapAFGISInvestments(data) {
  const claimant = getClaimantInfo(data);
  return {
    SERVICE_NO: formatServiceNumber(data.veteranDetails),
    VETERAN_NAME: formatVeteranNameWithoutRank(data.veteranDetails),
    DATE_OF_DEATH: formatDateDDMMYYYY(data.veteranDetails.dateOfDeath),
    SPOUSE_NAME: safe(claimant.name),
    MOBILE_NUMBER: safe(claimant.contactNumber),
    ADDRESS: safe(claimant.address).toUpperCase(),
    VETERAN_RELATION: claimant.relationshipToVeteran,
    // AFGIS specific fields
    AFGIS_INVESTMENT_AMOUNT: data.spouseDetails.hasInvestedAFGIS === "YES" ? data.spouseDetails.afgisInvestmentAmount || "\u2014\u2014\u2014\u2014\u2014\u2014" : "\u2014\u2014\u2014\u2014\u2014\u2014",
    INVESTMENT_CONTINUATION: data.spouseDetails.investmentAFGIS === "YES" ? "interested" : "not interested",
    INVESTMENT_REQUEST: data.spouseDetails.investmentAFGIS === "YES" ? "- Issue fresh Fixed Deposit Receipts in my name" : "- Arrange to transfer the amount due to my bank account"
  };
}

// server/mappings/avic_claim.mapping.ts
function mapAVICClaim(data) {
  const claimant = getClaimantInfo(data);
  return {
    SERVICE_NO: formatServiceNumber(data.veteranDetails),
    VETERAN_NAME: formatVeteranNameWithoutRank(data.veteranDetails),
    DATE_OF_DEATH: formatDateDDMMYYYY(data.veteranDetails.dateOfDeath),
    SPOUSE_NAME: safe(claimant.name),
    MOBILE_NUMBER: safe(claimant.contactNumber),
    ADDRESS: safe(claimant.address).toUpperCase(),
    VETERAN_RELATION: claimant.relationshipToVeteran
  };
}

// server/mappings/form222.mapping.ts
function mapForm222(formData) {
  const { veteranDetails, spouseDetails, bankDetails } = formData;
  const claimant = getClaimantInfo(formData);
  const addressLines = safe(claimant.address).split(",").map((s) => s.trim()).filter(Boolean);
  return {
    CLAIMANT_NAME: safe(claimant.name),
    RELATION: safe(claimant.relationshipToVeteran),
    SERVICE_NO: safe(veteranDetails.serviceNumber),
    RANK: safe(veteranDetails.rank),
    DECEASED_NAME: safe(veteranDetails.name),
    DATE_OF_DEATH: safe(formatDateDDMMYYYY(veteranDetails.dateOfDeath)),
    CAUSE_OF_DEATH: safe(veteranDetails.causeOfDeath),
    SB_ACCOUNT_NO: safe(bankDetails.accountNumber),
    BANK_NAME: safe(bankDetails.bankName),
    BRANCH: safe(bankDetails.branch),
    IFSC_CODE: safe(bankDetails.ifscCode),
    BENEFIT_SHARE_PERCENT: "100",
    // Assuming 100% for sole claimant
    LEGAL_HEIR: safe(claimant.claimantTitle),
    ADDRESS_LINE1: addressLines[0] || "",
    ADDRESS_LINE2: addressLines[1] || "",
    ADDRESS_LINE3: addressLines.slice(2).join(", ") || "",
    ADDRESS_LINE4: "",
    PLACE: "",
    MOBILE_NO: safe(claimant.mobile),
    DATE: formatDateDDMMYYYY((/* @__PURE__ */ new Date()).toISOString()),
    EMAIL_ID: safe(claimant.email),
    PAYMENT_AMOUNT: "",
    PAYMENT_AMOUNT_WORDS: "",
    PAID_AMOUNT: "",
    CMP_ECS_REF: "",
    PAYMENT_DATE: ""
  };
}

// server/docx-templates/bank.docx.ts
import { Paragraph as Paragraph2, TextRun as TextRun2 } from "docx";

// server/docx-templates/shared.ts
import { Document, Paragraph, TextRun, AlignmentType, Table, TableRow, TableCell, BorderStyle, WidthType, ImageRun, SectionType } from "docx";
var FONT_NAME = "Times New Roman";
var FONT_SIZE = 22;
var defaultRunOptions = {
  font: FONT_NAME,
  size: FONT_SIZE
};
function createDocxDocument(children, sections = []) {
  return new Document({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 1440,
              right: 1440,
              bottom: 1440,
              left: 1440
            }
          }
        },
        children
      },
      ...sections
    ]
  });
}
function createFromBlock(name, address, mobile) {
  return [
    new Paragraph({
      children: [
        new TextRun({ text: "From", bold: true, ...defaultRunOptions })
      ],
      spacing: { after: 120 }
    }),
    new Paragraph({ children: [new TextRun({ text: name, ...defaultRunOptions })] }),
    new Paragraph({ children: [new TextRun({ text: address, ...defaultRunOptions })] }),
    new Paragraph({
      children: [new TextRun({ text: `Mobile: ${mobile}`, ...defaultRunOptions })],
      spacing: { after: 240 }
    })
  ];
}
function createToBlock(lines) {
  const paras = [
    new Paragraph({
      children: [
        new TextRun({ text: "To", bold: true, ...defaultRunOptions })
      ],
      spacing: { after: 120 }
    }),
    ...lines.map((line) => new Paragraph({ children: [new TextRun({ text: line, ...defaultRunOptions })] }))
  ];
  paras[paras.length - 1].spacing = { after: 240 };
  return paras;
}
function createTitle(line1, line2, isUnderline = true) {
  const paras = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({ text: line1, bold: true, ...defaultRunOptions })
      ]
    })
  ];
  if (line2) {
    paras.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({ text: line2, bold: true, underline: isUnderline ? {} : void 0, ...defaultRunOptions })
        ],
        spacing: { after: 240 }
      })
    );
  } else {
    paras[0].spacing = { after: 240 };
  }
  return paras;
}
function createNumberedPara(number, textRuns) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE, size: 0, color: "auto" },
      bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
      left: { style: BorderStyle.NONE, size: 0, color: "auto" },
      right: { style: BorderStyle.NONE, size: 0, color: "auto" },
      insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "auto" },
      insideVertical: { style: BorderStyle.NONE, size: 0, color: "auto" }
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: 5, type: WidthType.PERCENTAGE },
            children: [new Paragraph({ children: [new TextRun({ text: number, bold: true, ...defaultRunOptions })] })]
          }),
          new TableCell({
            width: { size: 95, type: WidthType.PERCENTAGE },
            children: [new Paragraph({ children: textRuns, alignment: AlignmentType.JUSTIFIED })]
          })
        ]
      })
    ]
  });
}
function createDetailsTable(rows) {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE, size: 0, color: "auto" },
      bottom: { style: BorderStyle.NONE, size: 0, color: "auto" },
      left: { style: BorderStyle.NONE, size: 0, color: "auto" },
      right: { style: BorderStyle.NONE, size: 0, color: "auto" },
      insideHorizontal: { style: BorderStyle.NONE, size: 0, color: "auto" },
      insideVertical: { style: BorderStyle.NONE, size: 0, color: "auto" }
    },
    rows: rows.map((r) => new TableRow({
      children: [
        new TableCell({
          width: { size: 5, type: WidthType.PERCENTAGE },
          children: [new Paragraph({ children: [new TextRun({ text: r.label, ...defaultRunOptions })] })]
        }),
        new TableCell({
          width: { size: 30, type: WidthType.PERCENTAGE },
          children: [new Paragraph({ children: [new TextRun({ text: r.sublabel, ...defaultRunOptions })] })]
        }),
        new TableCell({
          width: { size: 2, type: WidthType.PERCENTAGE },
          children: [new Paragraph({ children: [new TextRun({ text: ":", ...defaultRunOptions })] })]
        }),
        new TableCell({
          width: { size: 63, type: WidthType.PERCENTAGE },
          children: [new Paragraph({ children: [new TextRun({ text: r.value, ...defaultRunOptions })] })]
        })
      ]
    }))
  });
}
function createSignatureBlock(name) {
  return [
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [new TextRun({ text: "Yours faithfully,", ...defaultRunOptions })],
      spacing: { before: 480 }
    }),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [new TextRun({ text: name, ...defaultRunOptions })],
      spacing: { before: 480, after: 240 }
    })
  ];
}
function createAnnexureList(items) {
  const paras = [
    new Paragraph({
      children: [new TextRun({ text: "Annexure:", bold: true, underline: {}, ...defaultRunOptions })]
    })
  ];
  items.forEach((item, index) => {
    paras.push(
      new Paragraph({
        children: [new TextRun({ text: `${index + 1}. ${item}`, ...defaultRunOptions })]
      })
    );
  });
  return paras;
}
function createAnnexureSection(imageBuffer, extension, item) {
  return {
    properties: {
      type: SectionType.NEXT_PAGE,
      page: {
        margin: {
          top: 1440,
          right: 1440,
          bottom: 1440,
          left: 1440
        }
      }
    },
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: `[Annexure: ${item}]`,
            bold: true,
            ...defaultRunOptions
          })
        ],
        spacing: { after: 240 }
      }),
      new Paragraph({
        children: [
          new ImageRun({
            data: imageBuffer,
            transformation: {
              width: 600,
              height: 800
            },
            type: extension
          })
        ],
        alignment: AlignmentType.CENTER
      })
    ]
  };
}

// server/docx-templates/bank.docx.ts
function buildBankDocx(data, annexures = []) {
  return createDocxDocument([
    ...createFromBlock(data.SPOUSE_NAME || "", data.ADDRESS || "", data.MOBILE_NUMBER || ""),
    ...createToBlock([
      "Directorate of Air Veterans",
      "Air Headquarters, Subroto Park",
      "New Delhi \u2013 110010"
    ]),
    ...createTitle("DEATH INTIMATION OF RETIRED OFFICER", "FOR FAMILY PENSION AND FINANCIAL BENEFITS"),
    new Paragraph2({ children: [new TextRun2({ text: "Sir,", ...defaultRunOptions })], spacing: { after: 120 } }),
    createNumberedPara("1.", [
      new TextRun2({ text: `I regret to inform you that my ${data.VETERAN_RELATION || ""} whose service particulars are appended below expired on `, ...defaultRunOptions }),
      new TextRun2({ text: data.DATE_OF_DEATH || "", bold: true, ...defaultRunOptions }),
      new TextRun2({ text: " (Original Death Certificate attached).", ...defaultRunOptions })
    ]),
    new Paragraph2({ spacing: { before: 120, after: 120 } }),
    createDetailsTable([
      { label: "(a)", sublabel: "Service No", value: data.SERVICE_NO || "" },
      { label: "(b)", sublabel: "Rank", value: data.RANK || "" },
      { label: "(c)", sublabel: "Name", value: data.VETERAN_NAME || "" },
      { label: "(d)", sublabel: "Date of Retirement", value: data.DATE_OF_RETIREMENT || "" },
      { label: "(e)", sublabel: "PPO No", value: data.PPO_NO || "" },
      { label: "(f)", sublabel: "Address of Pension", value: data.PENSION_ADDRESS || "" },
      { label: "(g)", sublabel: "Disbursing Authority", value: "PCDA(AF) (SPARSH)" },
      { label: "(h)", sublabel: "Bank A/C No", value: data.ACCOUNT_NO || "" },
      { label: "(i)", sublabel: "IFSC", value: data.IFSC_CODE || "" }
    ]),
    new Paragraph2({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("2.", [
      new TextRun2({ text: `Further, I state that I am the legally eligible heir (${data.CLAIMANT_TITLE || ""}) of the above-named deceased.`, ...defaultRunOptions })
    ]),
    new Paragraph2({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("3.", [
      new TextRun2({ text: "This is for your information with a request to convert the joint account into single account.", ...defaultRunOptions })
    ]),
    ...createSignatureBlock(data.SPOUSE_NAME || ""),
    ...createAnnexureList([
      "Death Certificate",
      "PPO",
      "Bank Passbook"
    ])
  ], annexures);
}

// server/docx-templates/dav.docx.ts
import { Paragraph as Paragraph3, TextRun as TextRun3 } from "docx";
function buildDavDocx(data, annexures = []) {
  return createDocxDocument([
    ...createFromBlock(data.SPOUSE_NAME || "", data.ADDRESS_LINE_1 || "", data.MOBILE_NUMBER || ""),
    ...createToBlock([
      "Directorate of Air Veterans (OIC Family Pension)",
      "SMC Building, Subroto Park",
      "New Delhi \u2013 110010"
    ]),
    ...createTitle("DEATH INTIMATION OF RETIRED AIR OFFICER", "FOR FAMILY PENSION AND FINANCIAL BENEFITS"),
    new Paragraph3({ children: [new TextRun3({ text: "Sir,", ...defaultRunOptions })], spacing: { after: 120 } }),
    createNumberedPara("1.", [
      new TextRun3({ text: `I regret to inform you that my ${data.VETERAN_RELATION || ""} whose service particulars are appended below expired on `, ...defaultRunOptions }),
      new TextRun3({ text: data.DATE_OF_DEATH || "", bold: true, ...defaultRunOptions }),
      new TextRun3({ text: " (Death Certificate in original attached).", ...defaultRunOptions })
    ]),
    new Paragraph3({ spacing: { before: 120, after: 120 } }),
    createDetailsTable([
      { label: "(a)", sublabel: "Service No", value: data.SERVICE_NO || "" },
      { label: "(b)", sublabel: "Rank", value: data.RANK || "" },
      { label: "(c)", sublabel: "Name", value: data.VETERAN_NAME || "" },
      { label: "(d)", sublabel: "Date of Discharge", value: data.DATE_OF_DISCHARGE || "" },
      { label: "(e)", sublabel: "PPO No", value: data.PPO_NO || "" },
      { label: "(f)", sublabel: "Name of Bank", value: data.BANK_NAME || "" },
      { label: "(g)", sublabel: "Bank A/C No", value: data.ACCOUNT_NO || "" },
      { label: "(h)", sublabel: "IFSC", value: data.IFSC_CODE || "" },
      { label: "(i)", sublabel: "AFWWA Card No", value: data.AFWWA_CARD_NO || "" }
    ]),
    new Paragraph3({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("2.", [
      new TextRun3({ text: "I certify that my PPO (copy attached) is jointly notified and I have approached the bank to convert the joint account into a single account in my name.", ...defaultRunOptions })
    ]),
    new Paragraph3({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("3.", [
      new TextRun3({ text: `It is requested to release "Home Death Notification" so that all financial benefits (if any) can be released in my favour. Further, I state that I am the legally eligible heir (${data.CLAIMANT_TITLE || ""}) of the above-named deceased.`, ...defaultRunOptions })
    ]),
    ...createSignatureBlock(data.SPOUSE_NAME || ""),
    ...createAnnexureList([
      "Death Certificate",
      "PPO",
      "AFWWA Card",
      "Aadhaar",
      "PAN"
    ])
  ], annexures);
}

// server/docx-templates/afgis.docx.ts
import { Paragraph as Paragraph4, TextRun as TextRun4, AlignmentType as AlignmentType2 } from "docx";
function buildAfgisDocx(data, annexures = []) {
  return createDocxDocument([
    new Paragraph4({
      alignment: AlignmentType2.CENTER,
      children: [
        new TextRun4({ text: "AFFIDAVIT", bold: true, underline: {}, font: "Times New Roman", size: 28 })
        // 14pt
      ],
      spacing: { after: 240 }
    }),
    new Paragraph4({
      children: [
        new TextRun4({ text: `I, `, ...defaultRunOptions }),
        new TextRun4({ text: data.DEPENDANT_NAME || "", bold: true, ...defaultRunOptions }),
        new TextRun4({ text: `, S/D/O Late `, ...defaultRunOptions }),
        new TextRun4({ text: data.VETERAN_NAME || "", bold: true, ...defaultRunOptions }),
        new TextRun4({ text: ` (${data.RELATIONSHIP || ""}), residing at `, ...defaultRunOptions }),
        new TextRun4({ text: data.DEPENDANT_ADDRESS || "", bold: true, ...defaultRunOptions }),
        new TextRun4({ text: `, aged about `, ...defaultRunOptions }),
        new TextRun4({ text: data.DEPENDANT_AGE || "", bold: true, ...defaultRunOptions }),
        new TextRun4({ text: ` years, do hereby solemnly affirm and declare as under:`, ...defaultRunOptions })
      ],
      spacing: { after: 240 },
      alignment: AlignmentType2.JUSTIFIED
    }),
    createNumberedPara("1.", [
      new TextRun4({ text: `That my father Late `, ...defaultRunOptions }),
      new TextRun4({ text: data.VETERAN_NAME || "", bold: true, ...defaultRunOptions }),
      new TextRun4({ text: ` (${data.SERVICE_NO || ""}) expired on `, ...defaultRunOptions }),
      new TextRun4({ text: data.DATE_OF_DEATH || "", bold: true, ...defaultRunOptions }),
      new TextRun4({ text: ` at `, ...defaultRunOptions }),
      new TextRun4({ text: data.PLACE_OF_DEATH || "", bold: true, ...defaultRunOptions }),
      new TextRun4({ text: `.`, ...defaultRunOptions })
    ]),
    new Paragraph4({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("2.", [
      new TextRun4({ text: "That I am the legal heir of the deceased.", ...defaultRunOptions })
    ]),
    new Paragraph4({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("3.", [
      new TextRun4({ text: `That I am fully aware of the AVIC claim of my late father, which is to be settled.`, ...defaultRunOptions })
    ]),
    new Paragraph4({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("4.", [
      new TextRun4({ text: data.FORFEIT_DECLARATION || "", ...defaultRunOptions })
    ]),
    new Paragraph4({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("5.", [
      new TextRun4({ text: "That the above facts are true to the best of my knowledge and belief.", ...defaultRunOptions })
    ]),
    new Paragraph4({ spacing: { before: 480, after: 240 } }),
    new Paragraph4({
      alignment: AlignmentType2.RIGHT,
      children: [
        new TextRun4({ text: "Deponent", bold: true, ...defaultRunOptions })
      ],
      spacing: { after: 240 }
    }),
    new Paragraph4({
      alignment: AlignmentType2.CENTER,
      children: [
        new TextRun4({ text: "VERIFICATION", bold: true, underline: {}, ...defaultRunOptions })
      ],
      spacing: { after: 240 }
    }),
    new Paragraph4({
      children: [
        new TextRun4({ text: `Verified at `, ...defaultRunOptions }),
        new TextRun4({ text: data.PLACE_OF_VERIFICATION || "", bold: true, ...defaultRunOptions }),
        new TextRun4({ text: ` on this `, ...defaultRunOptions }),
        new TextRun4({ text: data.VERIFICATION_DATE || "", bold: true, ...defaultRunOptions }),
        new TextRun4({ text: ` day that the contents of the above affidavit are true and correct to the best of my knowledge and belief, and nothing has been concealed therein.`, ...defaultRunOptions })
      ],
      alignment: AlignmentType2.JUSTIFIED,
      spacing: { after: 480 }
    }),
    new Paragraph4({
      alignment: AlignmentType2.RIGHT,
      children: [
        new TextRun4({ text: "Deponent", bold: true, ...defaultRunOptions })
      ]
    })
  ], annexures);
}

// server/docx-templates/afa.docx.ts
import { Paragraph as Paragraph5, TextRun as TextRun5 } from "docx";
function buildAfaDocx(data, annexures = []) {
  return createDocxDocument([
    ...createFromBlock(data.SPOUSE_NAME || "", data.ADDRESS || "", data.MOBILE_NUMBER || ""),
    ...createToBlock([
      "Air Force Association",
      "Air Force Station, Race Course",
      "New Delhi - 110001"
    ]),
    ...createTitle("DEATH INTIMATION OF RETIRED OFFICER", "FOR FAMILY PENSION AND FINANCIAL BENEFITS"),
    new Paragraph5({ children: [new TextRun5({ text: "Sir,", ...defaultRunOptions })], spacing: { after: 120 } }),
    createNumberedPara("1.", [
      new TextRun5({ text: `I regret to inform you that my ${data.VETERAN_RELATION || ""} whose service particulars are appended below expired on `, ...defaultRunOptions }),
      new TextRun5({ text: data.DATE_OF_DEATH || "", bold: true, ...defaultRunOptions }),
      new TextRun5({ text: " (Death Certificate attached).", ...defaultRunOptions })
    ]),
    new Paragraph5({ spacing: { before: 120, after: 120 } }),
    createDetailsTable([
      { label: "(a)", sublabel: "Service No", value: data.SERVICE_NO || "" },
      { label: "(b)", sublabel: "Rank", value: data.RANK || "" },
      { label: "(c)", sublabel: "Name", value: data.VETERAN_NAME || "" },
      { label: "(d)", sublabel: "Date of Discharge", value: data.DATE_OF_DISCHARGE || "" },
      { label: "(e)", sublabel: "PPO No", value: data.PPO_NO || "" },
      { label: "(f)", sublabel: "AFWWA Card No", value: data.AFWWA_CARD_NO || "" }
    ]),
    new Paragraph5({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("2.", [
      new TextRun5({ text: `I wish to enroll as a member of Air Force Association as ${data.CLAIMANT_TITLE || ""}. Kindly advise the formalities required for the same.`, ...defaultRunOptions })
    ]),
    new Paragraph5({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("3.", [
      new TextRun5({ text: `It is requested to release all financial benefits, if any, in my favour. Further, I state that I am the legally eligible heir (${data.CLAIMANT_TITLE || ""}) of the above-named deceased.`, ...defaultRunOptions })
    ]),
    ...createSignatureBlock(data.SPOUSE_NAME || ""),
    ...createAnnexureList([
      "Copy of Death Certificate",
      "Copy of PPO",
      "Copy of AFWWA Card"
    ])
  ], annexures);
}

// server/docx-templates/awwa.docx.ts
import { Paragraph as Paragraph6, TextRun as TextRun6 } from "docx";
function buildAwwaDocx(data, annexures = []) {
  return createDocxDocument([
    ...createFromBlock(data.SPOUSE_NAME || "", data.ADDRESS || "", data.MOBILE_NUMBER || ""),
    ...createToBlock([
      "Air Force Wives Welfare Association (C)",
      "Santushti Complex, Race Course",
      "New Delhi \u2013 110001"
    ]),
    ...createTitle("DEATH INTIMATION OF RETIRED OFFICER", "FOR FAMILY PENSION AND FINANCIAL BENEFITS"),
    new Paragraph6({ children: [new TextRun6({ text: "Sir,", ...defaultRunOptions })], spacing: { after: 120 } }),
    createNumberedPara("1.", [
      new TextRun6({ text: `I regret to inform you that my ${data.VETERAN_RELATION || ""} whose service particulars are appended below expired on `, ...defaultRunOptions }),
      new TextRun6({ text: data.DATE_OF_DEATH || "", bold: true, ...defaultRunOptions }),
      new TextRun6({ text: " (Death Certificate attached).", ...defaultRunOptions })
    ]),
    new Paragraph6({ spacing: { before: 120, after: 120 } }),
    createDetailsTable([
      { label: "(a)", sublabel: "Service No", value: data.SERVICE_NO || "" },
      { label: "(b)", sublabel: "Rank", value: data.RANK || "" },
      { label: "(c)", sublabel: "Name", value: data.VETERAN_NAME || "" },
      { label: "(d)", sublabel: "Date of Discharge", value: data.DATE_OF_DISCHARGE || "" },
      { label: "(e)", sublabel: "PPO No", value: data.PPO_NO || "" },
      { label: "(f)", sublabel: "AFWWA Card No", value: data.AFWWA_CARD_NO || "" }
    ]),
    new Paragraph6({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("2.", [
      new TextRun6({ text: `It is requested to release all financial benefits (if any) in my favour. Further, I state that I am the legally eligible heir (${data.CLAIMANT_TITLE || ""}) of the above-named deceased.`, ...defaultRunOptions })
    ]),
    ...createSignatureBlock(data.SPOUSE_NAME || ""),
    ...createAnnexureList([
      "Copy of Death Certificate",
      "Copy of PPO",
      "Copy of AFWWA Card"
    ])
  ], annexures);
}

// server/docx-templates/fas.docx.ts
import { Paragraph as Paragraph7, TextRun as TextRun7 } from "docx";
function buildFasDocx(data, annexures = []) {
  return createDocxDocument([
    ...createFromBlock(data.SPOUSE_NAME || "", data.ADDRESS || "", data.MOBILE_NUMBER || ""),
    ...createToBlock([
      "Director, Air HQ Non-Public Funds",
      "AFGIS Building, Subroto Park",
      "New Delhi \u2013 110010"
    ]),
    ...createTitle("DEATH INTIMATION OF RETIRED OFFICER", "FOR FAMILY PENSION AND FINANCIAL BENEFITS"),
    new Paragraph7({ children: [new TextRun7({ text: "Sir,", ...defaultRunOptions })], spacing: { after: 120 } }),
    createNumberedPara("1.", [
      new TextRun7({ text: `I regret to inform you that my ${data.VETERAN_RELATION || ""} whose service particulars are appended below expired on `, ...defaultRunOptions }),
      new TextRun7({ text: data.DATE_OF_DEATH || "", bold: true, ...defaultRunOptions }),
      new TextRun7({ text: " (Copy of Death Certificate attached).", ...defaultRunOptions })
    ]),
    new Paragraph7({ spacing: { before: 120, after: 120 } }),
    createDetailsTable([
      { label: "(a)", sublabel: "Service No", value: data.SERVICE_NO || "" },
      { label: "(b)", sublabel: "Rank", value: data.RANK || "" },
      { label: "(c)", sublabel: "Name", value: data.VETERAN_NAME || "" },
      { label: "(d)", sublabel: "Date of Discharge", value: data.DATE_OF_DISCHARGE || "" },
      { label: "(e)", sublabel: "PPO No", value: data.PPO_NO || "" },
      { label: "(f)", sublabel: "Bank A/C No", value: data.ACCOUNT_NO || "" },
      { label: "(g)", sublabel: "Name of Bank", value: data.BANK_NAME || "" },
      { label: "(h)", sublabel: "IFSC", value: data.IFSC_CODE || "" },
      { label: "(i)", sublabel: "AFWWA Card No", value: data.AFWWA_CARD_NO || "" }
    ]),
    new Paragraph7({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("2.", [
      new TextRun7({ text: `It is requested to release all financial benefits in my favour. Further, I state that I am the legally eligible heir (${data.CLAIMANT_TITLE || ""}) of the above-named deceased.`, ...defaultRunOptions })
    ]),
    ...createSignatureBlock(data.SPOUSE_NAME || ""),
    new Paragraph7({
      children: [
        new TextRun7({ text: "AFGIS Investment Status: ", bold: true, ...defaultRunOptions }),
        new TextRun7({ text: data.AFGIS_INVESTMENT_STATUS || "", ...defaultRunOptions })
      ],
      spacing: { before: 240 }
    }),
    new Paragraph7({
      children: [
        new TextRun7({ text: data.AFGIS_CONTINUATION_TEXT || "", ...defaultRunOptions })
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

// server/docx-templates/afgis_investments.docx.ts
import { Paragraph as Paragraph8, TextRun as TextRun8 } from "docx";
function buildAfgisInvestmentsDocx(data, annexures = []) {
  return createDocxDocument([
    ...createFromBlock(data.SPOUSE_NAME || "", data.ADDRESS || "", data.MOBILE_NUMBER || ""),
    ...createToBlock([
      "PD AFGIS, Subroto Park",
      "New Delhi - 110010"
    ]),
    ...createTitle("IAF SOCIAL SECURITY DEPOSIT", "AFGIS"),
    new Paragraph8({ children: [new TextRun8({ text: "Sir,", ...defaultRunOptions })], spacing: { after: 120 } }),
    createNumberedPara("1.", [
      new TextRun8({ text: `I regret to inform you that my ${data.VETERAN_RELATION || ""} of Late `, ...defaultRunOptions }),
      new TextRun8({ text: data.VETERAN_NAME || "", bold: true, ...defaultRunOptions }),
      new TextRun8({ text: ` (${data.SERVICE_NO || ""}) expired on `, ...defaultRunOptions }),
      new TextRun8({ text: data.DATE_OF_DEATH || "", bold: true, ...defaultRunOptions }),
      new TextRun8({ text: ".", ...defaultRunOptions })
    ]),
    new Paragraph8({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("2.", [
      new TextRun8({ text: `It is intimated that a sum of Rs `, ...defaultRunOptions }),
      new TextRun8({ text: data.AFGIS_INVESTMENT_AMOUNT || "", bold: true, ...defaultRunOptions }),
      new TextRun8({ text: ` is invested with you in the above-mentioned scheme. Further I am the legal heir of the deceased Veteran.`, ...defaultRunOptions })
    ]),
    new Paragraph8({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("3.", [
      new TextRun8({ text: `I am `, ...defaultRunOptions }),
      new TextRun8({ text: data.INVESTMENT_CONTINUATION || "", bold: true, ...defaultRunOptions }),
      new TextRun8({ text: ` in continuing of investments with your esteemed organization.`, ...defaultRunOptions })
    ]),
    new Paragraph8({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("4.", [
      new TextRun8({ text: `In view of the above, it is requested to:`, ...defaultRunOptions })
    ]),
    new Paragraph8({
      children: [
        new TextRun8({ text: data.INVESTMENT_REQUEST || "", ...defaultRunOptions })
      ],
      spacing: { before: 120, left: 360 }
    }),
    ...createSignatureBlock(data.SPOUSE_NAME || ""),
    ...createAnnexureList([
      "Death Certificate",
      "Aadhar/PAN Cards",
      "Cancelled Cheque",
      "Legal Heir Certificate"
    ])
  ], annexures);
}

// server/docx-templates/avic_claim.docx.ts
import { Paragraph as Paragraph9, TextRun as TextRun9 } from "docx";
function buildAvicClaimDocx(data, annexures = []) {
  return createDocxDocument([
    ...createFromBlock(data.SPOUSE_NAME || "", data.ADDRESS || "", data.MOBILE_NUMBER || ""),
    ...createToBlock([
      "PD AFGIS, Subroto Park",
      "New Delhi - 110010"
    ]),
    ...createTitle("AVIC CLAIM", "AFGIS"),
    new Paragraph9({ children: [new TextRun9({ text: "Sir,", ...defaultRunOptions })], spacing: { after: 120 } }),
    createNumberedPara("1.", [
      new TextRun9({ text: `I regret to inform you that my ${data.VETERAN_RELATION || ""} Late `, ...defaultRunOptions }),
      new TextRun9({ text: data.VETERAN_NAME || "", bold: true, ...defaultRunOptions }),
      new TextRun9({ text: ` (${data.SERVICE_NO || ""}) expired on `, ...defaultRunOptions }),
      new TextRun9({ text: data.DATE_OF_DEATH || "", bold: true, ...defaultRunOptions }),
      new TextRun9({ text: ".", ...defaultRunOptions })
    ]),
    new Paragraph9({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("2.", [
      new TextRun9({ text: "Herewith I am attaching the following documents duly completed in all respects for release of Insurance claim:-", ...defaultRunOptions })
    ]),
    new Paragraph9({ children: [new TextRun9({ text: "(a) Original Death Certificate.", ...defaultRunOptions })], spacing: { before: 120, left: 360 } }),
    new Paragraph9({ children: [new TextRun9({ text: "(b) PRIC/AVIC Card in Original.", ...defaultRunOptions })], spacing: { left: 360 } }),
    new Paragraph9({ children: [new TextRun9({ text: "(c) Approved copy of Form 224.", ...defaultRunOptions })], spacing: { left: 360 } }),
    new Paragraph9({ children: [new TextRun9({ text: "(d) Notarized No Objection Certificate of other beneficiaries if they want to forego their share of Insurance claim (Applicable when more than one person is nominated).", ...defaultRunOptions })], spacing: { left: 360 } }),
    new Paragraph9({ spacing: { before: 120, after: 120 } }),
    createNumberedPara("3.", [
      new TextRun9({ text: `It is requested to release all financial benefits in my favour. Further I state that I am the legally eligible heir of the above-named deceased.`, ...defaultRunOptions })
    ]),
    ...createSignatureBlock(data.SPOUSE_NAME || ""),
    ...createAnnexureList([
      "As stated above"
    ])
  ], annexures);
}

// server/docx-templates/form222.docx.ts
import { Document as Document10, Paragraph as Paragraph10, TextRun as TextRun10, AlignmentType as AlignmentType3, Table as Table2, TableRow as TableRow2, TableCell as TableCell2, BorderStyle as BorderStyle2, WidthType as WidthType2, HeightRule, UnderlineType, VerticalAlign, TabStopType } from "docx";
var FONT_SIZE2 = 20;
var FONT_NAME2 = "Arial";
var runOpts = {
  font: FONT_NAME2,
  size: FONT_SIZE2
};
var boldOpts = {
  ...runOpts,
  bold: true
};
var noBorders = {
  top: { style: BorderStyle2.NONE, size: 0, color: "auto" },
  bottom: { style: BorderStyle2.NONE, size: 0, color: "auto" },
  left: { style: BorderStyle2.NONE, size: 0, color: "auto" },
  right: { style: BorderStyle2.NONE, size: 0, color: "auto" },
  insideHorizontal: { style: BorderStyle2.NONE, size: 0, color: "auto" },
  insideVertical: { style: BorderStyle2.NONE, size: 0, color: "auto" }
};
function safe2(val) {
  return val || "";
}
function padUnderline(text, minChars) {
  const s = safe2(text);
  let padded = s;
  if (s.length < minChars) {
    const diff = minChars - s.length;
    const padL = Math.floor(diff / 2);
    const padR = diff - padL;
    padded = "\xA0".repeat(padL) + s + "\xA0".repeat(padR);
  } else {
    padded = "\xA0" + s + "\xA0";
  }
  return new TextRun10({ text: padded, underline: { type: UnderlineType.SINGLE }, ...runOpts });
}
function buildForm222Docx(data, annexures = []) {
  const claimantName = safe2(data["CLAIMANT_NAME"]);
  const relation = safe2(data["RELATION"]);
  const serviceNo = safe2(data["SERVICE_NO"]);
  const rank = safe2(data["RANK"]);
  const veteranName = safe2(data["DECEASED_NAME"]);
  const dateOfDeath = safe2(data["DATE_OF_DEATH"]);
  const causeOfDeath = safe2(data["CAUSE_OF_DEATH"]);
  const accountNo = safe2(data["SB_ACCOUNT_NO"]);
  const bankName = safe2(data["BANK_NAME"]);
  const branch = safe2(data["BRANCH"]);
  const ifsc = safe2(data["IFSC_CODE"]);
  const share = safe2(data["BENEFIT_SHARE_PERCENT"]);
  const legalHeir = safe2(data["LEGAL_HEIR"]);
  const address1 = safe2(data["ADDRESS_LINE1"]);
  const address2 = safe2(data["ADDRESS_LINE2"]);
  const address3 = safe2(data["ADDRESS_LINE3"]);
  const mobile = safe2(data["MOBILE_NO"]);
  const date = safe2(data["DATE"]);
  const email = safe2(data["EMAIL_ID"]);
  const place = safe2(data["PLACE"]);
  const RIGHT_TAB = 10460;
  const doc = new Document10({
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720,
              // 0.5 inch
              right: 720,
              bottom: 720,
              left: 720
            }
          }
        },
        children: [
          // Header Right
          new Paragraph10({
            alignment: AlignmentType3.RIGHT,
            children: [new TextRun10({ text: "AFGIS- 222 (WITHOUT PREJUDICE)", ...boldOpts })]
          }),
          new Paragraph10({
            alignment: AlignmentType3.RIGHT,
            children: [new TextRun10({ text: "(To be raised in single copy)", ...runOpts })],
            spacing: { after: 200 }
          }),
          // Main Title Center
          new Paragraph10({
            alignment: AlignmentType3.CENTER,
            children: [new TextRun10({ text: "AIR FORCE GROUP INSURANCE SOCIETY", ...boldOpts, underline: { type: UnderlineType.SINGLE } })]
          }),
          new Paragraph10({
            alignment: AlignmentType3.CENTER,
            children: [new TextRun10({ text: "AIR VETERANS DEATH CLAIM FORM", ...boldOpts, underline: { type: UnderlineType.SINGLE } })]
          }),
          new Paragraph10({
            alignment: AlignmentType3.CENTER,
            children: [new TextRun10({ text: "Part \u2013 I (To be completed by the claimant)", ...boldOpts, underline: { type: UnderlineType.SINGLE } })],
            spacing: { after: 240 }
          }),
          // Particulars
          new Paragraph10({
            children: [new TextRun10({ text: "Particulars", ...boldOpts, underline: { type: UnderlineType.SINGLE } })],
            spacing: { after: 200 }
          }),
          // Paragraph 1: continuous wrapping text
          new Paragraph10({
            alignment: AlignmentType3.JUSTIFIED,
            spacing: { line: 360 },
            // 1.5 line spacing for fillability
            children: [
              new TextRun10({ text: "1.        I, ", ...runOpts }),
              padUnderline(claimantName, 35),
              new TextRun10({ text: " (Name) ", ...runOpts }),
              padUnderline(relation, 20),
              new TextRun10({ text: " (relation) of Late ", ...runOpts }),
              padUnderline(serviceNo, 25),
              new TextRun10({ text: " (Service No) ", ...runOpts }),
              padUnderline(rank, 15),
              new TextRun10({ text: " (Rank) ", ...runOpts }),
              padUnderline(veteranName, 35),
              new TextRun10({ text: " (Name) who died on ", ...runOpts }),
              padUnderline(dateOfDeath, 20),
              new TextRun10({ text: " due to ", ...runOpts }),
              padUnderline(causeOfDeath, 25),
              new TextRun10({ text: " (cause of death) request, Air Force Group Insurance Society to remit the amount due to me under the Air Veterans Insurance Cover to my SB A/c No: ", ...runOpts }),
              padUnderline(accountNo, 35)
            ]
          }),
          new Paragraph10({
            spacing: { before: 200, line: 360 },
            children: [
              new TextRun10({ text: "Bank Name ", ...runOpts }),
              padUnderline(bankName, 40),
              new TextRun10({ text: " Branch ", ...runOpts }),
              padUnderline(branch, 40)
            ]
          }),
          new Paragraph10({
            spacing: { before: 200, after: 240, line: 360 },
            children: [
              new TextRun10({ text: "IFSC Code ", ...runOpts }),
              padUnderline(ifsc, 40)
            ]
          }),
          // Declaration
          new Paragraph10({
            children: [new TextRun10({ text: "Declaration", ...boldOpts, underline: { type: UnderlineType.SINGLE } })],
            spacing: { after: 200 }
          }),
          new Paragraph10({
            alignment: AlignmentType3.JUSTIFIED,
            spacing: { line: 280, after: 240 },
            children: [
              new TextRun10({ text: "2.        I am eligible for the said benefits for ", ...runOpts }),
              padUnderline(share, 10),
              new TextRun10({ text: "% share, payable as per the rules and regulations of the Society. I say that I receive the payment of insurance benefits as a trustee being the nominee and undertake to disburse the same amongst all other eligible legal heirs of my ", ...runOpts }),
              padUnderline(legalHeir, 20),
              new TextRun10({ text: " (Spouse/Son/Daughter etc) in accordance with Law of Succession. I undertake to indemnify the Society i.e. AFGIS from all claims, demands, losses, litigation expenses and undertake to refund the entire amounts along with interest @ 12% p.a (or as applicable from time to time) or any demand of whatsoever nature in the event of any dispute in r/o the death benefits received by me.", ...runOpts })
            ]
          }),
          // Documents Checklist
          new Paragraph10({
            children: [new TextRun10({ text: "3.        I am enclosing the following documents along with this claim:", ...runOpts })],
            spacing: { after: 120 }
          }),
          new Paragraph10({
            tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
            children: [
              new TextRun10({ text: "        (a)    Death Certificate	", ...runOpts }),
              new TextRun10({ text: "\u25A1", size: 32, font: "Segoe UI Symbol" })
            ],
            spacing: { after: 60 }
          }),
          new Paragraph10({
            tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
            children: [
              new TextRun10({ text: "        (b)    Self attested copy of Aadhaar / PAN / Voter Id / Passport	", ...runOpts }),
              new TextRun10({ text: "\u25A1", size: 32, font: "Segoe UI Symbol" })
            ],
            spacing: { after: 60 }
          }),
          new Paragraph10({
            tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
            children: [
              new TextRun10({ text: "        (c)    Copy of 1st page of Passbook & Cancelled Cheque (Individual Account).	", ...runOpts }),
              new TextRun10({ text: "\u25A1", size: 32, font: "Segoe UI Symbol" })
            ],
            spacing: { after: 240 }
          }),
          new Paragraph10({
            alignment: AlignmentType3.JUSTIFIED,
            spacing: { after: 240 },
            children: [new TextRun10({ text: "4.        I hereby acknowledge that I have read and understood the contents of this form and certify that the above particulars are correct.", ...runOpts })]
          }),
          // Bottom Signatures & Photo Table
          new Table2({
            width: { size: 100, type: WidthType2.PERCENTAGE },
            borders: noBorders,
            rows: [
              new TableRow2({
                children: [
                  // Left Col: Photo Box
                  new TableCell2({
                    width: { size: 40, type: WidthType2.PERCENTAGE },
                    borders: noBorders,
                    children: [
                      new Table2({
                        width: { size: 2200, type: WidthType2.DXA },
                        // approx 1.5 inches
                        borders: {
                          top: { style: BorderStyle2.SINGLE, size: 4, color: "000000" },
                          bottom: { style: BorderStyle2.SINGLE, size: 4, color: "000000" },
                          left: { style: BorderStyle2.SINGLE, size: 4, color: "000000" },
                          right: { style: BorderStyle2.SINGLE, size: 4, color: "000000" }
                        },
                        rows: [
                          new TableRow2({
                            height: { value: 2600, rule: HeightRule.EXACT },
                            // approx 1.8 inches
                            children: [
                              new TableCell2({
                                verticalAlign: VerticalAlign.CENTER,
                                children: [
                                  new Paragraph10({ alignment: AlignmentType3.CENTER, children: [new TextRun10({ text: "Self attested photo", ...boldOpts, size: 16 })] }),
                                  new Paragraph10({ alignment: AlignmentType3.CENTER, children: [new TextRun10({ text: "of claimant", ...boldOpts, size: 16 })] })
                                ]
                              })
                            ]
                          })
                        ]
                      })
                    ]
                  }),
                  // Right Col: Signatures
                  new TableCell2({
                    width: { size: 60, type: WidthType2.PERCENTAGE },
                    borders: noBorders,
                    children: [
                      new Paragraph10({ alignment: AlignmentType3.RIGHT, children: [new TextRun10({ text: "Signature of the claimant", ...boldOpts, underline: { type: UnderlineType.SINGLE } })], spacing: { after: 400 } }),
                      new Paragraph10({ children: [new TextRun10({ text: "Address: ", ...runOpts }), padUnderline(address1, 45)] }),
                      new Paragraph10({ children: [padUnderline(address2, 55)], spacing: { before: 80 } }),
                      new Paragraph10({ children: [padUnderline(address3, 55)], spacing: { before: 80 } })
                    ]
                  })
                ]
              }),
              // Row 2: Place / Mobile
              new TableRow2({
                children: [
                  new TableCell2({
                    width: { size: 40, type: WidthType2.PERCENTAGE },
                    borders: noBorders,
                    children: [
                      new Paragraph10({ spacing: { before: 200 }, children: [new TextRun10({ text: "Place: ", ...runOpts }), padUnderline(place, 25)] })
                    ]
                  }),
                  new TableCell2({
                    width: { size: 60, type: WidthType2.PERCENTAGE },
                    borders: noBorders,
                    children: [
                      new Paragraph10({ spacing: { before: 200 }, children: [new TextRun10({ text: "Mob no:/Tele(with STD Code) ", ...runOpts }), padUnderline(mobile, 25)] })
                    ]
                  })
                ]
              }),
              // Row 3: Date / Email
              new TableRow2({
                children: [
                  new TableCell2({
                    width: { size: 40, type: WidthType2.PERCENTAGE },
                    borders: noBorders,
                    children: [
                      new Paragraph10({ spacing: { before: 80 }, children: [new TextRun10({ text: "Date: ", ...runOpts }), padUnderline(date, 25)] })
                    ]
                  }),
                  new TableCell2({
                    width: { size: 60, type: WidthType2.PERCENTAGE },
                    borders: noBorders,
                    children: [
                      new Paragraph10({ spacing: { before: 80 }, children: [new TextRun10({ text: "E-mail id : ", ...runOpts }), padUnderline(email, 35)] })
                    ]
                  })
                ]
              })
            ]
          }),
          // Part II
          new Paragraph10({
            alignment: AlignmentType3.CENTER,
            spacing: { before: 300, after: 120 },
            children: [new TextRun10({ text: "Part \u2013 II", ...boldOpts, underline: { type: UnderlineType.SINGLE } })]
          }),
          new Paragraph10({
            alignment: AlignmentType3.CENTER,
            spacing: { after: 200 },
            children: [new TextRun10({ text: "(To be completed by AFGIS)", ...boldOpts, underline: { type: UnderlineType.SINGLE } })]
          }),
          new Paragraph10({ children: [
            new TextRun10({ text: "Checked and passed for payment of \u20B9", ...runOpts }),
            padUnderline("", 40)
          ], spacing: { after: 120 } }),
          new Paragraph10({ children: [
            new TextRun10({ text: "Rupees ", ...runOpts }),
            padUnderline("", 80)
          ], spacing: { after: 240 } }),
          new Paragraph10({
            tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
            children: [new TextRun10({ text: "	Approved", ...boldOpts, underline: { type: UnderlineType.SINGLE } })],
            spacing: { after: 600 }
            // Space for signature
          }),
          new Paragraph10({
            tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
            children: [
              new TextRun10({ text: "JD(Finance)/Secretary, AFGIS", ...runOpts }),
              new TextRun10({ text: "	PD AFGIS", ...boldOpts })
            ],
            spacing: { after: 240 }
          }),
          new Paragraph10({
            children: [new TextRun10({ text: "Payment particulars :", ...runOpts, underline: { type: UnderlineType.SINGLE } })],
            spacing: { after: 120 }
          }),
          new Paragraph10({ children: [
            new TextRun10({ text: "        Paid \u20B9", ...runOpts }),
            padUnderline("", 25)
          ], spacing: { after: 120 } }),
          new Paragraph10({ children: [
            new TextRun10({ text: "vide CMP/ECS ", ...runOpts }),
            padUnderline("", 30),
            new TextRun10({ text: " Dated ", ...runOpts }),
            padUnderline("", 25)
          ], spacing: { after: 400 } }),
          new Paragraph10({
            alignment: AlignmentType3.RIGHT,
            children: [new TextRun10({ text: "(JD Finance), AFGIS", ...runOpts })]
          })
        ]
      },
      ...annexures
    ]
  });
  return doc;
}

// server/routes/generate.ts
var DOC_NAMES = {
  "ppo": "PPO Copy",
  "death_cert": "Death Certificate",
  "marriage_cert": "Marriage Certificate",
  "bank_passbook": "Bank Passbook / Cheque",
  "afwwa_card": "AFWWA Card Copy",
  "aadhar_card": "Aadhaar Card",
  "pan_card": "PAN Card",
  "legal_heir_cert": "Legal Heir Certificate"
};
var router = express.Router();
function sanitizePathSegment(value) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!/^[a-zA-Z0-9._-]+$/.test(trimmed)) return null;
  if (trimmed === "." || trimmed === "..") return null;
  return trimmed;
}
function normalizeCaseId(value) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const replaced = trimmed.replace(/[^a-zA-Z0-9._-]+/g, "_");
  const collapsed = replaced.replace(/_+/g, "_");
  const cleaned = collapsed.replace(/^[._-]+/, "").replace(/[._-]+$/, "");
  if (!cleaned) return null;
  if (cleaned === "." || cleaned === "..") return null;
  return cleaned;
}
function getDocStorageName(doc) {
  if (doc.storageName) return path2.basename(doc.storageName);
  const ext = doc.name ? path2.extname(doc.name) : "";
  const safeId = sanitizePathSegment(doc.id);
  if (!safeId) return null;
  return `${safeId}${ext}`;
}
router.get("/static/form222", (req, res) => {
  const filePath = path2.join(process.cwd(), "templates", "FORM_222.pdf");
  if (fs2.existsSync(filePath)) {
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", 'attachment; filename="Form_222.pdf"');
    const fileStream = fs2.createReadStream(filePath);
    fileStream.pipe(res);
  } else {
    res.status(404).json({ message: "Static form not found" });
  }
});
router.post("/:letterType", async (req, res) => {
  try {
    const { letterType } = req.params;
    const body = req.body;
    const documents = body.documents ?? [];
    const rawCaseId = body.veteranDetails?.serviceNumber ?? (typeof req.body.caseId === "string" ? req.body.caseId : void 0);
    const caseId = rawCaseId ? normalizeCaseId(rawCaseId) : null;
    const annexureIds = ANNEXURE_MAP[letterType] || [];
    if (annexureIds.length > 0 && !caseId) {
      return res.status(400).json({ message: "Missing or invalid service number" });
    }
    const formData = body;
    const annexureInputs = [];
    const annexureNames = [];
    if (caseId && annexureIds.length > 0) {
      const caseDir = path2.join(process.cwd(), "uploads", caseId);
      const missingAnnexures = [];
      for (const annexureId of annexureIds) {
        const doc2 = documents.find((d) => d.id === annexureId);
        if (!doc2 || doc2.status !== "UPLOADED") {
          continue;
        }
        const humanReadableName = DOC_NAMES[annexureId] || doc2.name;
        if (doc2.url && doc2.url.startsWith("http")) {
          annexureInputs.push(doc2.url);
          annexureNames.push(humanReadableName);
          continue;
        }
        let filePath = "";
        if (doc2.url && doc2.url.startsWith("/api/files/")) {
          const parts = doc2.url.split("/");
          if (parts.length >= 5) {
            filePath = path2.join(process.cwd(), "uploads", parts[3], parts.slice(4).join("/"));
          }
        }
        if (!filePath || !fs2.existsSync(filePath)) {
          const storageName = getDocStorageName(doc2);
          if (storageName) {
            filePath = path2.join(caseDir, storageName);
          }
        }
        if (filePath && fs2.existsSync(filePath)) {
          annexureInputs.push(filePath);
          annexureNames.push(humanReadableName);
        }
      }
    }
    let mappedData = {};
    let docGenerator = null;
    switch (letterType) {
      case "bank":
        mappedData = mapBankIntimation(formData);
        docGenerator = buildBankDocx;
        break;
      case "dav":
        mappedData = mapDAVIntimation(formData);
        docGenerator = buildDavDocx;
        break;
      case "afgis":
        mappedData = mapAFGISAffidavit(formData);
        docGenerator = buildAfgisDocx;
        break;
      case "afa":
        mappedData = mapAFAIntimation(formData);
        docGenerator = buildAfaDocx;
        break;
      case "afwwa":
        mappedData = mapAWWAIntimation(formData);
        docGenerator = buildAwwaDocx;
        break;
      case "fas":
        mappedData = mapFamilyPensionIntimation(formData);
        docGenerator = buildFasDocx;
        break;
      case "afgis_investments":
        mappedData = mapAFGISInvestments(formData);
        docGenerator = buildAfgisInvestmentsDocx;
        break;
      case "avic_claim":
        mappedData = mapAVICClaim(formData);
        docGenerator = buildAvicClaimDocx;
        break;
      case "form222":
        mappedData = mapForm222(formData);
        docGenerator = buildForm222Docx;
        break;
      default:
        return res.status(400).json({ message: "Invalid letter type" });
    }
    const annexureSections = [];
    for (let i = 0; i < annexureInputs.length; i++) {
      const input = annexureInputs[i];
      const name = annexureNames[i];
      try {
        const imgData = await fileToImageBuffer(input);
        if (imgData) {
          annexureSections.push(createAnnexureSection(imgData.buffer, imgData.extension, name));
        } else {
          annexureSections.push({
            properties: { type: "nextPage" },
            children: [
              new Paragraph11({
                alignment: AlignmentType4.CENTER,
                children: [
                  new TextRun11({
                    text: `[Annexure: ${name}]`,
                    bold: true,
                    ...defaultRunOptions
                  })
                ]
              }),
              new Paragraph11({
                alignment: AlignmentType4.CENTER,
                children: [
                  new TextRun11({
                    text: `(This file was uploaded as a PDF and cannot be embedded directly in the DOCX file. Please attach it separately.)`,
                    ...defaultRunOptions
                  })
                ]
              })
            ]
          });
        }
      } catch (err) {
        console.error(`Failed to process annexure ${input}:`, err);
      }
    }
    const doc = docGenerator(mappedData, annexureSections);
    const docxBuffer = await Packer.toBuffer(doc);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${letterType.toUpperCase()}_Letter.docx"`
    );
    res.send(docxBuffer);
  } catch (err) {
    console.error("Generate Error:", err);
    res.status(500).json({ message: "DOCX generation failed" });
  }
});
var generate_default = router;

// server/api-handlers/generate.ts
var app = express2();
app.use((req, res, next) => {
  if (req.body && typeof req.body === "object" && Object.keys(req.body).length > 0) {
    next();
  } else {
    express2.json({ limit: "10mb" })(req, res, next);
  }
});
app.use("/api/generate", generate_default);
var generate_default2 = app;
export {
  generate_default2 as default
};

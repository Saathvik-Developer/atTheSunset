import { FormData, TemplateData } from '../types';
import { getClaimantInfo, safe, formatDateDDMMYYYY } from './helpers';

export function mapForm222(formData: FormData): TemplateData {
    const { veteranDetails, spouseDetails, bankDetails } = formData;
    const claimant = getClaimantInfo(formData);
    const addressLines = safe(claimant.address).split(',').map(s => s.trim()).filter(Boolean);

    return {
        CLAIMANT_NAME: safe(claimant.name),
        RELATION: safe(claimant.relationshipToVeteran),
        SERVICE_NO: safe(veteranDetails.serviceNumber),
        RANK: safe(veteranDetails.rank),
        DECEASED_NAME: safe(veteranDetails.name),
        DATE_OF_DEATH: safe(formatDateDDMMYYYY(veteranDetails.dateOfDeath)),
        CAUSE_OF_DEATH: safe((veteranDetails as any).causeOfDeath),
        SB_ACCOUNT_NO: safe(bankDetails.accountNumber),
        BANK_NAME: safe(bankDetails.bankName),
        BRANCH: safe(bankDetails.branch),
        IFSC_CODE: safe(bankDetails.ifscCode),
        BENEFIT_SHARE_PERCENT: '100', // Assuming 100% for sole claimant
        LEGAL_HEIR: safe(claimant.claimantTitle),
        ADDRESS_LINE1: addressLines[0] || '',
        ADDRESS_LINE2: addressLines[1] || '',
        ADDRESS_LINE3: addressLines.slice(2).join(', ') || '',
        ADDRESS_LINE4: '',
        PLACE: '',
        MOBILE_NO: safe(claimant.mobile),
        DATE: formatDateDDMMYYYY(new Date().toISOString()),
        EMAIL_ID: safe(claimant.email),
        PAYMENT_AMOUNT: '',
        PAYMENT_AMOUNT_WORDS: '',
        PAID_AMOUNT: '',
        CMP_ECS_REF: '',
        PAYMENT_DATE: ''
    };
}

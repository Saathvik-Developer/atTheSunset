import { FormData, TemplateData } from '../types';
import { getClaimantInfo, safe } from './helpers';

export function mapForm222(formData: FormData): TemplateData {
    const { veteranDetails, spouseDetails, childDetails, bankDetails } = formData;
    const claimant = getClaimantInfo(veteranDetails, spouseDetails, childDetails);

    return {
        CLAIMANT_NAME: safe(claimant.name),
        VETERAN_RELATION: safe(claimant.relationshipToVeteran),
        SERVICE_NO: safe(veteranDetails.serviceNumber),
        RANK: safe(veteranDetails.rank),
        VETERAN_NAME: safe(veteranDetails.name),
        DATE_OF_DEATH: safe(veteranDetails.dateOfDeath),
        CAUSE_OF_DEATH: safe((veteranDetails as any).causeOfDeath),
        ACCOUNT_NO: safe(bankDetails.accountNumber),
        BANK_NAME: safe(bankDetails.bankName),
        BANK_BRANCH: safe(bankDetails.branch),
        IFSC_CODE: safe(bankDetails.ifscCode),
        SHARE_PERCENTAGE: '100', // Assuming 100% for sole claimant
        ADDRESS: safe(claimant.address),
        MOBILE_NUMBER: safe(claimant.mobile),
        EMAIL_ID: safe(claimant.email),
    };
}

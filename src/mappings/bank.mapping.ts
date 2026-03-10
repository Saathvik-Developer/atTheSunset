import { FormData } from '@/context/FormContext';
import { safe, getClaimantInfo, formatVeteranNameWithoutRank, formatServiceNumber, formatDateDDMMYYYY } from './helpers';

export function mapBankIntimation(data: FormData) {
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
        BANK_NAME: safe(data.bankDetails.bankName),
        BRANCH_NAME: safe(data.bankDetails.branch),
        ACCOUNT_NO: safe(data.bankDetails.accountNumber),
        IFSC_CODE: safe(data.bankDetails.ifscCode),
        PENSION_ADDRESS: `${safe(data.bankDetails.bankName)}, ${safe(data.bankDetails.branch)}`,
        DISBURSING_AUTHORITY: 'PCDA(AF) (SPARSH)',
        DATE: formatDateDDMMYYYY(new Date().toISOString()),
        RANK: safe(data.veteranDetails.rank),
        VETERAN_RELATION: claimant.relationshipToVeteran,
        CLAIMANT_TITLE: claimant.claimantTitle,
    };
}

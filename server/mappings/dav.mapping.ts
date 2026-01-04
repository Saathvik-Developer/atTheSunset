import { FormData } from '../types';
import { getClaimantInfo, safe, formatVeteranNameWithRank, formatVeteranNameWithoutRank, formatServiceNumber, formatDateDDMMYYYY } from './helpers';
// per
export function mapDAVIntimation(formData: FormData) {
    const { veteranDetails, bankDetails } = formData;
    const claimant = getClaimantInfo(formData);

    return {
        /* =========================
           FROM BLOCK
           ========================= */
        SPOUSE_NAME: safe(claimant.name),
        ADDRESS_LINE_1: safe(claimant.address).toUpperCase(),
        ADDRESS_LINE_2: '', // optional second line
        MOBILE_NUMBER: safe(claimant.contactNumber),
        VETERAN_RELATION: claimant.relationshipToVeteran,
        CLAIMANT_TITLE: claimant.claimantTitle,

        /* =========================
           SERVICE PARTICULARS
           ========================= */
SERVICE_NO: formatServiceNumber(veteranDetails),
        RANK: veteranDetails.rank || '',
        VETERAN_NAME: formatVeteranNameWithoutRank(veteranDetails),

        DATE_OF_DISCHARGE: formatDateDDMMYYYY(veteranDetails.dateOfCommission),

        PPO_NO: veteranDetails.ppdNumber || '',

        BANK_NAME: bankDetails.bankName || '',
        ACCOUNT_NO: bankDetails.accountNumber || '',
        IFSC_CODE: bankDetails.ifscCode || '',

        AFWWA_CARD_NO: veteranDetails.afwwaCardNumber || '',

        /* =========================
           DATES
           ========================= */
        DATE_OF_DEATH: formatDateDDMMYYYY(veteranDetails.dateOfDeath),
    };
}

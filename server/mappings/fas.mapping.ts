import { FormData } from '../types';
import {safe, getClaimantInfo, formatVeteranNameWithRank, formatVeteranNameWithoutRank, formatServiceNumber, formatDateDDMMYYYY } from "./helpers";

export function mapFamilyPensionIntimation(formData: FormData) {
    const { veteranDetails, bankDetails, spouseDetails } = formData;
    const claimant = getClaimantInfo(formData);

    const VETERAN_NAME = formatVeteranNameWithoutRank(veteranDetails);

    return {
        /* =========================
           VETERAN DETAILS
           ========================= */
        SERVICE_NO: formatServiceNumber(veteranDetails),
        RANK: veteranDetails.rank || '',
        VETERAN_NAME,
        ADDRESS: safe(claimant.address).toUpperCase(),
        MOBILE_NUMBER: safe(claimant.contactNumber),
DATE_OF_DISCHARGE: formatDateDDMMYYYY(veteranDetails.dateOfRetirement),
        PPO_NO: veteranDetails.ppdNumber || '',
        AFWWA_CARD_NO: veteranDetails.afwwaCardNumber || '',

        /* =========================
           DEATH DETAILS
           ========================= */
        DATE_OF_DEATH: formatDateDDMMYYYY(veteranDetails.dateOfDeath),

        /* =========================
           BANK DETAILS
           ========================= */
        BANK_NAME: bankDetails.bankName || '',
        ACCOUNT_NO: bankDetails.accountNumber || '',
        IFSC_CODE: bankDetails.ifscCode || '',

        /* =========================
           CLAIMANT DETAILS
           ========================= */
        SPOUSE_NAME: safe(claimant.name).toUpperCase(),
        VETERAN_RELATION: claimant.relationshipToVeteran,
        CLAIMANT_TITLE: claimant.claimantTitle,

        /* =========================
           AFGIS INVESTMENT DETAILS
           ========================= */
        AFGIS_INVESTMENT_STATUS: spouseDetails.hasInvestedAFGIS === 'YES' ? 'Invested' : 'Not Invested',
        AFGIS_CONTINUATION_TEXT: spouseDetails.hasInvestedAFGIS === 'YES' ? 
            (spouseDetails.investmentAFGIS === 'YES' ? 'Wishes to continue investment' : 'Does not wish to continue investment') : '',
    };
}

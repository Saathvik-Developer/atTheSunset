import { FormData } from '@/context/FormContext';
import { getClaimantInfo, safe, formatVeteranNameWithoutRank, formatServiceNumber, formatDateDDMMYYYY } from './helpers';

export function mapDAVIntimation(formData: FormData) {
    const { veteranDetails, bankDetails } = formData;
    const claimant = getClaimantInfo(formData);

    return {
        SPOUSE_NAME: safe(claimant.name),
        ADDRESS_LINE_1: safe(claimant.address).toUpperCase(),
        ADDRESS_LINE_2: '',
        MOBILE_NUMBER: safe(claimant.contactNumber),
        VETERAN_RELATION: claimant.relationshipToVeteran,
        CLAIMANT_TITLE: claimant.claimantTitle,
        DATE: formatDateDDMMYYYY(new Date().toISOString()),

        SERVICE_NO: formatServiceNumber(veteranDetails),
        RANK: veteranDetails.rank || '',
        VETERAN_NAME: formatVeteranNameWithoutRank(veteranDetails),

        DATE_OF_DISCHARGE: formatDateDDMMYYYY(veteranDetails.dateOfRetirement),
        PPO_NO: veteranDetails.ppdNumber || '',

        BANK_NAME: bankDetails.bankName || '',
        ACCOUNT_NO: bankDetails.accountNumber || '',
        IFSC_CODE: bankDetails.ifscCode || '',

        AFWWA_CARD_NO: veteranDetails.afwwaCardNumber || '',
        DATE_OF_DEATH: formatDateDDMMYYYY(veteranDetails.dateOfDeath),
    };
}

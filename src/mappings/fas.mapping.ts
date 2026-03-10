import { FormData } from '@/context/FormContext';
import { formatDateDDMMYYYY, safe, getClaimantInfo, formatServiceNumber, formatVeteranNameWithoutRank } from './helpers';

export function mapFamilyPensionIntimation(data: FormData) {
    const claimant = getClaimantInfo(data);

    return {
        DATE: formatDateDDMMYYYY(new Date().toISOString()),
        SPOUSE_NAME: safe(claimant.name),
        ADDRESS: safe(claimant.address).toUpperCase(),
        MOBILE_NUMBER: safe(claimant.contactNumber),

        SERVICE_NO: formatServiceNumber(data.veteranDetails),
        RANK: data.veteranDetails.rank || '',
        VETERAN_NAME: formatVeteranNameWithoutRank(data.veteranDetails),
        DATE_OF_DEATH: formatDateDDMMYYYY(data.veteranDetails.dateOfDeath),
        DATE_OF_DISCHARGE: formatDateDDMMYYYY(data.veteranDetails.dateOfRetirement),

        PPO_NO: data.veteranDetails.ppdNumber || '',
        BANK_NAME: data.bankDetails.bankName,
        ACCOUNT_NO: data.bankDetails.accountNumber,
        IFSC_CODE: data.bankDetails.ifscCode,
        AFWWA_CARD_NO: data.veteranDetails.afwwaCardNumber || '',
        VETERAN_RELATION: claimant.relationshipToVeteran,
        CLAIMANT_TITLE: claimant.claimantTitle,
        AFGIS_INVESTMENT_STATUS: data.spouseDetails.hasInvestedAFGIS === 'YES' ? 'INVESTED' : 'NOT INVESTED',
        AFGIS_CONTINUATION_TEXT: data.spouseDetails.hasInvestedAFGIS === 'YES'
            ? 'I wish to continue the AFGIS investment.'
            : 'I do not wish to invest in AFGIS.',
    };
}

import { FormData } from '@/context/FormContext';
import { formatDateDDMMYYYY, safe, getClaimantInfo, formatServiceNumber, formatVeteranNameWithoutRank } from './helpers';

export function mapAWWAIntimation(data: FormData) {
    const claimant = getClaimantInfo(data);

    return {
        SPOUSE_NAME: safe(claimant.name),
        ADDRESS: safe(claimant.address).toUpperCase(),
        MOBILE_NUMBER: safe(claimant.contactNumber),

        SERVICE_NO: formatServiceNumber(data.veteranDetails),
        RANK: data.veteranDetails.rank || '',
        VETERAN_NAME: formatVeteranNameWithoutRank(data.veteranDetails),
        DATE_OF_DEATH: formatDateDDMMYYYY(data.veteranDetails.dateOfDeath),
        DATE_OF_DISCHARGE: formatDateDDMMYYYY(data.veteranDetails.dateOfRetirement),
        PPO_NO: data.veteranDetails.ppdNumber || '',
        VETERAN_RELATION: claimant.relationshipToVeteran,
        CLAIMANT_TITLE: claimant.claimantTitle,
        DATE: formatDateDDMMYYYY(new Date().toISOString()),
    };
}

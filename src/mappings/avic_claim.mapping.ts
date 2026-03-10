import { FormData } from '@/context/FormContext';
import { formatDateDDMMYYYY, safe, getClaimantInfo, formatServiceNumber, formatVeteranNameWithoutRank } from './helpers';

export function mapAVICClaim(data: FormData) {
    const claimant = getClaimantInfo(data);

    return {
        DATE: formatDateDDMMYYYY(new Date().toISOString()),
        SPOUSE_NAME: safe(claimant.name),
        ADDRESS: safe(claimant.address).toUpperCase(),
        MOBILE_NUMBER: safe(claimant.contactNumber),

        SERVICE_NO: formatServiceNumber(data.veteranDetails),
        VETERAN_NAME: formatVeteranNameWithoutRank(data.veteranDetails),
        DATE_OF_DEATH: formatDateDDMMYYYY(data.veteranDetails.dateOfDeath),
        VETERAN_RELATION: claimant.relationshipToVeteran,
        CLAIMANT_TITLE: claimant.claimantTitle,
    };
}

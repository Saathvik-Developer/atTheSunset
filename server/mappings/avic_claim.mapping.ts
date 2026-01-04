import { FormData } from '../types';
import { safe, getClaimantInfo, formatVeteranNameWithoutRank, formatServiceNumber, formatDateDDMMYYYY } from './helpers';

export function mapAVICClaim(data: FormData) {
    const claimant = getClaimantInfo(data);
    
    return {
        SERVICE_NO: formatServiceNumber(data.veteranDetails),
        VETERAN_NAME: formatVeteranNameWithoutRank(data.veteranDetails),
        DATE_OF_DEATH: formatDateDDMMYYYY(data.veteranDetails.dateOfDeath),
        SPOUSE_NAME: safe(claimant.name),
        MOBILE_NUMBER: safe(claimant.contactNumber),
        ADDRESS: safe(claimant.address).toUpperCase(),
        VETERAN_RELATION: claimant.relationshipToVeteran,
    };
}
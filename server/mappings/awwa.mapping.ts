import { FormData } from '../types';
import { safe, getClaimantInfo, formatVeteranNameWithRank, formatVeteranNameWithoutRank, formatServiceNumber, formatDateDDMMYYYY } from './helpers';

export function mapAWWAIntimation(data: FormData) {
    const claimant = getClaimantInfo(data);
    
    return {
        SERVICE_NO: formatServiceNumber(data.veteranDetails),
        VETERAN_NAME: formatVeteranNameWithoutRank(data.veteranDetails),
        DATE_OF_DEATH: formatDateDDMMYYYY(data.veteranDetails.dateOfDeath),
        MOBILE_NUMBER: safe(claimant.contactNumber),
        RANK: safe(data.veteranDetails.rank),
        AFWWA_CARD_NO: safe(data.veteranDetails.afwwaCardNumber),
        SPOUSE_NAME: safe(claimant.name),
        PPO_NO: safe(data.veteranDetails.ppdNumber),
        DATE_OF_DISCHARGE: formatDateDDMMYYYY(data.veteranDetails.dateOfRetirement),
        ADDRESS: safe(claimant.address).toUpperCase(),
        VETERAN_RELATION: claimant.relationshipToVeteran,
        CLAIMANT_TITLE: claimant.claimantTitle,
    };
}

import { FormData } from '../types';
import { safe, getClaimantInfo, formatVeteranNameWithRank, formatVeteranNameWithoutRank, formatServiceNumber, formatDateDDMMYYYY } from './helpers';

export function mapAFAIntimation(data: FormData) {
    const claimant = getClaimantInfo(data);
    
    return {
        SERVICE_NO: formatServiceNumber(data.veteranDetails),
        VETERAN_NAME: formatVeteranNameWithoutRank(data.veteranDetails),
        DATE_OF_DEATH: formatDateDDMMYYYY(data.veteranDetails.dateOfDeath),
        RANK: safe(data.veteranDetails.rank),
        ADDRESS:safe(claimant.address).toUpperCase(),
        MOBILE_NUMBER: safe(claimant.contactNumber),
        SPOUSE_NAME: safe(claimant.name),
        CONTACT_NO: safe(claimant.contactNumber),
        DATE_OF_DISCHARGE: formatDateDDMMYYYY(data.veteranDetails.dateOfRetirement),
        PPO_NO: safe(data.veteranDetails.ppdNumber),
        AFWWA_CARD_NO: safe(data.veteranDetails.afwwaCardNumber),
        VETERAN_RELATION: claimant.relationshipToVeteran,
        CLAIMANT_TITLE: claimant.claimantTitle,
    };
}

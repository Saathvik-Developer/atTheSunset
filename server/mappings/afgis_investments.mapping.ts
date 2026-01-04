import { FormData } from '../types';
import { safe, getClaimantInfo, formatVeteranNameWithoutRank, formatServiceNumber, formatDateDDMMYYYY } from './helpers';

export function mapAFGISInvestments(data: FormData) {
    const claimant = getClaimantInfo(data);
    
    return {
        SERVICE_NO: formatServiceNumber(data.veteranDetails),
        VETERAN_NAME: formatVeteranNameWithoutRank(data.veteranDetails),
        DATE_OF_DEATH: formatDateDDMMYYYY(data.veteranDetails.dateOfDeath),
        SPOUSE_NAME: safe(claimant.name),
        MOBILE_NUMBER: safe(claimant.contactNumber),
        ADDRESS: safe(claimant.address).toUpperCase(),
        VETERAN_RELATION: claimant.relationshipToVeteran,
        
        // AFGIS specific fields
        AFGIS_INVESTMENT_AMOUNT: data.spouseDetails.hasInvestedAFGIS === 'YES' ? data.spouseDetails.afgisInvestmentAmount || '——————' : '——————',
        INVESTMENT_CONTINUATION: data.spouseDetails.investmentAFGIS === 'YES' ? 'interested' : 'not interested',
        INVESTMENT_REQUEST: data.spouseDetails.investmentAFGIS === 'YES' 
            ? '- Issue fresh Fixed Deposit Receipts in my name'
            : '- Arrange to transfer the amount due to my bank account',
    };
}
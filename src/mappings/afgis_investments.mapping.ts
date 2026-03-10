import { FormData } from '@/context/FormContext';
import { formatDateDDMMYYYY, safe, getClaimantInfo, formatServiceNumber, formatVeteranNameWithoutRank } from './helpers';

export function mapAFGISInvestments(data: FormData) {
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
        AFGIS_INVESTMENT_AMOUNT: data.spouseDetails.afgisInvestmentAmount || 'Not specified',
        INVESTMENT_CONTINUATION: data.spouseDetails.investmentAFGIS === 'YES' ? 'INTERESTED' : 'NOT INTERESTED',
        INVESTMENT_REQUEST: data.spouseDetails.investmentAFGIS === 'YES'
            ? 'Kindly continue the investment in my name and issue fresh certificates.'
            : 'Kindly encash the maturity amount and credit to my bank account.',
    };
}

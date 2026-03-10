import { FormData } from '@/context/FormContext';
import { formatDateDDMMYYYY, safe, formatVeteranNameWithoutRank, formatServiceNumber } from './helpers';

export function mapAFGISAffidavit(data: FormData) {
    // Find the first dependant willing to forfeit GIS
    const forfeitDep = data.dependants.find(d => d.willingToForfeitGIS === 'YES');

    // Calculate age from DOB
    const calcAge = (dob?: string): string => {
        if (!dob) return '';
        const birth = new Date(dob);
        if (isNaN(birth.getTime())) return '';
        const today = new Date();
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return String(age);
    };

    return {
        DEPENDANT_NAME: safe(forfeitDep?.fullName),
        VETERAN_NAME: formatVeteranNameWithoutRank(data.veteranDetails),
        SERVICE_NO: formatServiceNumber(data.veteranDetails),
        DATE_OF_DEATH: formatDateDDMMYYYY(data.veteranDetails.dateOfDeath),
        RELATIONSHIP: safe(forfeitDep?.relationship),
        DEPENDANT_ADDRESS: safe(forfeitDep?.residentialAddress || forfeitDep?.address),
        DEPENDANT_AGE: calcAge(forfeitDep?.dateOfBirth),
        PLACE_OF_DEATH: safe(data.veteranDetails.placeOfDeath),
        FORFEIT_DECLARATION: `That I, ${safe(forfeitDep?.fullName)}, hereby voluntarily forfeit my share of the AFGIS Death Benefit in favour of ${safe(data.spouseDetails.fullName)} (${data.spouseDetails.relationship || 'spouse'}) of the deceased.`,
        PLACE_OF_VERIFICATION: safe(forfeitDep?.placeofVerification),
        VERIFICATION_DATE: formatDateDDMMYYYY(new Date().toISOString()),
        SPOUSE_NAME: safe(data.spouseDetails.fullName),
        ADDRESS: safe(data.spouseDetails.residentialAddress),
        DATE: formatDateDDMMYYYY(new Date().toISOString()),
    };
}

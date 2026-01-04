import { FormData } from '../types';
import { deriveAge } from '../utils/derive';
import { safe, getClaimantInfo, formatVeteranNameWithRank, formatServiceNumber, formatDateDDMMYYYY } from './helpers';

export function mapAFGISAffidavit(formData: FormData) {
    const { veteranDetails, spouseDetails, dependants = [] } = formData;
    const claimant = getClaimantInfo(formData);

    const claimantType = veteranDetails.claimantType;
    const isChildClaimant = claimantType === 'SON' || claimantType === 'DAUGHTER';

    const dependant = isChildClaimant
        ? (dependants.find((d) => (d.relationship || '').toUpperCase() === claimantType) || {
            fullName: '',
            relationship: '',
            residentialAddress: '',
            address: '',
            dateOfBirth: '',
            placeofVerification: '',
            willingToForfeitGIS: '',
            isGISJointlyShared: ''
          })
        : (dependants[0] || {
            fullName: '',
            relationship: '',
            residentialAddress: '',
            address: '',
            dateOfBirth: '',
            placeofVerification: '',
            willingToForfeitGIS: '',
            isGISJointlyShared: ''
          });

    return {
        /* ===== DEPENDANT ===== */
        DEPENDANT_NAME: safe(dependant.fullName).toUpperCase(),
        RELATIONSHIP: safe(dependant.relationship).toUpperCase(), // SON / DAUGHTER
        DEPENDANT_ADDRESS: safe(dependant.residentialAddress || dependant.address || claimant.address || spouseDetails.residentialAddress),
        DEPENDANT_AGE: deriveAge(dependant.dateOfBirth),
        PLACE_OF_VERIFICATION: safe(dependant.placeofVerification),
        /* ===== VETERAN ===== */
        VETERAN_NAME: formatVeteranNameWithRank(veteranDetails),
        SERVICE_NO: formatServiceNumber(veteranDetails),
        DATE_OF_DEATH: formatDateDDMMYYYY(veteranDetails.dateOfDeath),
        PLACE_OF_DEATH: safe(veteranDetails.placeOfDeath || ''),

        /* ===== SPOUSE ===== */
        SPOUSE_NAME: safe(spouseDetails.fullName || claimant.name).toUpperCase(),
        SPOUSE_RELATIONSHIP: 'WIFE',
        /* ===== AFGIS ===== */
        FORFEIT_PERCENTAGE:
            dependant.willingToForfeitGIS === 'YES' ? '50%' : '0%',
        FORFEIT_DECLARATION: dependant.willingToForfeitGIS === 'YES' ? 
            `That I hereby declare my willingness to forfeit my share of AVIC claim (i.e. 50%) in favour of my mother ${safe(spouseDetails.fullName).toUpperCase()}, W/O Late ${formatVeteranNameWithRank(veteranDetails)} (WIFE).` :
            `That I hereby declare that I am not willing to forfeit my share of AVIC claim and wish to continue with the current arrangement.`,

        /* ===== VERIFICATION ===== */
        VERIFICATION_DATE: formatDateDDMMYYYY(new Date().toISOString()),
    };
}

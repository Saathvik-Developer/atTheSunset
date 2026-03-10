import { VeteranDetails, FormData } from '@/context/FormContext';

export const safe = (v?: string) => v || '';

export const yesNoText = (v?: string) =>
    v === 'YES' ? 'YES' : 'NO';

export const formatName = (v: VeteranDetails) =>
    `${v.surname} ${v.firstName} ${v.middleName || ''}`.trim();

export const formatVeteranNameWithRank = (v: VeteranDetails) => {
    const name = `${v.firstName} ${v.middleName || ''} ${v.surname}`.trim();
    return v.rank ? `${v.rank} ${name}` : name;
};

export const formatVeteranNameWithoutRank = (v: VeteranDetails) => {
    return `${v.firstName} ${v.middleName || ''} ${v.surname}`.trim();
};

export const formatServiceNumber = (v: VeteranDetails) => {
    const serviceNo = v.serviceNumber || '';
    const checkSuffix = v.checkSuffix || '';
    return checkSuffix ? `${serviceNo} (${checkSuffix})` : serviceNo;
};

export const formatDateDDMMYYYY = (dateString?: string): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
};

export interface ClaimantInfo {
    name: string;
    contactNumber: string;
    address: string;
    relationshipToVeteran: string;
    claimantTitle: string;
}

export function getClaimantInfo(data: FormData): ClaimantInfo {
    const { claimantType } = data.veteranDetails;

    if (claimantType === 'SPOUSE' || !claimantType) {
        return {
            name: data.spouseDetails.fullName,
            contactNumber: data.spouseDetails.contactNumber,
            address: data.spouseDetails.residentialAddress,
            relationshipToVeteran: 'husband', // Default for military context as per image
            claimantTitle: 'widow'
        };
    }

    const claimantDep = data.dependants.find(
        (d) => (d.relationship || '').toUpperCase() === claimantType
    );

    return {
        name: claimantDep?.fullName || '',
        contactNumber: claimantDep?.contactNumber || '',
        address: claimantDep?.residentialAddress || claimantDep?.address || '',
        relationshipToVeteran: 'father',
        claimantTitle: claimantType === 'SON' ? 'son' : 'daughter'
    };
}

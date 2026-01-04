import { VeteranDetails } from '../types';

export function deriveVeteranName(v: VeteranDetails) {
    return [
        v.firstName,
        v.middleName,
        v.surname
    ].filter(Boolean).join(' ').toUpperCase();
}
export function deriveAge(dob: string): string {
    if (!dob) return '';
    const diff = Date.now() - new Date(dob).getTime();
    return Math.floor(diff / (1000 * 60 * 60 * 24 * 365)).toString();
}

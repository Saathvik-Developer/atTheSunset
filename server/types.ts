export type TemplateData = Record<string, string | number | undefined>;

export interface VeteranDetails {
  serviceNumber: string;
  rank: string;
  checkSuffix: string;
  claimantType: 'SPOUSE' | 'SON' | 'DAUGHTER' | '';
  surname: string;
  firstName: string;
  middleName: string;
  dateOfBirth: string;
  dateOfCommission: string;
  dateOfDeath: string;
  placeOfDeath?: string;
  ppdNumber: string;
  dateOfRetirement: string;
  afwwaCardNumber: string;
}

export interface SpouseDetails {
  fullName: string;
  relationship: string;
  dateOfBirth: string;
  contactNumber: string;
  residentialAddress: string;
  investmentAFGIS: "YES" | "NO";
  hasInvestedAFGIS: "YES" | "NO";
  afgisInvestmentAmount?: string;
}

export interface BankDetails {
  bankName: string;
  branch: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  accountType: 'SAVINGS' | 'CURRENT' | '';
}

export interface Dependant {
  id: string;
  fullName: string;
  relationship: string;
  dateOfBirth: string;
  contactNumber?: string;
  residentialAddress?: string;
  address?: string;
  dependantType: 'CHILD' | 'PARENT' | 'OTHER' | '';
  isGISJointlyShared: 'YES' | 'NO' | '',
  willingToForfeitGIS: 'YES' | 'NO' | '',
  placeofVerification: string;
  bankName: string;
  branch: string;
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
}

export interface DocumentInfo {
  id: string;
  name: string;
  type: string;
  status: 'PENDING' | 'UPLOADED' | 'ERROR';
  uploadedAt: string;
  storageName?: string;
  url?: string;
}

export interface FormData {
  veteranDetails: VeteranDetails;
  spouseDetails: SpouseDetails;
  bankDetails: BankDetails;
  dependants: Dependant[];
  documents: DocumentInfo[];
  status: 'DRAFT' | 'SUBMITTED' | 'LOCKED';
}

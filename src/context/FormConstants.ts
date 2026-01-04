import { VeteranDetails, SpouseDetails, BankDetails, FormData } from './FormContext';

export const STORAGE_KEY_DATA = 'honour_book_form_data';
export const STORAGE_KEY_STEP = 'honour_book_current_step';

export const initialVeteranDetails: VeteranDetails = {
  serviceNumber: '',
  rank: '',
  checkSuffix: '',
  claimantType: '',
  surname: '',
  firstName: '',
  middleName: '',
  dateOfBirth: '',
  dateOfCommission: '',
  dateOfDeath: '',
  ppdNumber: '',
  dateOfRetirement: '',
  afwwaCardNumber: '',
};

export const initialSpouseDetails: SpouseDetails = {
  fullName: '',
  relationship: '',
  dateOfBirth: '',
  contactNumber: '',
  residentialAddress: '',
  investmentAFGIS: 'NO',
  hasInvestedAFGIS: 'NO',
};

export const initialBankDetails: BankDetails = {
  bankName: '',
  branch: '',
  accountHolderName: '',
  accountNumber: '',
  ifscCode: '',
  accountType: '',
};

export const initialFormData: FormData = {
  veteranDetails: initialVeteranDetails,
  spouseDetails: initialSpouseDetails,
  bankDetails: initialBankDetails,
  dependants: [],
  documents: [],
  status: 'DRAFT',
};
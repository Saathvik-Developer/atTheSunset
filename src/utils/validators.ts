import { VeteranDetails, SpouseDetails, BankDetails, Dependant } from '@/context/FormContext';

export interface ValidationError {
  field: string;
  message: string;
}

export function validateClaimantType(data: { claimantType: string }): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!data.claimantType) {
    errors.push({ field: 'claimantType', message: 'Claimant Type is mandatory' });
  }

  return errors;
}

export function validateVeteranDetails(data: VeteranDetails): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!data.serviceNumber.trim()) {
    errors.push({ field: 'serviceNumber', message: 'Service Number is mandatory' });
  }

  if (!data.rank.trim()) {
    errors.push({ field: 'rank', message: 'Rank is mandatory' });
  }

  if (!data.checkSuffix.trim()) {
    errors.push({ field: 'checkSuffix', message: 'Check Suffix is mandatory' });
  }

  if (!data.surname.trim()) {
    errors.push({ field: 'surname', message: 'Surname is mandatory' });
  }

  if (!data.firstName.trim()) {
    errors.push({ field: 'firstName', message: 'First Name is mandatory' });
  }

  if (!data.dateOfBirth) {
    errors.push({ field: 'dateOfBirth', message: 'Date of Birth is mandatory' });
  }

  if (!data.dateOfCommission) {
    errors.push({ field: 'dateOfCommission', message: 'Date of Commission is mandatory' });
  }

  if (!data.dateOfRetirement) {
    errors.push({ field: 'dateOfRetirement', message: 'Date of Retirement is mandatory' });
  }

  if (!data.dateOfDeath) {
    errors.push({ field: 'dateOfDeath', message: 'Date of Death is mandatory' });
  }

  if (!data.ppdNumber.trim()) {
    errors.push({ field: 'ppdNumber', message: 'PPD Number is mandatory' });
  }

  if (!data.afwwaCardNumber.trim()) {
    errors.push({ field: 'afwwaCardNumber', message: 'AFWWA Card Number is mandatory' });
  }

  // Date validations
  if (data.dateOfBirth && data.dateOfCommission) {
    const dob = new Date(data.dateOfBirth);
    const doc = new Date(data.dateOfCommission);
    if (dob >= doc) {
      errors.push({ field: 'dateOfCommission', message: 'Date of Commission must be after Date of Birth' });
    }
  }

  if (data.dateOfCommission && data.dateOfDeath) {
    const doc = new Date(data.dateOfCommission);
    const dod = new Date(data.dateOfDeath);
    if (doc >= dod) {
      errors.push({ field: 'dateOfDeath', message: 'Date of Death must be after Date of Commission' });
    }
  }

  return errors;
}

export function validateSpouseDetails(data: SpouseDetails): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!data.fullName.trim()) {
    errors.push({ field: 'fullName', message: 'Full Name is mandatory' });
  }

  if (!data.dateOfBirth) {
    errors.push({ field: 'dateOfBirth', message: 'Date of Birth is mandatory' });
  }

  if (!data.contactNumber.trim()) {
    errors.push({ field: 'contactNumber', message: 'Contact Number is mandatory' });
  } else if (!/^\d{10}$/.test(data.contactNumber.replace(/\s/g, ''))) {
    errors.push({ field: 'contactNumber', message: 'Contact Number must be 10 digits' });
  }

  if (!data.residentialAddress.trim()) {
    errors.push({ field: 'residentialAddress', message: 'Residential Address is mandatory' });
  }

  // Validate AFGIS investment amount if invested
  if (data.hasInvestedAFGIS === 'YES' && (!data.afgisInvestmentAmount || !data.afgisInvestmentAmount.trim())) {
    errors.push({ field: 'afgisInvestmentAmount', message: 'Investment Amount is mandatory when invested in AFGIS' });
  }

  return errors;
}

export function validateBankDetails(data: BankDetails): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!data.bankName.trim()) {
    errors.push({ field: 'bankName', message: 'Bank Name is mandatory' });
  }

  if (!data.branch.trim()) {
    errors.push({ field: 'branch', message: 'Branch is mandatory' });
  }



  if (!data.accountNumber.trim()) {
    errors.push({ field: 'accountNumber', message: 'Account Number is mandatory' });
  } else if (!/^\d+$/.test(data.accountNumber)) {
    errors.push({ field: 'accountNumber', message: 'Account Number must contain only digits' });
  }

  if (!data.ifscCode.trim()) {
    errors.push({ field: 'ifscCode', message: 'IFSC Code is mandatory' });
  } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(data.ifscCode.toUpperCase())) {
    errors.push({ field: 'ifscCode', message: 'IFSC Code format is invalid (e.g., SBIN0001234)' });
  }

  if (!data.accountType) {
    errors.push({ field: 'accountType', message: 'Account Type is mandatory' });
  }

  return errors;
}

export function validateDependant(data: Dependant): ValidationError[] {
  const errors: ValidationError[] = [];

  if (!data.fullName.trim()) {
    errors.push({ field: `${data.id}-fullName`, message: 'Full Name is mandatory' });
  }

  if (!data.relationship.trim()) {
    errors.push({ field: `${data.id}-relationship`, message: 'Relationship is mandatory' });
  }

  if (!data.dateOfBirth) {
    errors.push({ field: `${data.id}-dateOfBirth`, message: 'Date of Birth is mandatory' });
  }

  if (!data.dependantType) {
    errors.push({ field: `${data.id}-dependantType`, message: 'Dependant Type is mandatory' });
  }

  if (!data.placeofVerification.trim()) {
    errors.push({ field: `${data.id}-placeofVerification`, message: 'Place of verification is mandatory' });
  }

  if (!data.isGISJointlyShared) {
    errors.push({ field: `${data.id}-isGISJointlyShared`, message: 'GIS insurance selection is mandatory' });
  }

  if (data.isGISJointlyShared === 'YES' && !data.willingToForfeitGIS) {
    errors.push({ field: `${data.id}-willingToForfeitGIS`, message: 'Willing to forfeit selection is mandatory' });
  }

  // Bank details validation when GIS is jointly shared and not willing to forfeit
  if (data.isGISJointlyShared === 'YES' && data.willingToForfeitGIS === 'NO') {
    if (!data.accountHolderName.trim()) {
      errors.push({ field: `${data.id}-accountHolderName`, message: 'Account Holder Name is mandatory' });
    }

    if (!data.bankName.trim()) {
      errors.push({ field: `${data.id}-bankName`, message: 'Bank Name is mandatory' });
    }

    if (!data.branch.trim()) {
      errors.push({ field: `${data.id}-branch`, message: 'Branch is mandatory' });
    }

    if (!data.accountNumber.trim()) {
      errors.push({ field: `${data.id}-accountNumber`, message: 'Account Number is mandatory' });
    }

    if (!data.ifscCode.trim()) {
      errors.push({ field: `${data.id}-ifscCode`, message: 'IFSC Code is mandatory' });
    } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(data.ifscCode.toUpperCase())) {
      errors.push({ field: `${data.id}-ifscCode`, message: 'IFSC Code format is invalid (e.g., SBIN0001234)' });
    }
  }

  return errors;
}

export function validateDependants(dependants: Dependant[]): ValidationError[] {
  return dependants.flatMap(dep => validateDependant(dep));
}

export function formatDate(dateString: string): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

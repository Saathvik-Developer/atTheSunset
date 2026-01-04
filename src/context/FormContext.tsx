import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

import {
  STORAGE_KEY_DATA,
  STORAGE_KEY_STEP,
  initialFormData
} from './FormConstants';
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
    hasInvestedAFGIS: "YES" | "NO",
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
    isGISJointlyShared:'YES'|'NO'|'',
    willingToForfeitGIS: 'YES'|'NO'|'',
    placeofVerification:string;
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
}

export interface FormData {
  veteranDetails: VeteranDetails;
  spouseDetails: SpouseDetails;
  bankDetails: BankDetails;
  dependants: Dependant[];
  documents: DocumentInfo[];
  status: 'DRAFT' | 'SUBMITTED' | 'LOCKED';
}

interface FormContextType {
  formData: FormData;
  currentStep: number;
  setCurrentStep: (step: number) => void;
  updateVeteranDetails: (data: Partial<VeteranDetails>) => void;
  updateSpouseDetails: (data: Partial<SpouseDetails>) => void;
  updateBankDetails: (data: Partial<BankDetails>) => void;
  addDependant: () => void;
  updateDependant: (id: string, data: Partial<Dependant>) => void;
  removeDependant: (id: string) => void;
  updateDocuments: (docs: DocumentInfo[]) => void;
  submitForm: () => void;
  resetForm: () => void;
}



const FormContext = createContext<FormContextType | undefined>(undefined);

export function FormProvider({ children }: { children: ReactNode }) {
  const [formData, setFormData] = useState<FormData>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_DATA);
    if (!saved) return initialFormData;

    const parsed = JSON.parse(saved) as Partial<FormData>;
    return {
      ...initialFormData,
      ...parsed,
      veteranDetails: {
        ...initialFormData.veteranDetails,
        ...(parsed.veteranDetails ?? {}),
      },
      spouseDetails: {
        ...initialFormData.spouseDetails,
        ...(parsed.spouseDetails ?? {}),
      },
      bankDetails: {
        ...initialFormData.bankDetails,
        ...(parsed.bankDetails ?? {}),
      },
      dependants: parsed.dependants ?? [],
      documents: parsed.documents ?? [],
    };
  });
  
  const [currentStep, setCurrentStep] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY_STEP);
    return saved ? parseInt(saved, 10) : 1;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(formData));
  }, [formData]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_STEP, currentStep.toString());
  }, [currentStep]);

  const updateVeteranDetails = (data: Partial<VeteranDetails>) => {
    setFormData(prev => ({
      ...prev,
      veteranDetails: { ...prev.veteranDetails, ...data },
    }));
  };

  const updateSpouseDetails = (data: Partial<SpouseDetails>) => {
    setFormData(prev => ({
      ...prev,
      spouseDetails: { ...prev.spouseDetails, ...data },
    }));
  };

  const updateBankDetails = (data: Partial<BankDetails>) => {
    setFormData(prev => ({
      ...prev,
      bankDetails: { ...prev.bankDetails, ...data },
    }));
  };

  const addDependant = () => {
    const newDependant: Dependant = {
      id: crypto.randomUUID(),
      fullName: '',
      relationship: '',
      dateOfBirth: '',
      contactNumber: '',
      residentialAddress: '',
      dependantType: '',
        isGISJointlyShared:'',
        willingToForfeitGIS: '',
        bankName: '',
        placeofVerification:'',
        branch: '',
        accountHolderName: '',
        accountNumber: '',
        ifscCode: '',
    };
    setFormData(prev => ({
      ...prev,
      dependants: [...prev.dependants, newDependant],
    }));
  };

  const updateDependant = (id: string, data: Partial<Dependant>) => {
    setFormData(prev => ({
      ...prev,
      dependants: prev.dependants.map(dep =>
        dep.id === id ? { ...dep, ...data } : dep
      ),
    }));
  };

  const removeDependant = (id: string) => {
    setFormData(prev => ({
      ...prev,
      dependants: prev.dependants.filter(dep => dep.id !== id),
    }));
  };

  const updateDocuments = (docs: DocumentInfo[]) => {
    setFormData(prev => ({
      ...prev,
      documents: docs,
    }));
  };

  const submitForm = () => {
    setFormData(prev => ({
      ...prev,
      status: 'LOCKED',
    }));
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setCurrentStep(1);
    localStorage.removeItem(STORAGE_KEY_DATA);
    localStorage.removeItem(STORAGE_KEY_STEP);
  };

  return (
    <FormContext.Provider
      value={{
        formData,
        currentStep,
        setCurrentStep,
        updateVeteranDetails,
        updateSpouseDetails,
        updateBankDetails,
        addDependant,
        updateDependant,
        removeDependant,
        updateDocuments,
        submitForm,
        resetForm,
      }}
    >
      {children}
    </FormContext.Provider>
  );
}

export function useFormContext() {
  const context = useContext(FormContext);
  if (context === undefined) {
    throw new Error('useFormContext must be used within a FormProvider');
  }
  return context;
}

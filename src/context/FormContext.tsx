import { createContext, useContext, useState, ReactNode, useEffect, useCallback, useMemo } from 'react';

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
  causeOfDeath?: string;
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
    try {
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
        dependants: Array.isArray(parsed.dependants) ? parsed.dependants : [],
        documents: Array.isArray(parsed.documents) ? parsed.documents : [],
      };
    } catch (error) {
      console.error('Failed to parse form data from localStorage:', error);
      localStorage.removeItem(STORAGE_KEY_DATA);
      return initialFormData;
    }
  });

  const [currentStep, setCurrentStep] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_STEP);
      const parsed = saved ? parseInt(saved, 10) : 1;
      return isNaN(parsed) || parsed < 1 ? 1 : parsed;
    } catch {
      return 1;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(formData));
    } catch (error) {
      console.error('Failed to save form data to localStorage:', error);
    }
  }, [formData]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_STEP, currentStep.toString());
    } catch (error) {
      console.error('Failed to save step to localStorage:', error);
    }
  }, [currentStep]);

  const updateVeteranDetails = useCallback((data: Partial<VeteranDetails>) => {
    setFormData(prev => ({
      ...prev,
      veteranDetails: { ...prev.veteranDetails, ...data },
    }));
  }, []);

  const updateSpouseDetails = useCallback((data: Partial<SpouseDetails>) => {
    setFormData(prev => ({
      ...prev,
      spouseDetails: { ...prev.spouseDetails, ...data },
    }));
  }, []);

  const updateBankDetails = useCallback((data: Partial<BankDetails>) => {
    setFormData(prev => ({
      ...prev,
      bankDetails: { ...prev.bankDetails, ...data },
    }));
  }, []);

  const addDependant = useCallback(() => {
    const newDependant: Dependant = {
      id: crypto.randomUUID(),
      fullName: '',
      relationship: '',
      dateOfBirth: '',
      contactNumber: '',
      residentialAddress: '',
      dependantType: '',
      isGISJointlyShared: '',
      willingToForfeitGIS: '',
      bankName: '',
      placeofVerification: '',
      branch: '',
      accountHolderName: '',
      accountNumber: '',
      ifscCode: '',
    };
    setFormData(prev => ({
      ...prev,
      dependants: [...prev.dependants, newDependant],
    }));
  }, []);

  const updateDependant = useCallback((id: string, data: Partial<Dependant>) => {
    setFormData(prev => ({
      ...prev,
      dependants: prev.dependants.map(dep =>
        dep.id === id ? { ...dep, ...data } : dep
      ),
    }));
  }, []);

  const removeDependant = useCallback((id: string) => {
    setFormData(prev => ({
      ...prev,
      dependants: prev.dependants.filter(dep => dep.id !== id),
    }));
  }, []);

  const updateDocuments = useCallback((docs: DocumentInfo[]) => {
    setFormData(prev => ({
      ...prev,
      documents: docs,
    }));
  }, []);

  const submitForm = useCallback(() => {
    setFormData(prev => ({
      ...prev,
      status: 'LOCKED',
    }));
  }, []);

  const resetForm = useCallback(() => {
    setFormData(initialFormData);
    setCurrentStep(1);
    localStorage.removeItem(STORAGE_KEY_DATA);
    localStorage.removeItem(STORAGE_KEY_STEP);
  }, []);

  const contextValue = useMemo(() => ({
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
  }), [
    formData,
    currentStep,
    updateVeteranDetails,
    updateSpouseDetails,
    updateBankDetails,
    addDependant,
    updateDependant,
    removeDependant,
    updateDocuments,
    submitForm,
    resetForm
  ]);

  return (
    <FormContext.Provider value={contextValue}>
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

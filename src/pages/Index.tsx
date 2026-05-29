import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { FormProvider, useFormContext } from '@/context/FormContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { StepIndicator } from '@/components/StepIndicator';
import { ClaimantType } from '@/steps/ClaimantType';
import { VeteranDetails } from '@/steps/VeteranDetails';
import { SpouseDetails } from '@/steps/SpouseDetails';
import { BankDetails } from '@/steps/BankDetails';
import { DependantsDetails } from '@/steps/DependantsDetails';
import { DocumentsUpload } from '@/steps/DocumentsUpload';
import { ReviewSubmit } from '@/steps/ReviewSubmit';
import { toast } from '@/hooks/use-toast';
import { STORAGE_KEY_DATA } from '@/context/FormConstants';

function FormWizard() {
  const { currentStep, setCurrentStep, formData, submitForm } = useFormContext();
  const [isAnimating, setIsAnimating] = useState(false);
  const [stepValidity, setStepValidity] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY_DATA);
    if (saved) {
      const parsed = JSON.parse(saved);
      const hasData = parsed?.veteranDetails?.serviceNumber ||
                      parsed?.spouseDetails?.fullName ||
                      (parsed?.dependants?.length > 0);
      if (hasData) {
        toast({
          title: 'Draft Restored',
          description: 'Your previous progress has been restored automatically.',
        });
      }
    }
  }, []);

  const isSpouseClaimant = formData.veteranDetails.claimantType !== 'SON' && formData.veteranDetails.claimantType !== 'DAUGHTER';

  const steps = useMemo(() => isSpouseClaimant
    ? [
        { number: 1, title: 'Claimant Type Selection', shortTitle: 'Claimant Type' },
        { number: 2, title: 'Veteran Service Details', shortTitle: 'Veteran' },
        { number: 3, title: 'Spouse Personal Details', shortTitle: 'Spouse' },
        { number: 4, title: 'Claimant Bank Details', shortTitle: 'Bank' },
        { number: 5, title: 'Dependants Details', shortTitle: 'Dependants' },
        { number: 6, title: 'Required Documents', shortTitle: 'Documents' },
        { number: 7, title: 'Review & Submit', shortTitle: 'Review' },
      ]
    : [
        { number: 1, title: 'Claimant Type Selection', shortTitle: 'Claimant Type' },
        { number: 2, title: 'Veteran Service Details', shortTitle: 'Veteran' },
        { number: 3, title: 'Claimant Bank Details', shortTitle: 'Bank' },
        { number: 4, title: 'Dependants / Claimant Details', shortTitle: 'Claimant' },
        { number: 5, title: 'Required Documents', shortTitle: 'Documents' },
        { number: 6, title: 'Review & Submit', shortTitle: 'Review' },
      ], [isSpouseClaimant]);

  const handleValidationChange = useCallback((step: number) => (isValid: boolean) => {
    setStepValidity((prev) => ({ ...prev, [step]: isValid }));
  }, []);

  React.useEffect(() => {
    if (currentStep > steps.length) setCurrentStep(steps.length);
  }, [currentStep, setCurrentStep, steps.length]);

  const handlePrevious = () => {
    if (currentStep > 1 && !isAnimating) {
      setIsAnimating(true);
      setCurrentStep(currentStep - 1);
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  const handleNext = () => {
    if (isAnimating) return;
    
    if (currentStep < steps.length) {
      setIsAnimating(true);
      setCurrentStep(currentStep + 1);
      setTimeout(() => setIsAnimating(false), 300);
    } else {
      submitForm();
      toast({
        title: 'Record Submitted Successfully',
        description: 'The veteran record has been submitted and locked for processing.',
        className: 'animate-slide-up',
      });
    }
  };

  const handleSave = () => {
    toast({
      title: 'Draft Saved',
      description: 'Your progress has been saved as a draft.',
      className: 'animate-fade-in',
    });
  };

  const handleStepClick = (step: number) => {
    if (step <= currentStep && !isAnimating) {
      setIsAnimating(true);
      setCurrentStep(step);
      setTimeout(() => setIsAnimating(false), 300);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return <ClaimantType onValidationChange={handleValidationChange(1)} />;
      case 2:
        return <VeteranDetails onValidationChange={handleValidationChange(2)} />;
      case 3:
        return isSpouseClaimant ? (
          <SpouseDetails onValidationChange={handleValidationChange(3)} />
        ) : (
          <BankDetails onValidationChange={handleValidationChange(3)} />
        );
      case 4:
        return isSpouseClaimant ? (
          <BankDetails onValidationChange={handleValidationChange(4)} />
        ) : (
          <DependantsDetails onValidationChange={handleValidationChange(4)} />
        );
      case 5:
        return isSpouseClaimant ? (
          <DependantsDetails onValidationChange={handleValidationChange(5)} />
        ) : (
          <DocumentsUpload onValidationChange={handleValidationChange(5)} />
        );
      case 6:
        return isSpouseClaimant ? (
          <DocumentsUpload onValidationChange={handleValidationChange(6)} />
        ) : (
          <ReviewSubmit onValidationChange={handleValidationChange(6)} />
        );
      case 7:
        return <ReviewSubmit onValidationChange={handleValidationChange(7)} />;
      default:
        return null;
    }
  };

  return (
    <div className="h-screen flex flex-col">
      <Header />
      
      <div className="bg-muted/30 py-3 px-6 border-b border-border shadow-sm shrink-0">
        <StepIndicator
          steps={steps}
          currentStep={currentStep}
          onStepClick={handleStepClick}
        />
      </div>

      <main className="flex-1 overflow-y-auto px-4 py-6 gradient-mesh custom-scrollbar">
        <div className={`max-w-4xl mx-auto transition-all duration-300 ${isAnimating ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'}`}>
          {renderStep()}
        </div>
      </main>

      <Footer
        currentStep={currentStep}
        totalSteps={steps.length}
        onPrevious={handlePrevious}
        onNext={handleNext}
        onSave={handleSave}
        canProceed={stepValidity[currentStep] ?? false}
        isLastStep={currentStep === steps.length}
        status={formData.status}
        completedSteps={Object.values(stepValidity).filter(Boolean).length}
        missingFields={Object.values(stepValidity).filter(v => !v).length}
      />
    </div>
  );
}

const Index = () => {
  return (
    <FormProvider>
      <FormWizard />
    </FormProvider>
  );
};

export default Index;

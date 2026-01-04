import React, { useState, useCallback } from 'react';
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

function FormWizard() {
  const { currentStep, setCurrentStep, formData, submitForm } = useFormContext();
  const [stepValidity, setStepValidity] = useState<Record<number, boolean>>({});

  const isSpouseClaimant = formData.veteranDetails.claimantType !== 'SON' && formData.veteranDetails.claimantType !== 'DAUGHTER';

  const steps = isSpouseClaimant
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
      ];

  const handleValidationChange = useCallback((step: number) => (isValid: boolean) => {
    setStepValidity((prev) => ({ ...prev, [step]: isValid }));
  }, []);

  React.useEffect(() => {
    if (currentStep > steps.length) setCurrentStep(steps.length);
  }, [currentStep, setCurrentStep, steps.length]);

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    } else {
      // Submit
      submitForm();
      toast({
        title: 'Record Submitted Successfully',
        description: 'The veteran record has been submitted and locked for processing.',
      });
    }
  };

  const handleSave = () => {
    toast({
      title: 'Draft Saved',
      description: 'Your progress has been saved as a draft.',
    });
  };

  const handleStepClick = (step: number) => {
    if (step <= currentStep) {
      setCurrentStep(step);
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
    <div className="h-screen flex flex-col overflow-hidden">
      <Header />
      
      <div className="bg-muted/50 py-4 px-6 border-b border-border">
        <StepIndicator
          steps={steps}
          currentStep={currentStep}
          onStepClick={handleStepClick}
        />
      </div>

      <main className="flex-1 overflow-hidden px-6 py-6">
        <div className="h-full max-w-6xl mx-auto">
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

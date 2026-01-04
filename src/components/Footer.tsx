
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight, Save } from 'lucide-react';

interface FooterProps {
  currentStep: number;
  totalSteps: number;
  onPrevious: () => void;
  onNext: () => void;
  onSave: () => void;
  canProceed: boolean;
  isLastStep?: boolean;
  status: 'DRAFT' | 'SUBMITTED' | 'LOCKED';
}

export function Footer({
  currentStep,
  totalSteps,
  onPrevious,
  onNext,
  onSave,
  canProceed,
  isLastStep = false,
  status,
}: FooterProps) {
  return (
    <footer className="h-footer bg-card border-t border-border flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <Button
          variant="navigationOutline"
          onClick={onPrevious}
          disabled={currentStep === 1}
          className="gap-2"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <span
          className={`status-badge ${
            status === 'DRAFT'
              ? 'status-draft'
              : status === 'SUBMITTED'
              ? 'status-submitted'
              : 'status-locked'
          }`}
        >
          {status}
        </span>
        <span className="text-sm text-muted-foreground">
          Step {currentStep} of {totalSteps}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="secondary"
          onClick={onSave}
          className="gap-2"
          disabled={status === 'LOCKED'}
        >
          <Save className="w-4 h-4" />
          Save Draft
        </Button>
        {!isLastStep ? (
          <Button
            variant="navigation"
            onClick={onNext}
            disabled={!canProceed}
            className="gap-2"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </Button>
        ) : (
          <Button
            variant="gold"
            onClick={onNext}
            disabled={!canProceed || status === 'LOCKED'}
            className="gap-2"
          >
            Submit Record
          </Button>
        )}
      </div>
    </footer>
  );
}

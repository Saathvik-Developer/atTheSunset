
import { memo } from 'react';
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

export const Footer = memo(function Footer({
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
    <footer className="h-14 bg-card border-t border-border flex items-center justify-between px-4 shrink-0">
      <div className="flex items-center gap-2">
        <Button
          variant="navigationOutline"
          onClick={onPrevious}
          disabled={currentStep === 1}
          size="sm"
        >
          <ChevronLeft className="w-3 h-3" />
          <span className="hidden sm:inline">Previous</span>
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <span
          className={`status-badge text-[10px] ${
            status === 'DRAFT'
              ? 'status-draft'
              : status === 'SUBMITTED'
              ? 'status-submitted'
              : 'status-locked'
          }`}
        >
          {status}
        </span>
        <span className="text-xs text-muted-foreground">
          Step {currentStep}/{totalSteps}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          onClick={onSave}
          size="sm"
          disabled={status === 'LOCKED'}
        >
          <Save className="w-3 h-3" />
          <span className="hidden sm:inline">Save</span>
        </Button>
        {!isLastStep ? (
          <Button
            variant="navigation"
            onClick={onNext}
            disabled={!canProceed}
            size="sm"
          >
            <span className="hidden sm:inline">Next</span>
            <ChevronRight className="w-3 h-3" />
          </Button>
        ) : (
          <Button
            variant="gold"
            onClick={onNext}
            disabled={!canProceed || status === 'LOCKED'}
            size="sm"
          >
            Submit
          </Button>
        )}
      </div>
    </footer>
  );
});

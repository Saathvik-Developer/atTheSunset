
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
  completedSteps?: number;
  missingFields?: number;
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
  completedSteps = 0,
  missingFields = 0,
}: FooterProps) {
  const percent = Math.round((completedSteps / totalSteps) * 100);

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

      <div className="flex items-center gap-4">
        <div className="hidden sm:flex items-center gap-2">
          <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
          <span className="text-[10px] font-medium text-muted-foreground">{percent}%</span>
        </div>

        {missingFields > 0 && status === 'DRAFT' && (
          <span className="text-[10px] font-medium text-amber-600 whitespace-nowrap">
            {missingFields} field{missingFields > 1 ? 's' : ''} incomplete
          </span>
        )}

        <div className="flex items-center gap-2">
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
            <span className="hidden sm:inline">Step </span>{currentStep}/{totalSteps}
          </span>
        </div>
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

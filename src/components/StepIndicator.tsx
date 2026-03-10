import React, { memo } from 'react';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';

interface Step {
  number: number;
  title: string;
  shortTitle: string;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number;
  onStepClick?: (step: number) => void;
}

export const StepIndicator = memo(function StepIndicator({ steps, currentStep, onStepClick }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center w-full gap-1">
      {steps.map((step, index) => (
        <React.Fragment key={step.number}>
          <button
            onClick={() => onStepClick?.(step.number)}
            disabled={step.number > currentStep}
            className={cn(
              'flex flex-col items-center transition-all duration-200 group',
              step.number <= currentStep ? 'cursor-pointer' : 'cursor-not-allowed'
            )}
          >
            <div
              className={cn(
                'w-9 h-9 rounded-md flex items-center justify-center text-xs font-bold transition-all duration-200 border-2',
                step.number === currentStep
                  ? 'bg-gradient-to-br from-amber-400 to-yellow-600 text-white border-amber-500 shadow-md'
                  : step.number < currentStep
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-muted/50 text-muted-foreground border-border'
              )}
            >
              {step.number < currentStep ? (
                <Check className="w-4 h-4" />
              ) : (
                step.number
              )}
            </div>
            <span
              className={cn(
                'mt-1.5 text-[10px] font-medium uppercase tracking-wider hidden sm:block transition-all duration-200',
                step.number === currentStep
                  ? 'text-amber-600 font-semibold'
                  : step.number < currentStep
                  ? 'text-primary'
                  : 'text-muted-foreground'
              )}
            >
              {step.shortTitle}
            </span>
          </button>
          {index < steps.length - 1 && (
            <div
              className={cn(
                'h-0.5 flex-1 mx-1 min-w-[20px] rounded-full transition-all duration-300',
                step.number < currentStep ? 'bg-primary' : 'bg-border'
              )}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
});
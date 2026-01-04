import React from 'react';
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

export function StepIndicator({ steps, currentStep, onStepClick }: StepIndicatorProps) {
  return (
    <div className="flex items-center justify-center w-full">
      {steps.map((step, index) => (
        <React.Fragment key={step.number}>
          <button
            onClick={() => onStepClick?.(step.number)}
            disabled={step.number > currentStep}
            className={cn(
              'flex flex-col items-center transition-all group',
              step.number <= currentStep ? 'cursor-pointer' : 'cursor-not-allowed'
            )}
          >
            <div
              className={cn(
                'w-10 h-10 rounded-sm flex items-center justify-center text-sm font-bold transition-all border-2',
                step.number === currentStep
                  ? 'bg-accent text-accent-foreground border-accent shadow-md'
                  : step.number < currentStep
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'bg-muted text-muted-foreground border-border'
              )}
            >
              {step.number < currentStep ? (
                <Check className="w-5 h-5" />
              ) : (
                step.number
              )}
            </div>
            <span
              className={cn(
                'mt-2 text-xs font-medium uppercase tracking-wider hidden md:block',
                step.number === currentStep
                  ? 'text-accent'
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
                'h-0.5 w-12 md:w-24 mx-2',
                step.number < currentStep ? 'bg-primary' : 'bg-border'
              )}
            />
          )}
        </React.Fragment>
      ))}
    </div>
  );
}
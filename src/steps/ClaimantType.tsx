import React, { useState, useEffect } from 'react';
import { useFormContext } from '@/context/FormContext';
import { FormField } from '@/components/FormField';
import { SelectField } from '@/components/SelectField';
import { validateClaimantType, ValidationError } from '@/utils/validators';

interface ClaimantTypeProps {
  onValidationChange: (isValid: boolean) => void;
}

export function ClaimantType({ onValidationChange }: ClaimantTypeProps) {
  const { formData, updateVeteranDetails } = useFormContext();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const claimantType = formData.veteranDetails.claimantType;

  useEffect(() => {
    const validationErrors = validateClaimantType({ claimantType });

    const errorMap: Record<string, string> = {};
    validationErrors.forEach((err) => {
      errorMap[err.field] = err.message;
    });

    setErrors(errorMap);
    onValidationChange(validationErrors.length === 0);
  }, [claimantType, onValidationChange]);

  const handleChange = (field: string, value: string) => {
    updateVeteranDetails({ [field]: value });
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const getError = (field: string) => (touched[field] ? errors[field] : undefined);

  return (
    <div className="h-full animate-fade-in">
      <div className="mb-6">
        <h2 className="official-heading">Claimant Information</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Select who is claiming the insurance benefits
        </p>
        <div className="section-divider" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl">
        <div className="form-section">
          <h3 className="text-sm font-semibold text-secondary uppercase tracking-wider mb-4">
            Claimant Type Selection
          </h3>
          <div className="space-y-4">
            <SelectField
              label="Who is claiming the benefits?"
              id="claimantType"
              value={claimantType}
              onChange={(v) => handleChange('claimantType', v)}
              options={[
                { value: 'SPOUSE', label: 'Spouse' },
                { value: 'SON', label: 'Son' },
                { value: 'DAUGHTER', label: 'Daughter' },
              ]}
              error={getError('claimantType')}
              required
              placeholder="Select claimant type"
            />
            
            <div className="mt-4 p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <strong>Note:</strong> The form flow will adjust based on your selection. 
                For spouse claimants, additional spouse details will be collected. 
                For child claimants, information will be collected from the dependants section.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
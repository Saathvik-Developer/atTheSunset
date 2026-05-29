import React, { useState, useEffect } from 'react';
import { useFormContext } from '@/context/FormContext';
import { FormField } from '@/components/FormField';
import { SelectField } from '@/components/SelectField';
import { validateVeteranDetails, ValidationError } from '@/utils/validators';

interface VeteranDetailsProps {
  onValidationChange: (isValid: boolean) => void;
}

export function VeteranDetails({ onValidationChange }: VeteranDetailsProps) {
  const { formData, updateVeteranDetails } = useFormContext();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const veteran = formData.veteranDetails;

    useEffect(() => {
        const validationErrors = validateVeteranDetails(veteran);

        const errorMap: Record<string, string> = {};
        validationErrors.forEach((err) => {
            errorMap[err.field] = err.message;
        });

        setErrors(errorMap);
        onValidationChange(validationErrors.length === 0);
    }, [veteran, onValidationChange]);


    const handleChange = (field: string, value: string) => {
    updateVeteranDetails({ [field]: value });
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const getError = (field: string) => (touched[field] ? errors[field] : undefined);

  return (
    <div className="h-full animate-fade-in">
      <div className="mb-6">
        <h2 className="official-heading">Veteran Service Details</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Record the service particulars of the deceased Air Force personnel
        </p>
        <div className="section-divider" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="form-section md:col-span-3">
          <h3 className="text-sm font-semibold text-secondary uppercase tracking-wider mb-4">
            Service Identification
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            
            <FormField
              label="Service Number"
              id="serviceNumber"
              value={veteran.serviceNumber}
              onChange={(v) => handleChange('serviceNumber', v)}
              error={getError('serviceNumber')}
              required
              uppercase
              placeholder="Enter Service Number"
            />
              <FormField
                  label="Rank"
                  id="rank"
                  value={veteran.rank}
                  onChange={(v) => handleChange('rank', v)}
                  error={getError('rank')}
                  required
                  uppercase
                  placeholder="Enter Rank"
              />
            <FormField
              label="Check Suffix"
              id="checkSuffix"
              value={veteran.checkSuffix}
              onChange={(v) => handleChange('checkSuffix', v)}
              error={getError('checkSuffix')}
              required
              uppercase
              placeholder="Enter Check Suffix"
            />
            <FormField
              label="PPD Number"
              id="ppdNumber"
              value={veteran.ppdNumber}
              onChange={(v) => handleChange('ppdNumber', v)}
              error={getError('ppdNumber')}
              required
              placeholder="Enter PPD Number"
            />
              <FormField
                  label="AFWWA CARD NO"
                  id="afwwaCardNumber"
                  value={veteran.afwwaCardNumber}
                  onChange={(v) => handleChange('afwwaCardNumber', v)}
                  error={getError('afwwaCardNumber')}
                  required
                  uppercase
                  placeholder="Enter Card Number"
              />
          </div>
        </div>

        <div className="form-section md:col-span-3">
          <h3 className="text-sm font-semibold text-secondary uppercase tracking-wider mb-4">
            Personal Particulars
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              label="Surname"
              id="surname"
              value={veteran.surname}
              onChange={(v) => handleChange('surname', v)}
              error={getError('surname')}
              required
              uppercase
              placeholder="Enter Surname"
            />
            <FormField
              label="First Name"
              id="firstName"
              value={veteran.firstName}
              onChange={(v) => handleChange('firstName', v)}
              error={getError('firstName')}
              required
              uppercase
              placeholder="Enter First Name"
            />
            <FormField
              label="Middle Name"
              id="middleName"
              value={veteran.middleName}
              onChange={(v) => handleChange('middleName', v)}
              uppercase
              placeholder="Enter Middle Name (if applicable)"
            />
          </div>
        </div>

        <div className="form-section md:col-span-3">
          <h3 className="text-sm font-semibold text-secondary uppercase tracking-wider mb-4">
            Important Dates
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              label="Date of Birth"
              id="dateOfBirth"
              type="date"
              value={veteran.dateOfBirth}
              onChange={(v) => handleChange('dateOfBirth', v)}
              error={getError('dateOfBirth')}
              required
            />
            <FormField
              label="Date of Commission"
              id="dateOfCommission"
              type="date"
              value={veteran.dateOfCommission}
              onChange={(v) => handleChange('dateOfCommission', v)}
              error={getError('dateOfCommission')}
              required
            />
              <FormField
                  label="Date of Retirement"
                  id="dateOfRetirement"
                  type="date"
                  value={veteran.dateOfRetirement}
                  onChange={(v) => handleChange('dateOfRetirement', v)}
                  error={getError('dateOfRetirement')}
                  required
              />
            <FormField
              label="Date of Death"
              id="dateOfDeath"
              type="date"
              value={veteran.dateOfDeath}
              onChange={(v) => handleChange('dateOfDeath', v)}
              error={getError('dateOfDeath')}
              required
            />
            <FormField
              label="Cause of Death"
              id="causeOfDeath"
              value={veteran.causeOfDeath || ''}
              onChange={(v) => handleChange('causeOfDeath', v)}
              error={getError('causeOfDeath')}
              uppercase
              placeholder="Enter Cause of Death"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

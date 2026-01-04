import React, { useState, useEffect } from 'react';
import { useFormContext } from '@/context/FormContext';
import { FormField } from '@/components/FormField';
import { SelectField } from '@/components/SelectField';
import { validateBankDetails } from '@/utils/validators';

interface BankDetailsProps {
  onValidationChange: (isValid: boolean) => void;
}

const accountTypeOptions = [
  { value: 'SAVINGS', label: 'Savings Account' },
  { value: 'CURRENT', label: 'Current Account' },
];

export function BankDetails({ onValidationChange }: BankDetailsProps) {
  const { formData, updateBankDetails } = useFormContext();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const bank = formData.bankDetails;
    useEffect(() => {
        const validationErrors = validateBankDetails(bank);

        const errorMap: Record<string, string> = {};
        validationErrors.forEach((err) => {
            errorMap[err.field] = err.message;
        });

        setErrors((prev) =>
            JSON.stringify(prev) === JSON.stringify(errorMap)
                ? prev
                : errorMap
        );

        onValidationChange(validationErrors.length === 0);
    }, [bank, onValidationChange]);


    const handleChange = (field: string, value: string) => {
    updateBankDetails({ [field]: value });
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const getError = (field: string) => (touched[field] ? errors[field] : undefined);

  return (
    <div className="h-full animate-fade-in">
      <div className="mb-6">
        <h2 className="official-heading">Spouse Bank Details</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Record the banking particulars for benefit disbursement
        </p>
        <div className="section-divider" />
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="form-section">
          <h3 className="text-sm font-semibold text-secondary uppercase tracking-wider mb-4">
            Bank Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              label="Bank Name"
              id="bankName"
              value={bank.bankName}
              onChange={(v) => handleChange('bankName', v)}
              error={getError('bankName')}
              required
              uppercase
              placeholder="Enter Bank Name"
            />
            <FormField
              label="Branch"
              id="branch"
              value={bank.branch}
              onChange={(v) => handleChange('branch', v)}
              error={getError('branch')}
              required
              uppercase
              placeholder="Enter Branch Name"
            />
          </div>
        </div>

        <div className="form-section">
          <h3 className="text-sm font-semibold text-secondary uppercase tracking-wider mb-4">
            Account Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <FormField
              label="Account Number"
              id="accountNumber"
              value={bank.accountNumber}
              onChange={(v) => handleChange('accountNumber', v)}
              error={getError('accountNumber')}
              required
              placeholder="Enter Account Number"
            />
            <FormField
              label="IFSC Code"
              id="ifscCode"
              value={bank.ifscCode}
              onChange={(v) => handleChange('ifscCode', v.toUpperCase())}
              error={getError('ifscCode')}
              required
              uppercase
              placeholder="E.g., SBIN0001234"
              maxLength={11}
            />
            <SelectField
              label="Account Type"
              id="accountType"
              value={bank.accountType}
              onChange={(v) => handleChange('accountType', v)}
              options={accountTypeOptions}
              error={getError('accountType')}
              required
              placeholder="Select Account Type"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

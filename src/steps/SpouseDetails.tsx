import { useState, useEffect } from 'react';
import { useFormContext } from '@/context/FormContext';
import { FormField } from '@/components/FormField';
import { TextareaField } from '@/components/TextareaField';
import { validateSpouseDetails } from '@/utils/validators';

interface SpouseDetailsProps {
    onValidationChange: (isValid: boolean) => void;
}

export function SpouseDetails({ onValidationChange }: SpouseDetailsProps) {
    const { formData, updateSpouseDetails } = useFormContext();
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [touched, setTouched] = useState<Record<string, boolean>>({});

    const spouse = formData.spouseDetails;

    useEffect(() => {
        const validationErrors = validateSpouseDetails(spouse);
        const errorMap: Record<string, string> = {};

        validationErrors.forEach((err) => {
            errorMap[err.field] = err.message;
        });

        setErrors(errorMap);
        onValidationChange(validationErrors.length === 0);
    }, [spouse, onValidationChange]);

    const handleChange = (field: string, value: string) => {
        updateSpouseDetails({ [field]: value });
        setTouched((prev) => ({ ...prev, [field]: true }));
    };

    const getError = (field: string) => (touched[field] ? errors[field] : undefined);

    return (
        <div className="h-full animate-fade-in">
            <div className="mb-6">
                <h2 className="official-heading">Spouse Personal Details</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Record the personal particulars of the surviving spouse
                </p>
                <div className="section-divider" />
            </div>

            <div className="grid grid-cols-1 gap-6">
                {/* Basic Info Section */}
                <div className="form-section">
                    <h3 className="text-sm font-semibold text-secondary uppercase tracking-wider mb-4">
                        Spouse Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            label="Full Name"
                            id="fullName"
                            value={spouse.fullName}
                            onChange={(v) => handleChange('fullName', v)}
                            error={getError('fullName')}
                            required
                            uppercase
                            placeholder="Enter Full Name"
                        />
                        <FormField
                            label="Relationship"
                            id="relationship"
                            value={spouse.relationship}
                            onChange={() => {}}
                            disabled
                        />
                    </div>
                </div>

                {/* Contact Info Section */}
                <div className="form-section">
                    <h3 className="text-sm font-semibold text-secondary uppercase tracking-wider mb-4">
                        Contact Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                            label="Date of Birth"
                            id="spouseDob"
                            type="date"
                            value={spouse.dateOfBirth}
                            onChange={(v) => handleChange('dateOfBirth', v)}
                            error={getError('dateOfBirth')}
                            required
                        />
                        <FormField
                            label="Contact Number"
                            id="contactNumber"
                            type="tel"
                            value={spouse.contactNumber}
                            onChange={(v) => handleChange('contactNumber', v)}
                            error={getError('contactNumber')}
                            required
                            placeholder="Enter 10-digit Contact Number"
                            maxLength={10}
                        />
                    </div>
                </div>

                {/* AFGIS Investment Section */}
                <div className="form-section">
                    <label className="form-label required">
                        Has the spouse invested in AFGIS?
                    </label>
                    <div className="flex items-center gap-6 mt-2">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="hasInvestedAFGIS"
                                value="YES"
                                checked={spouse.hasInvestedAFGIS === 'YES'}
                                onChange={(e) => {
                                    handleChange('hasInvestedAFGIS', e.target.value);
                                }}
                            />
                            <span>Yes</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="hasInvestedAFGIS"
                                value="NO"
                                checked={spouse.hasInvestedAFGIS === 'NO'}
                                onChange={(e) => {
                                    handleChange('hasInvestedAFGIS', e.target.value);
                                    handleChange('investmentAFGIS', ''); // Reset child fields
                                    handleChange('afgisInvestmentAmount', '');
                                }}
                            />
                            <span>No</span>
                        </label>
                    </div>
                    {getError('hasInvestedAFGIS') && (
                        <p className="form-error mt-1">{getError('hasInvestedAFGIS')}</p>
                    )}
                </div>

                {/* Conditional AFGIS Details */}
                {spouse.hasInvestedAFGIS === 'YES' && (
                    <div className="space-y-6 animate-fade-in">
                        <div className="form-section">
                            <label className="form-label required">
                                Wish to continue investment with AFGIS?
                            </label>
                            <div className="flex items-center gap-6 mt-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="investmentAFGIS"
                                        value="YES"
                                        checked={spouse.investmentAFGIS === 'YES'}
                                        onChange={(e) => handleChange('investmentAFGIS', e.target.value)}
                                    />
                                    <span>Yes</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="investmentAFGIS"
                                        value="NO"
                                        checked={spouse.investmentAFGIS === 'NO'}
                                        onChange={(e) => handleChange('investmentAFGIS', e.target.value)}
                                    />
                                    <span>No</span>
                                </label>
                            </div>
                            {getError('investmentAFGIS') && (
                                <p className="form-error mt-1">{getError('investmentAFGIS')}</p>
                            )}
                        </div>

                        <div className="form-section">
                            <label className="form-label required">Investment Amount (Rs.)</label>
                            <input
                                type="number"
                                id="afgisInvestmentAmount"
                                value={spouse.afgisInvestmentAmount || ''}
                                onChange={(e) => handleChange('afgisInvestmentAmount', e.target.value)}
                                className="form-input"
                                placeholder="Enter investment amount"
                            />
                            {getError('afgisInvestmentAmount') && (
                                <p className="form-error mt-1">{getError('afgisInvestmentAmount')}</p>
                            )}
                        </div>
                    </div>
                )}

                {/* Residential Address Section - Now correctly outside the conditional */}
                <div className="form-section">
                    <h3 className="text-sm font-semibold text-secondary uppercase tracking-wider mb-4">
                        Residential Address
                    </h3>
                    <TextareaField
                        label="Complete Address"
                        id="residentialAddress"
                        value={spouse.residentialAddress}
                        onChange={(v) => handleChange('residentialAddress', v)}
                        error={getError('residentialAddress')}
                        required
                        placeholder="Enter complete residential address including PIN code"
                        rows={4}
                    />
                </div>
            </div>
        </div>
    );
}
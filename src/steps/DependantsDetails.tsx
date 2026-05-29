import React, { useState, useEffect } from 'react';
import { useFormContext, Dependant } from '@/context/FormContext';
import { FormField } from '@/components/FormField';
import { SelectField } from '@/components/SelectField';
import { TextareaField } from '@/components/TextareaField';
import { Button } from '@/components/ui/button';
import { validateDependants } from '@/utils/validators';
import { Plus, Trash2, Users } from 'lucide-react';

interface DependantsDetailsProps {
  onValidationChange: (isValid: boolean) => void;
}

const dependantTypeOptions = [
  { value: 'CHILD', label: 'Child' },
  { value: 'PARENT', label: 'Parent' },
  { value: 'OTHER', label: 'Other' },
];

const relationshipOptions = [
  { value: 'SON', label: 'Son' },
  { value: 'DAUGHTER', label: 'Daughter' },
  { value: 'FATHER', label: 'Father' },
  { value: 'MOTHER', label: 'Mother' },
  { value: 'BROTHER', label: 'Brother' },
  { value: 'SISTER', label: 'Sister' },
  { value: 'OTHER', label: 'Other' },
];


export function DependantsDetails({ onValidationChange }: DependantsDetailsProps) {
  const { formData, addDependant, updateDependant, removeDependant } = useFormContext();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const dependants = formData.dependants;
  const claimantType = formData.veteranDetails.claimantType;
  const isChildClaimant = claimantType === 'SON' || claimantType === 'DAUGHTER';

  useEffect(() => {
    // Allow proceeding with no dependants or valid dependants
    const errorMap: Record<string, string> = {};

    const validationErrors = validateDependants(dependants);
    validationErrors.forEach((err) => {
      errorMap[err.field] = err.message;
    });

    if (isChildClaimant) {
      if (dependants.length === 0) {
        errorMap.__claimant = 'Add claimant details under Dependants to proceed';
      } else {
        const claimantDep = dependants.find(
          (d) => (d.relationship || '').toUpperCase() === claimantType
        );

        if (!claimantDep) {
          errorMap.__claimant = `Add a dependant with relationship ${claimantType === 'SON' ? 'Son' : 'Daughter'} to match Claimant Type`;
        } else {
          const contact = (claimantDep.contactNumber || '').replace(/\s/g, '');
          if (!contact) {
            errorMap[`${claimantDep.id}-contactNumber`] = 'Contact Number is mandatory';
          } else if (!/^\d{10}$/.test(contact)) {
            errorMap[`${claimantDep.id}-contactNumber`] = 'Contact Number must be 10 digits';
          }

          if (!(claimantDep.residentialAddress || '').trim()) {
            errorMap[`${claimantDep.id}-residentialAddress`] = 'Residential Address is mandatory';
          }
        }
      }
    }

    setErrors(errorMap);
    onValidationChange(Object.keys(errorMap).length === 0);
  }, [dependants, isChildClaimant, claimantType, onValidationChange]);

  const handleChange = (id: string, field: string, value: string) => {
    updateDependant(id, { [field]: value });
    setTouched((prev) => ({ ...prev, [`${id}-${field}`]: true }));
  };

  const getError = (id: string, field: string) =>
    touched[`${id}-${field}`] ? errors[`${id}-${field}`] : undefined;

  return (
    <div className="h-full animate-fade-in">
      <div className="mb-6">
        <h2 className="official-heading">Dependants Details</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Record particulars of eligible dependants of the deceased veteran
        </p>
        <div className="section-divider" />
      </div>

      <div className="space-y-4">
        {errors.__claimant && (
          <div className="form-section border-l-4 border-destructive pl-4">
            <p className="text-sm text-destructive">{errors.__claimant}</p>
          </div>
        )}
        {dependants.length === 0 ? (
          <div className="form-section text-center py-12">
            <Users className="w-16 h-16 mx-auto text-muted-foreground/40 mb-4" />
            <p className="text-muted-foreground mb-4">
              No dependants have been registered.
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Add dependants if the deceased veteran has eligible family members for benefits.
            </p>
            <Button variant="gold" onClick={addDependant} className="gap-2">
              <Plus className="w-4 h-4" />
              Add First Dependant
            </Button>
          </div>
        ) : (
          <>
            <div className="max-h-[calc(100vh-22rem)] overflow-y-auto no-scrollbar space-y-4 pr-2">
              {dependants.map((dep, index) => (
                <div key={dep.id} className="form-section relative animate-slide-in">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-secondary uppercase tracking-wider">
                      Dependant {index + 1}
                    </h3>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeDependant(dep.id)}
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Remove
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <FormField
                      label="Full Name"
                      id={`${dep.id}-fullName`}
                      value={dep.fullName}
                      onChange={(v) => handleChange(dep.id, 'fullName', v)}
                      error={getError(dep.id, 'fullName')}
                      required
                      uppercase
                      placeholder="Enter Full Name"
                    />
                    <SelectField
                      label="Relationship"
                      id={`${dep.id}-relationship`}
                      value={dep.relationship}
                      onChange={(v) => handleChange(dep.id, 'relationship', v)}
                      options={relationshipOptions}
                      error={getError(dep.id, 'relationship')}
                      required
                      placeholder="Select Relationship"
                    />
                    <FormField
                      label="Date of Birth"
                      id={`${dep.id}-dateOfBirth`}
                      type="date"
                      value={dep.dateOfBirth}
                      onChange={(v) => handleChange(dep.id, 'dateOfBirth', v)}
                      error={getError(dep.id, 'dateOfBirth')}
                      required
                    />
                    <SelectField
                      label="Dependant Type"
                      id={`${dep.id}-dependantType`}
                      value={dep.dependantType}
                      onChange={(v) => handleChange(dep.id, 'dependantType', v)}
                      options={dependantTypeOptions}
                      error={getError(dep.id, 'dependantType')}
                      required
                      placeholder="Select Type"
                    />
                      <FormField
                          label="Place"
                          id={`${dep.id}-placeofVerification`}
                          value={dep.placeofVerification}
                          onChange={(v) => handleChange(dep.id, 'placeofVerification', v)}
                          error={getError(dep.id, 'placeofVerification')}
                          required
                          uppercase
                          placeholder="Enter Place(City) for affadivit verification"
                      />
                  </div>
                  {isChildClaimant && (dep.relationship || '').toUpperCase() === claimantType && (
                    <div className="mt-4 border-l-4 border-accent pl-4">
                      <h4 className="text-sm font-semibold text-secondary uppercase tracking-wider mb-3">
                        Claimant Contact Details
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          label="Contact Number"
                          id={`${dep.id}-contactNumber`}
                          type="tel"
                          value={dep.contactNumber || ''}
                          onChange={(v) => handleChange(dep.id, 'contactNumber', v)}
                          error={getError(dep.id, 'contactNumber') || errors[`${dep.id}-contactNumber`]}
                          required
                          placeholder="Enter 10-digit Contact Number"
                          maxLength={10}
                        />
                      </div>
                      <div className="mt-4">
                        <TextareaField
                          label="Residential Address"
                          id={`${dep.id}-residentialAddress`}
                          value={dep.residentialAddress || ''}
                          onChange={(v) => handleChange(dep.id, 'residentialAddress', v)}
                          error={
                            getError(dep.id, 'residentialAddress') ||
                            errors[`${dep.id}-residentialAddress`]
                          }
                          required
                          placeholder="Enter complete residential address including PIN code"
                          rows={4}
                        />
                      </div>
                    </div>
                  )}
                    <div className="form-section">
                        <label className="form-label required">
                            Is GIS insurance claimed jointly shared?
                        </label>

                        <div className="flex items-center gap-6 mt-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name={`isGISJointlyShared-${dep.id}`}
                                    value="YES"
                                    checked={dep.isGISJointlyShared === 'YES'}
                                    onChange={(e) => {
                                        handleChange(dep.id,'isGISJointlyShared',e.target.value);
                                        handleChange(dep.id,'willingToForfeitGIS',''); // reset child
                                    }}
                                />
                                <span>Yes</span>
                            </label>

                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="radio"
                                    name={`isGISJointlyShared-${dep.id}`}
                                    value="NO"
                                    checked={dep.isGISJointlyShared === 'NO'}
                                    onChange={(e) => {
                                        handleChange(dep.id,'isGISJointlyShared', e.target.value);
                                        handleChange(dep.id,'willingToForfeitGIS', ''); // reset child
                                    }}
                                />
                                <span>No</span>
                            </label>
                        </div>

                        {getError(dep.id,'isGISJointlyShared') && (
                            <p className="form-error mt-1">
                                {getError(dep.id, 'isGISJointlyShared')}
                            </p>
                        )}
                    </div>
                    {dep.isGISJointlyShared === 'YES' && (
                        <div className="form-section animate-fade-in">
                            <label className="form-label required">
                                Are they willing to forfeit?
                            </label>

                            <div className="flex items-center gap-6 mt-2">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name={`willingToForfeitGIS-${dep.id}`}
                                        value="YES"
                                        checked={dep.willingToForfeitGIS === 'YES'}
                                        onChange={(e) =>
                                            handleChange(dep.id,'willingToForfeitGIS', e.target.value)
                                        }
                                    />
                                    <span>Yes</span>
                                </label>

                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name={`willingToForfeitGIS-${dep.id}`}
                                        value="NO"
                                        checked={dep.willingToForfeitGIS === 'NO'}
                                        onChange={(e) =>
                                            handleChange(dep.id,'willingToForfeitGIS', e.target.value)
                                        }
                                    />
                                    <span>No</span>
                                </label>
                            </div>

                            {getError(dep.id,'willingToForfeitGIS') && (
                                <p className="form-error mt-1">
                                    {getError(dep.id,'willingToForfeitGIS')}
                                </p>
                            )}
                        </div>
                    )}
                    {dep.isGISJointlyShared === 'YES' &&
                        dep.willingToForfeitGIS === 'NO' && (
                            <div className="form-section mt-4 border-l-4 border-warning pl-4 animate-fade-in">
                                <h4 className="text-sm font-semibold text-warning mb-3 uppercase">
                                    Bank Account Details (For GIS Settlement)
                                </h4>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormField
                                        id={`${dep.id}-accountHolderName`}
                                        label="Account Holder Name"
                                        type="text"
                                        value={dep.accountHolderName}
                                        onChange={(v) =>
                                            handleChange(dep.id, 'accountHolderName', v)
                                        }
                                        required
                                    />


                                    <FormField
                                        id={`${dep.id}-bankName`}
                                        label="Bank Name"
                                        type="text"
                                        value={dep.bankName}
                                        onChange={(v) =>
                                            handleChange(dep.id, 'bankName', v)
                                        }
                                        required
                                    />

                                    <FormField
                                        id={`${dep.id}-branch`}
                                        label="Branch"
                                        type="text"
                                        value={dep.branch}
                                        onChange={(v) =>
                                            handleChange(dep.id, 'branch', v)
                                        }
                                        required
                                    />


                                    <FormField
                                        id={`${dep.id}-accountNumber`}
                                        label="Account Number"
                                        type="text"
                                        value={dep.accountNumber}
                                        onChange={(v) =>
                                            handleChange(dep.id, 'accountNumber', v)
                                        }
                                        required
                                    />


                                    <FormField
                                        id={`${dep.id}-ifscCode`}
                                        label="IFSC Code"
                                        type="text"
                                        value={dep.ifscCode}
                                        onChange={(v) =>
                                            handleChange(dep.id, 'ifscCode', v)
                                        }
                                        required
                                        uppercase
                                    />

                                </div>
                            </div>
                        )}



                </div>
              ))}

            </div>
            <div className="pt-4 border-t border-border">
              <Button variant="secondary" onClick={addDependant} className="gap-2">
                <Plus className="w-4 h-4" />
                Add Another Dependant
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

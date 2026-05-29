import React, { useState, useEffect, useMemo } from 'react';
import { useFormContext } from '@/context/FormContext';
import { formatDate } from '@/utils/validators';
import { Button } from '@/components/ui/button';
import { FileText, Download, CheckCircle, Lock, ArrowRight } from 'lucide-react';
import { PensionLetter } from '@/letters/PensionLetter';
import { BankLetter } from '@/letters/BankLetter';
import { toast } from 'sonner';
interface ReviewSubmitProps {
    onValidationChange: (isValid: boolean) => void;
    onNavigateStep?: (step: number) => void;
}

const BASE_REQUIRED_LETTERS = [
    'bank',
    'dav',
    'afa',
    'afwwa',
    'fas',
];

function getRequiredLetters(dependants: Array<{ willingToForfeitGIS: string }>): string[] {
    const forfittingDependants = dependants.filter(dep =>
        dep.willingToForfeitGIS === 'YES'
    );
    return forfittingDependants.length > 0
        ? [...BASE_REQUIRED_LETTERS, 'afgis']
        : BASE_REQUIRED_LETTERS;
}
export function ReviewSubmit({ onValidationChange, onNavigateStep }: ReviewSubmitProps) {
    const { formData, submitForm } = useFormContext();

    const [showPensionLetter, setShowPensionLetter] = useState(false);
    const [showBankLetter, setShowBankLetter] = useState(false);
    const [generatingEndpoints, setGeneratingEndpoints] = useState<Set<string>>(new Set());
    const [generatedLetters, setGeneratedLetters] = useState<string[]>([]);

    const isLocked = formData.status !== 'DRAFT';


    /* Review step is always valid */
    useEffect(() => {
        onValidationChange(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /* Preload templates + CSS into cache for faster document generation */
    useEffect(() => {
        const TEMPLATE_FILES = [
            'bank_intimation.html',
            'dav_intimation.html',
            'afgis_affidavit.html',
            'afa_intimation.html',
            'awwa_intimation.html',
            'fas_benefit.html',
            'afgis_investments.html',
            'avic_claim.html',
        ];
        TEMPLATE_FILES.forEach(file => {
            fetch(`/templates/${file}`).catch(() => { });
        });
        fetch('/templates/shared-styles.css').catch(() => { });
        fetch('/templates/styles/letter.css').catch(() => { });
    }, []);

    const { veteranDetails, spouseDetails, bankDetails, dependants, documents } = formData;
    const isChildClaimant =
        veteranDetails.claimantType === 'SON' || veteranDetails.claimantType === 'DAUGHTER';
    const claimantDependant = isChildClaimant
        ? dependants.find((d) => (d.relationship || '').toUpperCase() === veteranDetails.claimantType)
        : undefined;

    const stepMap = useMemo(() => ({
        veteran: 2,
        claimant: isChildClaimant ? 4 : 3,
        bank: isChildClaimant ? 3 : 4,
        dependants: isChildClaimant ? undefined : 5,
        documents: isChildClaimant ? 5 : 6,
    }), [isChildClaimant]);

    /* ---------------- DOCUMENT GENERATION ---------------- */
    const handleGenerateDoc = async (endpoint: string, filename: string) => {



        // Allow re-downloading even after form is locked

        // Allow re-generating previously generated documents

        const confirmed = window.confirm(
            'Are you sure you want to generate this official document?'
        );
        if (!confirmed) return;

        setGeneratingEndpoints(prev => new Set(prev).add(endpoint));

    try {
      const isStatic = endpoint === 'form222';
      let blob: Blob;

      if (isStatic) {
        const response = await fetch(`/templates/FORM_222.pdf`);
        if (!response.ok) throw new Error('Static document not found');
        blob = await response.blob();
      } else {
        const response = await fetch(`/api/generate/${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData),
        });
        if (!response.ok) throw new Error('Failed to generate DOCX');
        blob = await response.blob();
      }

      const url = window.URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();

      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      const requiredLetters = getRequiredLetters(dependants);

      setGeneratedLetters((prev) => {
        const updated = [...prev, endpoint];
        if (requiredLetters.every((l) => updated.includes(l))) {
          submitForm();
          toast.success('All documents generated. Form locked.');
        }
        return updated;
      });
      toast.success(`${filename} generated successfully`);
    } catch (error) {
      console.error(error);
            toast.error('Failed to generate document');
        } finally {
            setGeneratingEndpoints(prev => {
                const next = new Set(prev);
                next.delete(endpoint);
                return next;
            });
        }
    };

    /* ---------------- PREVIEW LETTERS ---------------- */
    if (showPensionLetter) {
        return (
            <PensionLetter
                formData={formData}
                onBack={() => setShowPensionLetter(false)}
            />
        );
    }

    if (showBankLetter) {
        return (
            <BankLetter
                formData={formData}
                onBack={() => setShowBankLetter(false)}
            />
        );
    }

    /* ---------------- UI ---------------- */
    return (
        <div className="h-full animate-fade-in overflow-y-auto no-scrollbar md:px-4 lg:px-6 xl:px-8">
            <div className="mb-6">
                <h2 className="official-heading">Review & Document Generation</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    {isLocked
                        ? 'Form is locked. All official documents generated.'
                        : 'Verify all recorded information before generating documents'}
                </p>
                <div className="section-divider" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-4">
                {/* Veteran Details */}
                <ReviewSection title="Veteran Service Details" locked={isLocked} stepNumber={stepMap.veteran} onEdit={onNavigateStep}>
                    <ReviewRow
                        label="Service Number"
                        value={`${veteranDetails.serviceNumber} (${veteranDetails.checkSuffix})`}
                    />
                    <ReviewRow
                        label="Name"
                        value={`${veteranDetails.surname}, ${veteranDetails.firstName} ${veteranDetails.middleName}`.trim()}
                    />
                    <ReviewRow label="PPD Number" value={veteranDetails.ppdNumber} />
                    <ReviewRow
                        label="Date of Birth"
                        value={formatDate(veteranDetails.dateOfBirth)}
                    />
                    <ReviewRow
                        label="Date of Commission"
                        value={formatDate(veteranDetails.dateOfCommission)}
                    />
                    <ReviewRow
                        label="Date of Death"
                        value={formatDate(veteranDetails.dateOfDeath)}
                    />
                    <ReviewRow label="Claimant Type" value={veteranDetails.claimantType} />
                </ReviewSection>

                {/* Claimant */}
                <ReviewSection
                    title={isChildClaimant ? 'Claimant Details (From Dependants)' : 'Spouse Details'}
                    locked={isLocked}
                    stepNumber={stepMap.claimant}
                    onEdit={onNavigateStep}
                >
                    {isChildClaimant ? (
                        <>
                            <ReviewRow label="Full Name" value={claimantDependant?.fullName || ''} />
                            <ReviewRow label="Relationship" value={claimantDependant?.relationship || ''} />
                            <ReviewRow
                                label="Date of Birth"
                                value={formatDate(claimantDependant?.dateOfBirth || '')}
                            />
                            <ReviewRow
                                label="Contact Number"
                                value={claimantDependant?.contactNumber || ''}
                            />
                            <ReviewRow
                                label="Address"
                                value={claimantDependant?.residentialAddress || claimantDependant?.address || ''}
                            />
                        </>
                    ) : (
                        <>
                            <ReviewRow label="Full Name" value={spouseDetails.fullName} />
                            <ReviewRow label="Relationship" value={spouseDetails.relationship} />
                            <ReviewRow
                                label="Date of Birth"
                                value={formatDate(spouseDetails.dateOfBirth)}
                            />
                            <ReviewRow
                                label="Contact Number"
                                value={spouseDetails.contactNumber}
                            />
                            <ReviewRow
                                label="Address"
                                value={spouseDetails.residentialAddress}
                            />
                        </>
                    )}
                </ReviewSection>

                {/* Bank */}
                <ReviewSection title="Bank Details" locked={isLocked} stepNumber={stepMap.bank} onEdit={onNavigateStep}>
                    <ReviewRow label="Bank Name" value={bankDetails.bankName} />
                    <ReviewRow label="Branch" value={bankDetails.branch} />
                    <ReviewRow
                        label="Account Number"
                        value={bankDetails.accountNumber}
                    />
                    <ReviewRow label="IFSC Code" value={bankDetails.ifscCode} />
                    <ReviewRow label="Account Type" value={bankDetails.accountType} />
                </ReviewSection>

                {/* Dependants */}
                <ReviewSection
                    title={`Dependants (${dependants.length})`}
                    locked={isLocked}
                    stepNumber={stepMap.dependants}
                    onEdit={onNavigateStep}
                >
                    {dependants.length === 0 ? (
                        <p className="text-sm text-muted-foreground italic">
                            No dependants registered
                        </p>
                    ) : (
                        dependants.map((dep) => (
                            <div key={dep.id} className="border-l-2 border-accent/30 pl-3 mb-2">
                                <p className="font-medium">{dep.fullName}</p>
                                <p className="text-xs text-muted-foreground">
                                    {dep.relationship} • {dep.dependantType} • DOB:{' '}
                                    {formatDate(dep.dateOfBirth)}
                                </p>
                            </div>
                        ))
                    )}
                </ReviewSection>

                {/* Documents */}
                <ReviewSection
                    title={`Uploaded Documents (${documents?.length || 0})`}
                    locked={isLocked}
                    stepNumber={stepMap.documents}
                    onEdit={onNavigateStep}
                >
                    {(!documents || documents.length === 0) ? (
                        <p className="text-sm text-muted-foreground italic">
                            No documents uploaded
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {documents.map((doc) => (
                                <div key={doc.id} className="flex items-center gap-2 text-xs bg-muted/50 p-2 rounded">
                                    <FileText className="w-3 h-3 text-primary" />
                                    <span className="font-medium truncate flex-1">{doc.name}</span>
                                    <span className="text-green-600 font-bold text-[10px] uppercase">Uploaded</span>
                                </div>
                            ))}
                        </div>
                    )}
                </ReviewSection>

                {/* Document Generation */}
                <div className="form-section lg:col-span-2">
                    <h3 className="text-sm font-semibold text-accent uppercase tracking-wider mb-4 flex items-center gap-2">
                        <FileText className="w-4 h-4" />
                        Generate Official Documents
                    </h3>

                    {!isLocked && (
                        <p className="text-xs text-amber-600 mb-3">
                            ⚠ Generate all required documents before final lock.
                        </p>
                    )}

                    {/* Calculate if AFGIS affidavit is needed */}
                    {(() => {
                        const forfittingDependants = dependants.filter(dep =>
                            dep.willingToForfeitGIS === 'YES'
                        );
                        const needsAfgisAffidavit = forfittingDependants.length > 0;
                        return (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                <DocButton
                                    label="Bank Letter"
                                    endpoint="bank"
                                    filename="Intimation_To_Bank.docx"
                                    handleGenerateDoc={handleGenerateDoc}
                                    isGenerating={generatingEndpoints.has('bank')}
                                    generatedLetters={generatedLetters}
                                />
                                <DocButton
                                    label="DAV Letter"
                                    endpoint="dav"
                                    filename="Death_Intimation_DAV.docx"
                                    handleGenerateDoc={handleGenerateDoc}
                                    isGenerating={generatingEndpoints.has('dav')}
                                    generatedLetters={generatedLetters}
                                />
                                <DocButton
                                    label="FORM 222"
                                    endpoint="form222"
                                    filename="FORM_222.docx"
                                    handleGenerateDoc={handleGenerateDoc}
                                    isGenerating={generatingEndpoints.has('form222')}
                                    generatedLetters={generatedLetters}
                                />
                                <DocButton
                                    label="Air Force Association"
                                    endpoint="afa"
                                    filename="Air_Force_Association.docx"
                                    handleGenerateDoc={handleGenerateDoc}
                                    isGenerating={generatingEndpoints.has('afa')}
                                    generatedLetters={generatedLetters}
                                />
                                {needsAfgisAffidavit && (
                                    <DocButton
                                        label="AFGIS Affidavit"
                                        endpoint="afgis"
                                        filename="AFGIS_Affidavit.docx"
                                        handleGenerateDoc={handleGenerateDoc}
                                        isGenerating={generatingEndpoints.has('afgis')}
                                        generatedLetters={generatedLetters}
                                    />
                                )}
                                <DocButton
                                    label="FAS Benefit"
                                    endpoint="fas"
                                    filename="FAS_Benefit.docx"
                                    handleGenerateDoc={handleGenerateDoc}
                                    isGenerating={generatingEndpoints.has('fas')}
                                    generatedLetters={generatedLetters}
                                />
                                <DocButton
                                    label="AWWA Intimation"
                                    endpoint="afwwa"
                                    filename="AWWA_Intimation.docx"
                                    handleGenerateDoc={handleGenerateDoc}
                                    isGenerating={generatingEndpoints.has('afwwa')}
                                    generatedLetters={generatedLetters}
                                />

                                {/* Optional Letters */}
                                {spouseDetails.hasInvestedAFGIS === 'YES' && (
                                    <DocButton
                                        label="AFGIS Investments"
                                        endpoint="afgis_investments"
                                        filename="AFGIS_Investments.docx"
                                        handleGenerateDoc={handleGenerateDoc}
                                        isGenerating={generatingEndpoints.has('afgis_investments')}
                                        generatedLetters={generatedLetters}
                                    />
                                )}
                                <DocButton
                                    label="AVIC Claim"
                                    endpoint="avic_claim"
                                    filename="AVIC_Claim.docx"
                                    handleGenerateDoc={handleGenerateDoc}
                                    isGenerating={generatingEndpoints.has('avic_claim')}
                                    generatedLetters={generatedLetters}
                                />
                            </div>
                        );
                    })()}

                </div>
            </div>
        </div>
    );
}

/* ---------------- HELPER COMPONENTS ---------------- */

function ReviewSection({
    title,
    locked,
    stepNumber,
    onEdit,
    children,
}: {
    title: string;
    locked: boolean;
    stepNumber?: number;
    onEdit?: (step: number) => void;
    children: React.ReactNode;
}) {
    const isClickable = !locked && stepNumber !== undefined && onEdit;
    return (
        <div
            className={`form-section ${locked ? 'opacity-75' : ''}${isClickable ? ' cursor-pointer hover:border-primary/50 transition-colors' : ''}`}
            onClick={() => isClickable && onEdit(stepNumber!)}
            role={isClickable ? 'button' : undefined}
            tabIndex={isClickable ? 0 : undefined}
            onKeyDown={isClickable ? (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onEdit(stepNumber!); } } : undefined}
        >
            <h3 className="text-sm font-semibold text-accent uppercase tracking-wider mb-4 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                {title}
                {isClickable && (
                    <span className="ml-auto text-xs text-primary flex items-center gap-1">
                        Edit <ArrowRight className="w-3 h-3" />
                    </span>
                )}
            </h3>
            <div className="space-y-2 text-sm">{children}</div>
        </div>
    );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex justify-between items-start py-1.5 border-b border-border/50 last:border-0">
            <span className="text-muted-foreground font-medium">{label}</span>
            <span className="text-right font-medium ml-4">{value || '—'}</span>
        </div>
    );
}

interface DocButtonProps {
    label: string;
    endpoint: string;
    filename: string;
    handleGenerateDoc: (endpoint: string, filename: string) => void;
    isGenerating: boolean;
    generatedLetters: string[];
}

function DocButton({
    label,
    endpoint,
    filename,
    handleGenerateDoc,
    isGenerating,
    generatedLetters,
}: DocButtonProps) {
    const isDone = generatedLetters.includes(endpoint);

    return (
        <Button
            variant="secondary"
            disabled={isGenerating}
            onClick={() => handleGenerateDoc(endpoint, filename)}
            className="gap-2 h-auto py-4 flex-col"
        >
            {isDone ? <Lock className="text-green-600" /> : <Download />}
            <span>{label}</span>
            {isDone && (
                <span className="text-xs text-green-600 font-medium">Generated</span>
            )}
        </Button>
    );
}

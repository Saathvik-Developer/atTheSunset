import React, { useState, useEffect } from 'react';
import { useFormContext } from '@/context/FormContext';
import { formatDate } from '@/utils/validators';
import { Button } from '@/components/ui/button';
import { FileText, Download, CheckCircle, Lock } from 'lucide-react';
import { PensionLetter } from '@/letters/PensionLetter';
import { BankLetter } from '@/letters/BankLetter';
import { toast } from 'sonner';

interface ReviewSubmitProps {
    onValidationChange: (isValid: boolean) => void;
}

const BASE_REQUIRED_LETTERS = [
    'bank',
    'dav',
    'afa',
    'afwwa',
    'fas',
];




export function ReviewSubmit({ onValidationChange }: ReviewSubmitProps) {
    const { formData, submitForm } = useFormContext();

    const [showPensionLetter, setShowPensionLetter] = useState(false);
    const [showBankLetter, setShowBankLetter] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedLetters, setGeneratedLetters] = useState<string[]>([]);

    const isLocked = formData.status !== 'DRAFT';


    /* Review step is always valid */
    useEffect(() => {
        onValidationChange(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const { veteranDetails, spouseDetails, bankDetails, dependants, documents } = formData;
    const isChildClaimant =
      veteranDetails.claimantType === 'SON' || veteranDetails.claimantType === 'DAUGHTER';
    const claimantDependant = isChildClaimant
      ? dependants.find((d) => (d.relationship || '').toUpperCase() === veteranDetails.claimantType)
      : undefined;

    /* ---------------- PDF GENERATION ---------------- */
    const handleGeneratePdf = async (endpoint: string, filename: string) => {



        if (isLocked) {
            toast.error('Form is locked. Documents already generated.');
            return;
        }

        if (generatedLetters.includes(endpoint)) {
            toast.info('This document has already been generated.');
            return;
        }

        const confirmed = window.confirm(
            'Are you sure you want to generate this official PDF?'
        );
        if (!confirmed) return;

        setIsGenerating(true);

        try {
            const isStatic = endpoint === 'form222';
            const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:3001';
            const url_path = isStatic
                ? `${baseUrl}/generate/static/${endpoint}`
                : `${baseUrl}/generate/${endpoint}`;

            const response = await fetch(url_path, {
                // Static files use GET, dynamic generation uses POST
                method: isStatic ? 'GET' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                // Only send body if it's a POST request
                body: isStatic ? null : JSON.stringify(formData),
            });

            if (!response.ok) {
                throw new Error('PDF generation failed');
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();

            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);

            setGeneratedLetters((prev) => [...prev, endpoint]);
            toast.success(`${filename} generated successfully`);

            /* Calculate required letters including conditional AFGIS affidavit */
            const forfittingDependants = dependants.filter(dep => 
                dep.willingToForfeitGIS === 'YES'
            );
            const needsAfgisAffidavit = forfittingDependants.length > 0;
            const requiredLetters = needsAfgisAffidavit 
                ? [...BASE_REQUIRED_LETTERS, 'afgis'] 
                : BASE_REQUIRED_LETTERS;

            /* Lock only after ALL required letters are generated */
            const nextGenerated = [...generatedLetters, endpoint];
            if (requiredLetters.every((l) => nextGenerated.includes(l))) {
                submitForm();
                toast.success('All documents generated. Form locked.');
            }
        } catch (error) {
            console.error(error);
            toast.error('Failed to generate PDF');
        } finally {
            setIsGenerating(false);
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
                <ReviewSection title="Veteran Service Details" locked={isLocked}>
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
                <ReviewSection title="Bank Details" locked={isLocked}>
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
                        Generate Official PDFs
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
                                <PdfButton
                                    label="Bank Letter"
                                    endpoint="bank"
                                    filename="Intimation_To_Bank.pdf"
                                    {...{ handleGeneratePdf, isGenerating, isLocked, generatedLetters }}
                                />
                                <PdfButton
                                    label="DAV Letter"
                                    endpoint="dav"
                                    filename="Death_Intimation_DAV.pdf"
                                    {...{ handleGeneratePdf, isGenerating, isLocked, generatedLetters }}
                                />
                                <PdfButton

                                    label="FORM 222"
                                    
                                    endpoint="form222"
                                    filename="FORM_222.pdf"
                                    {...{ handleGeneratePdf, isGenerating, isLocked, generatedLetters }}
                                />
                                <PdfButton
                                    label="Air Force Association"
                                    endpoint="afa"
                                    filename="Air_Force_Association.pdf"
                                    {...{ handleGeneratePdf, isGenerating, isLocked, generatedLetters }}
                                />
                                {needsAfgisAffidavit && (
                                    <PdfButton
                                        label="AFGIS Affidavit"
                                        endpoint="afgis"
                                        filename="AFGIS_Affidavit.pdf"
                                        {...{ handleGeneratePdf, isGenerating, isLocked, generatedLetters }}
                                    />
                                )}
                                <PdfButton
                                    label="FAS Benefit"
                                    endpoint="fas"
                                    filename="FAS_Benefit.pdf"
                                    {...{ handleGeneratePdf, isGenerating, isLocked, generatedLetters }}
                                />
                                <PdfButton
                                    label="AWWA Intimation"
                                    endpoint="afwwa"
                                    filename="AWWA_Intimation.pdf"
                                    {...{ handleGeneratePdf, isGenerating, isLocked, generatedLetters }}
                                />
                                
                                {/* Optional Letters */}
                                {spouseDetails.hasInvestedAFGIS === 'YES' && (
                                    <PdfButton
                                        label="AFGIS Investments"
                                        endpoint="afgis_investments"
                                        filename="AFGIS_Investments.pdf"
                                        {...{ handleGeneratePdf, isGenerating, isLocked, generatedLetters }}
                                    />
                                )}
                                <PdfButton
                                    label="AVIC Claim"
                                    endpoint="avic_claim"
                                    filename="AVIC_Claim.pdf"
                                    {...{ handleGeneratePdf, isGenerating, isLocked, generatedLetters }}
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
                           children,
                       }: {
    title: string;
    locked: boolean;
    children: React.ReactNode;
}) {
    return (
        <div className={`form-section ${locked ? 'opacity-75' : ''}`}>
            <h3 className="text-sm font-semibold text-accent uppercase tracking-wider mb-4 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                {title}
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

interface PdfButtonProps {
    label: string;
    endpoint: string;
    filename: string;
    handleGeneratePdf: (endpoint: string, filename: string) => void;
    isGenerating: boolean;
    isLocked: boolean;
    generatedLetters: string[];
}

function PdfButton({
                       label,
                       endpoint,
                       filename,
                       handleGeneratePdf,
                       isGenerating,
                       isLocked,
                       generatedLetters,
                   }: PdfButtonProps) {
    const isDone = generatedLetters.includes(endpoint);

    return (
        <Button
            variant="secondary"
            disabled={isGenerating || isLocked || isDone}
            onClick={() => handleGeneratePdf(endpoint, filename)}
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

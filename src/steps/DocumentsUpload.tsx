import React, { useState, useEffect, useMemo } from 'react';
import { useFormContext, DocumentInfo } from '@/context/FormContext';
import { Upload, CheckCircle, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { getApiUrl, API_CONFIG, FILE_CONFIG, getAuthHeaders } from '@/config/api';

interface DocumentsUploadProps {
    onValidationChange: (isValid: boolean) => void;
}

const BASE_DOCUMENTS = [
    { id: 'ppo', name: 'PPO Copy', description: 'Pension Payment Order', condition: 'always' as const },
    { id: 'death_cert', name: 'Death Certificate', description: 'Official death certificate', condition: 'always' as const },
    { id: 'marriage_cert', name: 'Marriage Certificate', description: 'Spouse verification', condition: 'spouse_only' as const },
    { id: 'bank_passbook', name: 'Bank Passbook / Cheque', description: 'Bank proof', condition: 'always' as const },
    { id: 'afwwa_card', name: 'AFWWA Card Copy', description: 'AFWWA membership card', condition: 'always' as const },
    { id: 'aadhar_card', name: 'Aadhaar Card', description: 'Identity proof', condition: 'always' as const },
    { id: 'pan_card', name: 'PAN Card', description: 'PAN verification', condition: 'always' as const },
    { id: 'legal_heir_cert', name: 'Legal Heir Certificate', description: 'Optional verification', condition: 'optional' as const },
];

export function DocumentsUpload({ onValidationChange }: DocumentsUploadProps) {
    const { formData, updateDocuments } = useFormContext();
    const [uploading, setUploading] = useState<Record<string, boolean>>({});

    const documents = formData.documents;
    const caseId = formData.veteranDetails.serviceNumber;
    const claimantType = formData.veteranDetails.claimantType;
    const isSpouseClaimant = claimantType !== 'SON' && claimantType !== 'DAUGHTER';

    const DISPLAY_DOCUMENTS = useMemo(() =>
        BASE_DOCUMENTS.filter(doc =>
            doc.condition === 'always' || doc.condition === 'optional' || (doc.condition === 'spouse_only' && isSpouseClaimant)
        ),
        [isSpouseClaimant]
    );

    /* ===============================
       VALIDATION
    ================================ */
    const requiredDocs = DISPLAY_DOCUMENTS.filter(d => d.condition !== 'optional');
    const uploadedCount = requiredDocs.filter(req =>
        (documents ?? []).some(d => d.id === req.id && d.status === 'UPLOADED')
    ).length;
    const missingCount = requiredDocs.length - uploadedCount;

    useEffect(() => {
        // Always allow proceeding — uploads are advisory, not blocking
        onValidationChange(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [documents]);

    /* ===============================
       FILE UPLOAD HANDLER
    ================================ */
    const handleFileChange = async (
        docId: string,
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // File validation
        const maxSize = FILE_CONFIG.MAX_SIZE;
        if (file.size > maxSize) {
            toast({
                title: 'File Too Large',
                description: `Maximum file size is ${maxSize / (1024 * 1024)}MB`,
                variant: 'destructive'
            });
            return;
        }

        if (!FILE_CONFIG.ALLOWED_MIME_TYPES.includes(file.type)) {
            toast({
                title: 'Invalid File Type',
                description: 'Only JPG, JPEG, and PNG files are allowed',
                variant: 'destructive'
            });
            return;
        }

        if (!caseId) {
            toast({
                title: 'Missing Service Number',
                description: 'Please fill Veteran Service Details first',
                variant: 'destructive'
            });
            return;
        }

        setUploading(prev => ({ ...prev, [docId]: true }));

        try {
            const fd = new FormData();
            fd.append('file', file);
            fd.append('caseId', caseId);
            fd.append('docId', docId);

            const uploadUrl = getApiUrl(API_CONFIG.ENDPOINTS.UPLOAD);

            const res = await fetch(uploadUrl, {
                method: 'POST',
                headers: getAuthHeaders(),
                body: fd,
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ error: 'Upload failed' }));
                throw new Error(errorData.error || 'Upload failed');
            }

            const uploaded: DocumentInfo = await res.json();

            // Handle both local server and Vercel Blob response formats
            const updatedDocs = [
                ...(documents ?? []).filter(d => d.id !== docId),
                {
                    ...uploaded,
                    status: 'UPLOADED' as const
                }
            ];

            updateDocuments(updatedDocs);

            toast({
                title: 'Upload Successful',
                description: `${file.name} uploaded successfully`,
                variant: 'default'
            });
        } catch (err: any) {
            console.error('Upload error:', err);
            toast({
                title: 'Upload Failed',
                description: err.message || 'Please try again',
                variant: 'destructive'
            });
        } finally {
            setUploading(prev => ({ ...prev, [docId]: false }));
        }
    };

    const removeDocument = (docId: string) => {
        updateDocuments((documents ?? []).filter(d => d.id !== docId));
    };

    const getDoc = (docId: string) =>
        (documents ?? []).find(d => d.id === docId);

    /* ===============================
       UI
    ================================ */
    return (
        <div className="h-full animate-fade-in space-y-6">
            <div>
                <h2 className="official-heading text-2xl font-bold tracking-tight">Required Documents</h2>
                <p className="text-muted-foreground mt-1">Please upload the following documents for verification. All documents must be clear and legible.</p>
            </div>

            {missingCount > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-sm text-amber-800 flex items-center gap-2">
                    <span className="font-bold text-amber-600">⚠</span>
                    <span>{missingCount} of {requiredDocs.length} required document(s) not yet uploaded. You may proceed, but please upload all required documents for complete processing.</span>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {DISPLAY_DOCUMENTS.map(doc => {
                    const uploaded = getDoc(doc.id);
                    const isUploading = uploading[doc.id];

                    return (
                        <div key={doc.id} className={`form-section p-5 transition-all duration-200 border-2 ${uploaded ? 'border-green-100 bg-green-50/30' : 'border-slate-100 hover:border-slate-200'} rounded-xl shadow-sm`}>
                            <div className="flex justify-between items-start mb-4">
                                <div className="space-y-1">
                                    <h4 className="font-bold text-sm text-slate-900">{doc.name}</h4>
                                    <p className="text-xs text-slate-500 italic">
                                        {doc.description}
                                    </p>
                                </div>
                                {uploaded && (
                                    <div className="bg-green-100 p-1.5 rounded-full">
                                        <CheckCircle className="text-green-600 h-4 w-4" />
                                    </div>
                                )}
                            </div>

                            {uploaded ? (
                                <div className="flex justify-between items-center bg-white/80 backdrop-blur-sm border border-green-200 p-3 rounded-lg text-xs animate-in fade-in slide-in-from-bottom-2">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <div className="bg-green-100 px-2 py-0.5 rounded text-[10px] font-bold text-green-700 uppercase tracking-wider">OK</div>
                                        <span className="truncate font-medium text-slate-700">{uploaded.name}</span>
                                    </div>
                                    <button
                                        onClick={() => removeDocument(doc.id)}
                                        className="p-1 hover:bg-red-50 hover:text-red-500 rounded-full transition-colors"
                                        title="Remove document"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    <input
                                        type="file"
                                        id={`file-${doc.id}`}
                                        className="hidden"
                                        accept=".jpg,.jpeg,.png"
                                        onChange={(e) => handleFileChange(doc.id, e)}
                                        disabled={isUploading}
                                    />

                                    <label
                                        htmlFor={`file-${doc.id}`}
                                        className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-200 py-6 rounded-lg cursor-pointer transition-all ${isUploading ? 'bg-slate-50 cursor-not-allowed opacity-70' : 'hover:bg-indigo-50/50 hover:border-indigo-300 group'}`}
                                    >
                                        {isUploading ? (
                                            <div className="flex flex-col items-center gap-2">
                                                <div className="h-5 w-5 border-2 border-indigo-600 border-t-transparent animate-spin rounded-full"></div>
                                                <span className="text-xs font-semibold text-indigo-600">Uploading...</span>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="p-2 bg-slate-50 rounded-full group-hover:bg-indigo-100 transition-colors">
                                                    <Upload size={20} className="text-slate-400 group-hover:text-indigo-600" />
                                                </div>
                                                <span className="text-xs font-semibold text-slate-600 group-hover:text-indigo-700">Choose File</span>
                                                <span className="text-[10px] text-slate-400 font-medium">JPG, PNG (Max 10MB)</span>
                                            </>
                                        )}
                                    </label>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

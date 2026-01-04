import React, { useState, useEffect } from 'react';
import { useFormContext, DocumentInfo } from '@/context/FormContext';
import { Upload, CheckCircle, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { getApiUrl, API_CONFIG, FILE_CONFIG, getAuthHeaders } from '@/config/api';

interface DocumentsUploadProps {
    onValidationChange: (isValid: boolean) => void;
}

const REQUIRED_DOCUMENTS = [
    { id: 'ppo', name: 'PPO Copy', description: 'Pension Payment Order' },
    { id: 'death_cert', name: 'Death Certificate', description: 'Official death certificate' },
    { id: 'marriage_cert', name: 'Marriage Certificate', description: 'Spouse verification' },
    { id: 'bank_passbook', name: 'Bank Passbook / Cheque', description: 'Bank proof' },
    { id: 'afwwa_card', name: 'AFWWA Card Copy', description: 'AFWWA membership card' },
    { id: 'aadhar_card', name: 'Aadhaar Card', description: 'Identity proof' },
    { id: 'pan_card', name: 'PAN Card', description: 'PAN verification' },
];

export function DocumentsUpload({ onValidationChange }: DocumentsUploadProps) {
    const { formData, updateDocuments } = useFormContext();
    const [uploading, setUploading] = useState<Record<string, boolean>>({});

    const documents = formData.documents;
    const caseId = formData.veteranDetails.serviceNumber;

    /* ===============================
       VALIDATION
    ================================ */
    useEffect(() => {
        const allUploaded = REQUIRED_DOCUMENTS.every(req =>
            (documents ?? []).some(d => d.id === req.id && d.status === 'UPLOADED')
        );
        onValidationChange(allUploaded);
    }, [documents, onValidationChange]);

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
        if (file.size > FILE_CONFIG.MAX_SIZE) {
            toast({
                title: 'File Too Large',
                description: `Maximum file size is ${FILE_CONFIG.MAX_SIZE / (1024 * 1024)}MB`,
                variant: 'destructive'
            });
            return;
        }

        if (!FILE_CONFIG.ALLOWED_MIME_TYPES.includes(file.type)) {
            toast({
                title: 'Invalid File Type',
                description: 'Only PDF, JPG, JPEG, and PNG files are allowed',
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

            const res = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.UPLOAD), {
                method: 'POST',
                headers: getAuthHeaders(),
                body: fd,
            });

            if (!res.ok) throw new Error('Upload failed');

            const uploaded: DocumentInfo = await res.json();

            const updatedDocs = [
                ...(documents ?? []).filter(d => d.id !== docId),
                uploaded
            ];

            updateDocuments(updatedDocs);

            toast({
                title: 'Upload Successful',
                description: `${file.name} uploaded successfully`
            });
        } catch (err) {
            toast({
                title: 'Upload Failed',
                description: 'Please try again',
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
        <div className="h-full animate-fade-in">
            <h2 className="official-heading mb-4">Required Documents</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {REQUIRED_DOCUMENTS.map(doc => {
                    const uploaded = getDoc(doc.id);
                    const isUploading = uploading[doc.id];

                    return (
                        <div key={doc.id} className="form-section p-4 border rounded">
                            <div className="flex justify-between mb-2">
                                <div>
                                    <h4 className="font-semibold text-sm">{doc.name}</h4>
                                    <p className="text-xs text-muted-foreground">
                                        {doc.description}
                                    </p>
                                </div>
                                {uploaded && <CheckCircle className="text-green-500" />}
                            </div>

                            {uploaded ? (
                                <div className="flex justify-between items-center bg-muted p-2 rounded text-xs">
                                    <span className="truncate">{uploaded.name}</span>
                                    <button onClick={() => removeDocument(doc.id)}>
                                        <X size={14} />
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <input
                                        type="file"
                                        id={`file-${doc.id}`}
                                        className="hidden"
                                        accept=".pdf,.jpg,.jpeg,.png"
                                        onChange={(e) => handleFileChange(doc.id, e)}
                                        disabled={isUploading}
                                    />

                                    <label
                                        htmlFor={`file-${doc.id}`}
                                        className="flex items-center justify-center gap-2 border-2 border-dashed py-2 rounded cursor-pointer hover:bg-accent/30"
                                    >
                                        {isUploading ? (
                                            <span className="text-sm">Uploading...</span>
                                        ) : (
                                            <>
                                                <Upload size={16} />
                                                <span className="text-sm">Upload File</span>
                                            </>
                                        )}
                                    </label>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

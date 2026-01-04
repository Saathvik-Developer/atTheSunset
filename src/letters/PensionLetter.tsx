import React from 'react';
import { FormData } from '@/context/FormContext';
import { formatDate } from '@/utils/validators';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Printer } from 'lucide-react';

interface PensionLetterProps {
  formData: FormData;
  onBack: () => void;
}

export function PensionLetter({ formData, onBack }: PensionLetterProps) {
  const { veteranDetails, spouseDetails, dependants } = formData;
  const claimantType = veteranDetails.claimantType;
  
  // Get claimant information based on type
  const getClaimantInfo = () => {
    if (claimantType === 'SPOUSE' || !claimantType) {
      return {
        name: spouseDetails.fullName,
        address: spouseDetails.residentialAddress,
        salutation: 'Respected Madam/Sir,'
      };
    }
    
    const claimantDependant = dependants.find(
      (d) => (d.relationship || '').toUpperCase() === claimantType
    );
    
    return {
      name: claimantDependant?.fullName || '',
      address: claimantDependant?.residentialAddress || claimantDependant?.address || '',
      salutation: 'Respected Madam/Sir,'
    };
  };
  
  const claimant = getClaimantInfo();
  const today = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="h-full">
      <div className="no-print mb-4 flex items-center gap-4">
        <Button variant="secondary" onClick={onBack} className="gap-2">
          <ArrowLeft className="w-4 h-4" />
          Back to Review
        </Button>
        <Button variant="gold" onClick={handlePrint} className="gap-2">
          <Printer className="w-4 h-4" />
          Print Letter
        </Button>
      </div>

      <div className="bg-card border border-border shadow-sm p-8 max-w-4xl mx-auto letter-content">
        {/* Letterhead */}
        <div className="text-center border-b-2 border-primary pb-4 mb-6">
          <p className="text-xs uppercase tracking-widest text-muted-foreground">
            Government of India
          </p>
          <h1 className="font-heading text-xl font-bold text-primary mt-1">
            MINISTRY OF DEFENCE
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Indian Air Force • Directorate of Air Veterans
          </p>
        </div>

        {/* Reference & Date */}
        <div className="flex justify-between text-sm mb-8">
          <div>
            <p><span className="font-semibold">Ref No:</span> IAF/PPD/{veteranDetails.ppdNumber}/{new Date().getFullYear()}</p>
            <p><span className="font-semibold">Service No:</span> {veteranDetails.serviceNumber} ({veteranDetails.checkSuffix})</p>
          </div>
          <div className="text-right">
            <p><span className="font-semibold">Date:</span> {today}</p>
          </div>
        </div>

        {/* Subject */}
        <div className="mb-6">
          <p className="font-semibold">Subject: Intimation of Pension Benefits — Posthumous Settlement</p>
        </div>

        {/* Salutation */}
        <div className="mb-4">
          <p>To,</p>
          <p className="font-semibold mt-2">{claimant.name}</p>
          <p className="whitespace-pre-line text-sm">{claimant.address}</p>
        </div>

        {/* Body */}
        <div className="space-y-4 text-sm leading-relaxed text-justify">
          <p>{claimant.salutation}</p>

          <p>
            Reference is invited to the sad demise of{' '}
            <span className="font-semibold">
              {veteranDetails.firstName} {veteranDetails.middleName} {veteranDetails.surname}
            </span>
            , Service Number <span className="font-semibold">{veteranDetails.serviceNumber} ({veteranDetails.checkSuffix})</span>,
            who passed away on <span className="font-semibold">{formatDate(veteranDetails.dateOfDeath)}</span>.
          </p>

          <p>
            The Indian Air Force expresses its deepest condolences on the passing of the veteran who served the nation
            with distinction and honour. The service and sacrifice of the deceased shall forever be remembered
            by the Indian Air Force fraternity.
          </p>

          <p>
            This is to inform you that the pension benefits and family entitlements due to the legal heir(s)
            of the late veteran are being processed by this office. Kindly ensure that all requisite documents
            as per the enclosed checklist are submitted at the earliest for expeditious processing of the claim.
          </p>

          <p>
            For any queries or assistance, you may contact the undersigned officer or the nearest Air Force
            Records Office during working hours.
          </p>
        </div>

        {/* Closing */}
        <div className="mt-8 text-sm">
          <p>Yours faithfully,</p>
          <div className="mt-12">
            <div className="border-t border-foreground/20 w-48 pt-2">
              <p className="font-semibold">(Authorised Signatory)</p>
              <p className="text-xs text-muted-foreground">For Director of Air Veterans</p>
              <p className="text-xs text-muted-foreground">Indian Air Force</p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 pt-4 border-t border-border text-xs text-muted-foreground">
          <p>This is a computer-generated document. No signature is required for internal processing.</p>
          <p>PPD Reference: {veteranDetails.ppdNumber}</p>
        </div>
      </div>
    </div>
  );
}

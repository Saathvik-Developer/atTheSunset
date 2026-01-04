import React from 'react';
import { FormData } from '@/context/FormContext';
import { formatDate } from '@/utils/validators';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Printer } from 'lucide-react';

interface BankLetterProps {
  formData: FormData;
  onBack: () => void;
}

export function BankLetter({ formData, onBack }: BankLetterProps) {
  const { veteranDetails, spouseDetails, bankDetails, dependants } = formData;
  const claimantType = veteranDetails.claimantType;
  
  // Get claimant information based on type
  const getClaimantInfo = () => {
    if (claimantType === 'SPOUSE' || !claimantType) {
      return {
        name: spouseDetails.fullName,
        relationship: 'legal spouse'
      };
    }
    
    const claimantDependant = dependants.find(
      (d) => (d.relationship || '').toUpperCase() === claimantType
    );
    
    return {
      name: claimantDependant?.fullName || '',
      relationship: claimantType === 'SON' ? 'legal son' : 'legal daughter'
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
            <p><span className="font-semibold">Ref No:</span> IAF/BNK/{veteranDetails.ppdNumber}/{new Date().getFullYear()}</p>
            <p><span className="font-semibold">Service No:</span> {veteranDetails.serviceNumber} ({veteranDetails.checkSuffix})</p>
          </div>
          <div className="text-right">
            <p><span className="font-semibold">Date:</span> {today}</p>
          </div>
        </div>

        {/* To Bank */}
        <div className="mb-6">
          <p>To,</p>
          <p className="font-semibold mt-2">The Branch Manager</p>
          <p className="font-semibold">{bankDetails.bankName}</p>
          <p>{bankDetails.branch} Branch</p>
        </div>

        {/* Subject */}
        <div className="mb-6">
          <p className="font-semibold">Subject: Intimation of Bank Account for Pension Credit — Family Benefit Settlement</p>
        </div>

        {/* Body */}
        <div className="space-y-4 text-sm leading-relaxed text-justify">
          <p>Respected Sir/Madam,</p>

<p>
            This is to certify that <span className="font-semibold">{claimant.name}</span> is
            {claimant.relationship} of late{' '}
            <span className="font-semibold">
              {veteranDetails.firstName} {veteranDetails.middleName} {veteranDetails.surname}
            </span>
            , Service Number <span className="font-semibold">{veteranDetails.serviceNumber} ({veteranDetails.checkSuffix})</span>,
            who served in the Indian Air Force and passed away on{' '}
            <span className="font-semibold">{formatDate(veteranDetails.dateOfDeath)}</span>.
          </p>

          <p>
            It is requested that the following bank account be registered for credit of pension and
            family benefits due to the above-mentioned beneficiary:
          </p>

          {/* Bank Details Table */}
          <div className="border border-border my-6">
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-b border-border">
                  <td className="py-2 px-4 bg-muted font-semibold w-1/3">Account Holder Name</td>
                  <td className="py-2 px-4">{bankDetails.accountHolderName}</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-2 px-4 bg-muted font-semibold">Bank Name</td>
                  <td className="py-2 px-4">{bankDetails.bankName}</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-2 px-4 bg-muted font-semibold">Branch</td>
                  <td className="py-2 px-4">{bankDetails.branch}</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-2 px-4 bg-muted font-semibold">Account Number</td>
                  <td className="py-2 px-4 font-mono">{bankDetails.accountNumber}</td>
                </tr>
                <tr className="border-b border-border">
                  <td className="py-2 px-4 bg-muted font-semibold">IFSC Code</td>
                  <td className="py-2 px-4 font-mono">{bankDetails.ifscCode}</td>
                </tr>
                <tr>
                  <td className="py-2 px-4 bg-muted font-semibold">Account Type</td>
                  <td className="py-2 px-4">{bankDetails.accountType}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p>
            Kindly acknowledge receipt of this letter and confirm the activation of the account
            for pension credits. Your cooperation in this matter is highly appreciated.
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

        {/* Copy To */}
        <div className="mt-8 pt-4 border-t border-border text-xs">
          <p className="font-semibold mb-1">Copy to:</p>
          <ol className="list-decimal list-inside text-muted-foreground">
            <li>{claimant.name} — For information and records</li>
            <li>Office file</li>
          </ol>
        </div>

        {/* Footer */}
        <div className="mt-4 pt-4 border-t border-border text-xs text-muted-foreground">
          <p>This is a computer-generated document. No signature is required for internal processing.</p>
          <p>PPD Reference: {veteranDetails.ppdNumber}</p>
        </div>
      </div>
    </div>
  );
}

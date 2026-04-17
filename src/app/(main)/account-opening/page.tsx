'use client';

import { useEffect } from 'react';
import { toast } from 'react-hot-toast';
import TabBar from './TopBar';
// import StepIndicator from './StepIndicator';
import BankSelector from './BankSelector';
import AccountTypeSelector from './AccountTypeSelector';
import CustomerDetailsForm from './CustomerDetailsForm';
import PrintOptions from './PrintOption';
import LiveFormPreview from './LiveFormPreview';
import ConfirmPrint from './ConfirmPrint';
import FormHistory from './FormHistory';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import {
  createApplication,
  resetSubmitState,
  setActiveTab,
  setSelectedBank,
  setSelectedType,
  setStep,
  updateFormField,
} from '@/redux/slices/accountOpeningSlice';

export default function AccountFormPage() {
  const dispatch = useAppDispatch();

  const {
    activeTab,
    step,
    selectedBank,
    selectedBankId,
    selectedType,
    formData,
    submitLoading,
    submitError,
    submitSuccess,
  } = useAppSelector((state) => state.accountOpening);

  const walletBalance = 485;

  useEffect(() => {
    if (submitSuccess) {
      toast.success(submitSuccess);
      dispatch(resetSubmitState());
    }
  }, [submitSuccess, dispatch]);

  useEffect(() => {
    if (submitError) {
      toast.error(submitError);
      dispatch(resetSubmitState());
    }
  }, [submitError, dispatch]);

  const validateForm = () => {
    if (!formData.customer_id) return 'Customer ID is required';
    if (!selectedBankId) return 'Bank is required';
    if (!formData.account_type) return 'Account type is required';
    if (!formData.full_name.trim()) return 'Full name is required';
    if (!formData.father_name.trim()) return 'Father / Husband name is required';
    if (!formData.dob) return 'Date of birth is required';
    if (!formData.gender) return 'Gender is required';
    if (!formData.mobile.trim()) return 'Mobile number is required';
    if (!formData.address.trim()) return 'Address is required';
    if (!formData.city.trim()) return 'City is required';
    if (!formData.state.trim()) return 'State is required';
    if (!formData.pin.trim()) return 'PIN code is required';
    if (!formData.aadhaar.trim()) return 'Aadhaar is required';
    if (!formData.nominee_name.trim()) return 'Nominee name is required';
    if (!formData.nominee_relation.trim()) return 'Nominee relation is required';
    return null;
  };

  const handlePreviewForm = async () => {
    const error = validateForm();

    if (error) {
      toast.error(error);
      return;
    }

    try {
      await dispatch(
        createApplication({
          ...formData,
          bank_id: selectedBankId,
        })
      ).unwrap();

      dispatch(setStep(3));
    } catch (error) {}
  };

  const handleConfirm = async () => {
    const charge = formData.include_passbook ? 13 : 10;
    toast.success(`Form PDF generated! ₹${charge} deducted. Wallet: ₹${walletBalance - charge}`);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-extrabold text-gray-900 tracking-[-0.5px]">
          📋 Account Opening Form
        </h1>
        <p className="text-[13px] text-gray-400 mt-1">
          Fill bank account opening form details and print pre-filled PDF
        </p>
      </div>

      <TabBar activeTab={activeTab} onChange={(tab) => dispatch(setActiveTab(tab))} />

      {activeTab === 'new' && (
        <div>
          {/* <StepIndicator currentStep={step} /> */}

          {step === 1 && (
            <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-gray-100">
                <h3 className="text-[14px] font-bold text-gray-800">
                  🏦 Step 1 — Select Bank & Form Type
                </h3>
              </div>

              <div className="p-5">
                <BankSelector
                  selected={selectedBank}
                  onSelect={(bankName: string, bankId: number) =>
                    dispatch(setSelectedBank({ bankName, bankId }))
                  }
                />

                <AccountTypeSelector
                  selected={selectedType}
                  onSelect={(label: string, value: string) =>
                    dispatch(setSelectedType({ label, value }))
                  }
                />

                <div className="flex justify-end mt-2">
                  <button
                    onClick={() => dispatch(setStep(2))}
                    className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-[13px] font-bold transition-all"
                  >
                    Next: Fill Details →
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-[1fr_340px] gap-5 items-start">
              <div className="space-y-4">
                <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="text-[14px] font-bold text-gray-800">
                      👤 Customer / Applicant Details
                    </h3>
                    <button className="px-3 py-1.5 border border-gray-200 rounded-lg text-[11px] font-semibold text-gray-600 hover:bg-gray-50">
                      Load Existing
                    </button>
                  </div>

                  <div className="p-5">
                    <CustomerDetailsForm />
                  </div>
                </div>

                <PrintOptions
                  includePassbook={formData.include_passbook}
                  onToggle={(value: boolean) =>
                    dispatch(updateFormField({ field: 'include_passbook', value }))
                  }
                />

                <div className="flex justify-between flex-wrap gap-3">
                  <button
                    onClick={() => dispatch(setStep(1))}
                    className="px-5 py-2.5 border-[1.5px] border-gray-300 rounded-lg text-[13px] font-bold text-gray-600 hover:bg-gray-50 transition-all"
                  >
                    ← Back to Bank Selection
                  </button>

                  <button
                    onClick={handlePreviewForm}
                    disabled={submitLoading}
                    className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:opacity-60 disabled:cursor-not-allowed text-white rounded-lg text-[13px] font-bold transition-all"
                  >
                    {submitLoading ? 'Saving...' : 'Preview Form →'}
                  </button>
                </div>
              </div>

              <LiveFormPreview />
            </div>
          )}

          {step === 3 && (
            <ConfirmPrint
              bank={selectedBank}
              accountType={selectedType}
              customerName={formData.full_name}
              includePassbook={formData.include_passbook}
              walletBalance={walletBalance}
              onBack={() => dispatch(setStep(2))}
              onConfirm={handleConfirm}
              loading={submitLoading}
            />
          )}
        </div>
      )}

      {activeTab === 'history' && <FormHistory />}
    </div>
  );
}
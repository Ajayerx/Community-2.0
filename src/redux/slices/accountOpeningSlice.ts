import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import axios from 'axios';

export interface AccountOpeningFormData {
  customer_id: number | 22;
  bank_id: number | null;
  branch_id: number | null;
  account_type: string;
  full_name: string;
  father_name: string;
  dob: string;
  gender: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pin: string;
  aadhaar: string;
  pan: string;
  occupation: string;
  income: string;
  nominee_name: string;
  nominee_relation: string;
  nominee_dob: string;
  nominee_mobile: string;
  include_passbook: boolean;
  status: string;
  photo_url: string;
  signature_url: string;
}

interface ApplicationResponse {
  success: boolean;
  message: string;
  data: {
    id: number;
    customer_id: number;
    bank_id: number;
    branch_id: number | null;
    account_type: string;
    full_name: string;
    status: string;
    created_at: string;
  };
}

interface AccountOpeningState {
  step: number;
  activeTab: 'new' | 'history';
  selectedBank: string;
  selectedBankId: number | null;
  selectedType: string;
  formData: AccountOpeningFormData;
  submitLoading: boolean;
  submitError: string | null;
  submitSuccess: string | null;
  applicationId: number | null;
}

const initialState: AccountOpeningState = {
  step: 1,
  activeTab: 'new',
  selectedBank: 'State Bank of India',
  selectedBankId: 2,
  selectedType: 'Savings Account',
  formData: {
    customer_id: 22,
    bank_id: 2,
    branch_id: null,
    account_type: 'savings',
    full_name: '',
    father_name: '',
    dob: '',
    gender: '',
    mobile: '',
    email: '',
    address: '',
    city: '',
    state: 'Uttar Pradesh',
    pin: '',
    aadhaar: '',
    pan: '',
    occupation: '',
    income: '',
    nominee_name: '',
    nominee_relation: '',
    nominee_dob: '',
    nominee_mobile: '',
    include_passbook: false,
    status: 'draft',
    photo_url: '',
    signature_url: '',
  },
  submitLoading: false,
  submitError: null,
  submitSuccess: null,
  applicationId: null,
};

const normalizePayload = (formData: AccountOpeningFormData) => ({
  ...formData,
  customer_id: formData.customer_id ? Number(formData.customer_id) : null,
  bank_id: formData.bank_id ? Number(formData.bank_id) : null,
  branch_id: formData.branch_id ? Number(formData.branch_id) : null,
  account_type: formData.account_type || 'savings',
  email: formData.email?.trim() || null,
  pan: formData.pan?.trim() || null,
  occupation: formData.occupation?.trim() || null,
  income: formData.income?.trim() || null,
  nominee_dob: formData.nominee_dob || null,
  nominee_mobile: formData.nominee_mobile?.trim() || null,
  photo_url: formData.photo_url?.trim() || null,
  signature_url: formData.signature_url?.trim() || null,
});

export const createApplication = createAsyncThunk<
  ApplicationResponse,
  AccountOpeningFormData,
  { rejectValue: string }
>(
  'accountOpening/createApplication',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        '/api/csp/applications',
        normalizePayload(payload),
        {
          headers: {
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message || 'Failed to create application'
      );
    }
  }
);

const accountOpeningSlice = createSlice({
  name: 'accountOpening',
  initialState,
  reducers: {
    setActiveTab: (state, action: PayloadAction<'new' | 'history'>) => {
      state.activeTab = action.payload;
    },

    setStep: (state, action: PayloadAction<number>) => {
      state.step = action.payload;
    },

    setSelectedBank: (
      state,
      action: PayloadAction<{ bankName: string; bankId: number | null }>
    ) => {
      state.selectedBank = action.payload.bankName;
      state.selectedBankId = action.payload.bankId;
      state.formData.bank_id = action.payload.bankId;
    },

    setSelectedType: (
      state,
      action: PayloadAction<{ label: string; value: string }>
    ) => {
      state.selectedType = action.payload.label;
      state.formData.account_type = action.payload.value;
    },

    updateFormField: (
      state,
      action: PayloadAction<{
        field: keyof AccountOpeningFormData;
        value: string | number | boolean | null;
      }>
    ) => {
      const { field, value } = action.payload;
      (state.formData[field] as string | number | boolean | null) = value;
    },

    setCustomerId: (state, action: PayloadAction<number | null>) => {
      state.formData.customer_id = action.payload;
    },

    setIncludePassbook: (state, action: PayloadAction<boolean>) => {
      state.formData.include_passbook = action.payload;
    },

    resetSubmitState: (state) => {
      state.submitError = null;
      state.submitSuccess = null;
    },

    resetForm: (state) => {
      state.formData = {
        ...initialState.formData,
        bank_id: state.selectedBankId,
        account_type: state.formData.account_type || 'savings',
      };
      state.step = 1;
      state.submitError = null;
      state.submitSuccess = null;
      state.applicationId = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createApplication.pending, (state) => {
        state.submitLoading = true;
        state.submitError = null;
        state.submitSuccess = null;
      })
      .addCase(createApplication.fulfilled, (state, action) => {
        state.submitLoading = false;
        state.submitSuccess = action.payload.message;
        state.applicationId = action.payload.data?.id ?? null;
      })
      .addCase(createApplication.rejected, (state, action) => {
        state.submitLoading = false;
        state.submitError = action.payload || 'Failed to create application';
      });
  },
});

export const {
  setActiveTab,
  setStep,
  setSelectedBank,
  setSelectedType,
  updateFormField,
  setCustomerId,
  setIncludePassbook,
  resetSubmitState,
  resetForm,
} = accountOpeningSlice.actions;

export default accountOpeningSlice.reducer;
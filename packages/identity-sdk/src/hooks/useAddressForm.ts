import { useReducer } from 'react';
import { ADDRESS_FIELD_NAMES } from '../core/types';
import type { Address, AddressField } from '../core/types';

export interface UseAddressFormOptions {
  defaultValues?: Partial<Address>;
}

interface AddressState {
  values: Address;
  errors: Partial<Record<AddressField, string>>;
  touched: Partial<Record<AddressField, boolean>>;
}

type AddressAction =
  | { type: 'SET_FIELD'; field: AddressField; value: string }
  | { type: 'BLUR_FIELD'; field: AddressField }
  | { type: 'TOUCH_ALL' }
  | { type: 'SET_ERRORS'; errors: Partial<Record<AddressField, string>> }
  | { type: 'SUBMIT'; errors: Partial<Record<AddressField, string>> }
  | { type: 'RESET'; values: Partial<Address> | undefined };

const REQUIRED_ERROR = 'This field is required';

const EMPTY_VALUES: Address = {
  street: '',
  city: '',
  state: '',
  country: '',
  postalCode: '',
};

function createInitialState(defaultValues?: Partial<Address>): AddressState {
  return {
    values: { ...EMPTY_VALUES, ...defaultValues },
    errors: {},
    touched: {},
  };
}

const ALL_TOUCHED = Object.fromEntries(ADDRESS_FIELD_NAMES.map((f) => [f, true])) as Record<
  AddressField,
  boolean
>;

function getValidationErrors(values: Address): Partial<Record<AddressField, string>> {
  const errors: Partial<Record<AddressField, string>> = {};
  for (const field of ADDRESS_FIELD_NAMES) {
    if (!values[field].trim()) {
      errors[field] = REQUIRED_ERROR;
    }
  }
  return errors;
}

function addressReducer(state: AddressState, action: AddressAction): AddressState {
  switch (action.type) {
    case 'SET_FIELD': {
      const newValues: Address = { ...state.values, [action.field]: action.value };
      const fieldError = newValues[action.field].trim() ? undefined : REQUIRED_ERROR;
      return {
        ...state,
        values: newValues,
        errors: { ...state.errors, [action.field]: fieldError },
      };
    }
    case 'BLUR_FIELD': {
      const trimmed = state.values[action.field].trim();
      const fieldError = trimmed ? undefined : REQUIRED_ERROR;
      return {
        ...state,
        values: { ...state.values, [action.field]: trimmed },
        errors: { ...state.errors, [action.field]: fieldError },
        touched: { ...state.touched, [action.field]: true },
      };
    }
    case 'TOUCH_ALL':
      return { ...state, touched: ALL_TOUCHED };
    case 'SET_ERRORS':
      return { ...state, errors: action.errors };
    case 'SUBMIT':
      return { ...state, touched: ALL_TOUCHED, errors: action.errors };
    case 'RESET':
      return createInitialState(action.values);
    default:
      return state;
  }
}

/**
 * Headless hook for a five-field address form with validation and touch tracking.
 *
 * isValid is derived directly from current values — never from errors display state.
 * reset() restores to the initial defaultValues. Pass nextValues to override.
 */
export function useAddressForm({ defaultValues }: UseAddressFormOptions = {}) {
  const [state, dispatch] = useReducer(addressReducer, createInitialState(defaultValues));

  const isValid = Object.keys(getValidationErrors(state.values)).length === 0;

  const getValues = (): Address => ({
    street: state.values.street.trim(),
    city: state.values.city.trim(),
    state: state.values.state.trim(),
    country: state.values.country.trim(),
    postalCode: state.values.postalCode.trim(),
  });

  const validateSync = (): boolean => {
    const errors = getValidationErrors(state.values);
    dispatch({ type: 'SET_ERRORS', errors });
    return Object.keys(errors).length === 0;
  };

  /**
   * Convenience submit helper: touches all fields, stores validation errors, and
   * returns the validity result with trimmed values in one call.
   */
  const submitSync = (): { isValid: boolean; values: Address } => {
    const errors = getValidationErrors(state.values);

    dispatch({ type: 'SUBMIT', errors });

    return { isValid: Object.keys(errors).length === 0, values: getValues() };
  };

  return {
    values: state.values,
    errors: state.errors,
    touched: state.touched,
    isValid,

    setField: (field: AddressField, value: string) => dispatch({ type: 'SET_FIELD', field, value }),

    blurField: (field: AddressField) => dispatch({ type: 'BLUR_FIELD', field }),

    touchAll: () => dispatch({ type: 'TOUCH_ALL' }),

    validateSync,
    submitSync,
    getValues,

    reset: (nextValues?: Partial<Address>) =>
      dispatch({ type: 'RESET', values: nextValues ?? defaultValues }),
  };
}

import './styles/tokens.css';
import './styles/common.css';

export { SelfieCapture } from './components/SelfieCapture';
export { PhoneInput } from './components/PhoneInput';
export { AddressForm } from './components/AddressForm';

export { useSelfieCapture } from './hooks/useSelfieCapture';
export { usePhoneInput } from './hooks/usePhoneInput';
export { useAddressForm } from './hooks/useAddressForm';

export type { UseSelfieCaptureOptions } from './hooks/useSelfieCapture';
export type { UsePhoneInputOptions } from './hooks/usePhoneInput';
export type { UseAddressFormOptions } from './hooks/useAddressForm';

export { getIdentityData } from './core/getIdentityData';
export { isCameraSupported } from './utils/cameraStream';

export type {
  IdentityData,
  VerificationStatus,
  Address,
  AddressField,
  CameraError,
  SelfieCaptureProps,
  PhoneInputProps,
  AddressFormProps,
  CountryCode,
} from './core/types';

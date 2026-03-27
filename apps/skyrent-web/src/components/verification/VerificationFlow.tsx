import { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SelfieCapture, PhoneInput, AddressForm, getIdentityData } from '@skyrent/identity-sdk';
import type { Address, IdentityData, CountryCode } from '@skyrent/identity-sdk';
import {
  Check,
  AlertCircle,
  Loader2,
  CheckCircle2,
  XCircle,
  Phone,
  MapPin,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import styles from './VerificationFlow.module.css';

type Step = 'selfie' | 'phone' | 'address' | 'verifying' | 'result' | 'error';

interface VerificationFlowProps {
  onComplete: (result: IdentityData) => void;
}

const DATA_STEPS = ['selfie', 'phone', 'address'] as const;
const STEP_LABELS = ['Selfie', 'Phone', 'Address'];

export function VerificationFlow({ onComplete }: VerificationFlowProps) {
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>('selfie');
  const [selfie, setSelfie] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [rawPhone, setRawPhone] = useState('');
  const [phoneCountry, setPhoneCountry] = useState<CountryCode>('US');
  const [phoneValid, setPhoneValid] = useState(false);
  const [address, setAddress] = useState<Address | null>(null);
  const [result, setResult] = useState<IdentityData | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);

  const handleVerify = async (freshAddress: Address) => {
    if (isVerifying) return;
    setAddress(freshAddress);
    setIsVerifying(true);
    setStep('verifying');
    try {
      const data = await getIdentityData({ selfie, phone, address: freshAddress });
      setResult(data);
      setStep('result');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unexpected error during verification.';
      setVerifyError(message);
      setStep('error');
    } finally {
      setIsVerifying(false);
    }
  };

  const handleRetry = () => {
    setResult(null);
    setStep('selfie');
    setSelfie(null);
    setPhone('');
    setRawPhone('');
    setPhoneCountry('US');
    setPhoneValid(false);
    setAddress(null);
    setVerifyError(null);
  };

  const stepIndex = DATA_STEPS.indexOf(step as (typeof DATA_STEPS)[number]);
  const currentIndex = stepIndex === -1 ? DATA_STEPS.length : stepIndex;

  if (step === 'error') {
    return (
      <div className={styles.errorScreen}>
        <div className={styles.errorIcon}>
          <AlertCircle size={28} />
        </div>
        <h2 className={styles.errorHeading}>Something went wrong</h2>
        <p className={styles.errorMessage}>
          {verifyError ?? 'An unexpected error occurred. Please try again.'}
        </p>
        <button onClick={handleRetry} className={styles.btnNextFull}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      {!['verifying', 'result'].includes(step) && (
        <div role="list" aria-label="Verification steps" className={styles.stepIndicator}>
          {DATA_STEPS.map((s, i) => {
            const isDone = currentIndex > i;
            const isActive = currentIndex === i;
            const circleClass = [
              styles.stepCircle,
              isDone
                ? styles.stepCircleDone
                : isActive
                  ? styles.stepCircleActive
                  : styles.stepCircleUpcoming,
            ].join(' ');
            return (
              <Fragment key={s}>
                <div
                  role="listitem"
                  aria-current={step === s ? 'step' : undefined}
                  className={circleClass}
                  title={STEP_LABELS[i]}
                >
                  {isDone ? <Check size={14} strokeWidth={3} /> : i + 1}
                </div>
                {i < DATA_STEPS.length - 1 && (
                  <div
                    className={[styles.stepConnector, isDone ? styles.stepConnectorDone : '']
                      .filter(Boolean)
                      .join(' ')}
                  />
                )}
              </Fragment>
            );
          })}
        </div>
      )}

      {step === 'selfie' && (
        <div>
          <h2 className={styles.stepHeading}>Step 1: Take a Selfie</h2>
          <p className={styles.stepSubtext}>
            We need a clear photo of your face for identity verification.
          </p>
          <SelfieCapture
            onCapture={(base64) => setSelfie(base64)}
            initialCapture={selfie ?? undefined}
            mirrored
          />
          {selfie && (
            <button onClick={() => setStep('phone')} className={styles.btnNextFull}>
              Continue <ChevronRight size={18} />
            </button>
          )}
        </div>
      )}

      {step === 'phone' && (
        <div>
          <h2 className={styles.stepHeading}>Step 2: Phone Number</h2>
          <p className={styles.stepSubtext}>Enter your mobile number in international format.</p>
          <PhoneInput
            onChange={(normalized) => setPhone(normalized)}
            onValidationChange={(valid) => setPhoneValid(valid)}
            onRawChange={(raw) => setRawPhone(raw)}
            onCountryChange={(c) => setPhoneCountry(c)}
            defaultCountry={phoneCountry}
            defaultRawInput={rawPhone}
          />
          <div className={styles.btnRow}>
            <button onClick={() => setStep('selfie')} className={styles.btnBack}>
              <ChevronLeft size={18} /> Back
            </button>
            <button
              onClick={() => setStep('address')}
              disabled={!phoneValid}
              className={styles.btnNext}
            >
              Continue <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {step === 'address' && (
        <div>
          <h2 className={styles.stepHeading}>Step 3: Address</h2>
          <p className={styles.stepSubtext}>Provide your current residential address.</p>
          <button onClick={() => setStep('phone')} className={styles.btnBack}>
            <ChevronLeft size={18} /> Back
          </button>
          <AddressForm onSubmit={handleVerify} defaultValues={address ?? undefined} />
        </div>
      )}

      {step === 'verifying' && (
        <div className={styles.verifyingScreen}>
          <Loader2 size={48} className={styles.spinner} aria-hidden="true" />
          <h2 className={styles.verifyingHeading}>Verifying your identity</h2>
          <p className={styles.verifyingSubtext} aria-live="polite" role="status">
            Verifying your identity. This may take a moment.
          </p>
        </div>
      )}

      {step === 'result' && result && (
        <div>
          <div className={styles.resultHeader}>
            <div
              className={[
                styles.resultStatusIcon,
                result.status === 'verified'
                  ? styles.resultStatusIconVerified
                  : styles.resultStatusIconFailed,
              ].join(' ')}
            >
              {result.status === 'verified' ? <CheckCircle2 size={28} /> : <XCircle size={28} />}
            </div>
            <h2
              className={[
                styles.resultHeading,
                result.status === 'verified'
                  ? styles.resultHeadingVerified
                  : styles.resultHeadingFailed,
              ].join(' ')}
            >
              {result.status === 'verified' ? 'Identity Verified' : 'Verification Failed'}
            </h2>
            <p className={styles.resultScore}>
              Identity score: <strong>{result.score}/100</strong>
            </p>
          </div>

          <div className={styles.identityCard}>
            {result.selfieUrl && (
              <img
                src={result.selfieUrl}
                alt="Verification selfie"
                className={[
                  styles.selfieAvatar,
                  result.status === 'verified' ? styles.selfieVerified : styles.selfieFailed,
                ].join(' ')}
              />
            )}
            <div className={styles.identityDetails}>
              <div>
                <div className={styles.identityFieldLabel}>
                  <Phone size={11} aria-hidden="true" /> Phone
                </div>
                <p className={styles.identityFieldValue}>{result.phone || '—'}</p>
              </div>
              <div>
                <div className={styles.identityFieldLabel}>
                  <MapPin size={11} aria-hidden="true" /> Address
                </div>
                <p className={styles.identityFieldValue}>
                  {result.address.street}
                  <br />
                  {result.address.city}, {result.address.state} {result.address.postalCode}
                  <br />
                  {result.address.country}
                </p>
              </div>
            </div>
          </div>

          {result.status === 'verified' ? (
            <button onClick={() => onComplete(result)} className={styles.btnProceed}>
              Proceed to Checkout <ChevronRight size={18} />
            </button>
          ) : (
            <div className={styles.btnRow}>
              <button onClick={handleRetry} className={styles.btnNext}>
                Try Again
              </button>
              <button onClick={() => navigate('/')} className={styles.btnExit}>
                Exit
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

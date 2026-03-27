import { useEffect, useState } from 'react';
import { useSelfieCapture } from '../../hooks/useSelfieCapture';
import { useCallbackRef } from '../../utils/callbackRef';
import type { SelfieCaptureProps } from '../../core/types';
import styles from './SelfieCapture.module.css';

export function SelfieCapture({
  onCapture,
  onError,
  facingMode,
  className,
  mirrored,
  initialCapture,
}: SelfieCaptureProps) {
  const { videoRef, canvasRef, capturedImage, isStreaming, error, startCamera, capture, retake } =
    useSelfieCapture({ facingMode, initialCapture });

  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const isVideoReady = isStreaming && isVideoLoaded;
  const mirrorStyle = mirrored ? { transform: 'scaleX(-1)' } : undefined;

  const onCaptureRef = useCallbackRef(onCapture);
  const onErrorRef = useCallbackRef(onError);

  const handleRetake = () => {
    setIsVideoLoaded(false);
    retake();
  };

  useEffect(() => {
    if (capturedImage) onCaptureRef.current(capturedImage);
  }, [capturedImage, onCaptureRef]);

  useEffect(() => {
    if (error) onErrorRef.current?.(error);
  }, [error, onErrorRef]);

  return (
    <div className={`${styles.container} ${className ?? ''}`}>
      {error && (
        <div className={styles.error} role="alert">
          <p>{error.message}</p>
          {error.type === 'permission_denied' && (
            <p className={styles.errorHint}>
              Open your browser&apos;s site settings, re-enable camera access, then click Retry.
            </p>
          )}
          {error.type === 'not_supported' && (
            <p className={styles.errorHint}>
              Camera access requires a modern browser (Chrome, Firefox, Safari) and an HTTPS
              connection.
            </p>
          )}
          {error.type !== 'not_supported' && (
            <button type="button" onClick={startCamera} className="sdk-button">
              Retry
            </button>
          )}
        </div>
      )}

      {!capturedImage && (
        <>
          <div className={styles.videoWrapper} hidden={!!error}>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={styles.video}
              style={mirrorStyle}
              onLoadedMetadata={() => setIsVideoLoaded(true)}
              aria-label="Camera preview"
            />
            <div className={styles.faceGuide} />
            <canvas ref={canvasRef} hidden />
          </div>
          {!error && !isStreaming && (
            <button type="button" onClick={startCamera} className="sdk-button">
              Start Camera
            </button>
          )}
          {!error && isStreaming && (
            <>
              <p className={styles.guidance}>
                Center your face in the oval · Good lighting helps · Hold still
              </p>
              <button
                type="button"
                onClick={capture}
                className="sdk-button"
                disabled={!isVideoReady}
                aria-label={isVideoReady ? 'Capture photo' : 'Waiting for camera to be ready'}
              >
                Capture
              </button>
            </>
          )}
        </>
      )}

      {capturedImage && (
        <div className={styles.preview}>
          <img src={capturedImage} alt="Captured selfie" />
          <button type="button" onClick={handleRetake} className="sdk-button">
            Retake
          </button>
        </div>
      )}
    </div>
  );
}

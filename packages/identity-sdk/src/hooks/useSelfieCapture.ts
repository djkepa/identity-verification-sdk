import { useState, useRef, useCallback, useEffect } from 'react';
import { startStream, stopStream, isCameraError } from '../utils/cameraStream';
import type { CameraError } from '../core/types';

/** Options for {@link useSelfieCapture}. */
export interface UseSelfieCaptureOptions {
  /** Camera direction — `'user'` (front) or `'environment'` (rear). Default: `'user'`. */
  facingMode?: 'user' | 'environment';
  /** Pre-populate the hook with an existing base64 selfie image. */
  initialCapture?: string;
}

/**
 * Headless hook for selfie capture — manages camera stream, capture, and retake lifecycle.
 *
 * Attach the returned `videoRef` and `canvasRef` to DOM elements.
 * The camera stream is automatically cleaned up on unmount.
 *
 * **Important:** Keep the `<video>` element mounted at all times (use `hidden` to hide it
 * rather than conditional rendering). If the element is unmounted while an error is shown,
 * `videoRef.current` will be `null` when the user retries and `startCamera` will fail with
 * a `stream_error` even after the user grants permission.
 *
 * @param options - Optional {@link UseSelfieCaptureOptions}.
 * @returns Refs, state, and actions for the selfie capture flow.
 */
export function useSelfieCapture(options?: UseSelfieCaptureOptions) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [capturedImage, setCapturedImage] = useState<string | null>(
    options?.initialCapture ?? null,
  );
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<CameraError | null>(null);

  const facingMode = options?.facingMode ?? 'user';

  const cleanupStream = useCallback(() => {
    if (streamRef.current) {
      stopStream(streamRef.current);
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setIsStreaming(false);
  }, []);

  const startCamera = useCallback(async () => {
    cleanupStream();

    const result = await startStream(facingMode);

    if (isCameraError(result)) {
      setError(result);
      return;
    }

    if (!videoRef.current) {
      stopStream(result);
      setError({
        type: 'stream_error',
        message: 'Video element is not available',
      });
      return;
    }

    streamRef.current = result;
    videoRef.current.srcObject = result;

    try {
      await videoRef.current.play();
      setError(null);
      setIsStreaming(true);
    } catch {
      cleanupStream();
      setError({
        type: 'stream_error',
        message: 'Video playback could not start. Please try again.',
      });
    }
  }, [cleanupStream, facingMode]);

  const capture = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas) return;
    if (!video.videoWidth || !video.videoHeight) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    const base64 = canvas.toDataURL('image/jpeg', 0.8);
    setCapturedImage(base64);
    setError(null);
    cleanupStream();
  }, [cleanupStream]);

  const retake = useCallback(() => {
    setCapturedImage(null);
    startCamera();
  }, [startCamera]);

  useEffect(() => {
    return () => {
      cleanupStream();
    };
  }, [cleanupStream]);

  return {
    videoRef,
    canvasRef,
    capturedImage,
    isStreaming,
    error,
    startCamera,
    capture,
    retake,
  };
}

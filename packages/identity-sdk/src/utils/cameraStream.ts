import type { CameraError } from '../core/types';

/**
 * Checks whether the current browser supports camera access via `getUserMedia`.
 *
 * Camera access requires HTTPS (localhost is exempt). Use this before rendering
 * `SelfieCapture` to provide a graceful fallback.
 *
 * @returns `true` if the browser exposes the `getUserMedia` API.
 */
export function isCameraSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    !!navigator.mediaDevices &&
    typeof navigator.mediaDevices.getUserMedia === 'function'
  );
}

/** Type guard that narrows a `startStream` result to a {@link CameraError}. */
export function isCameraError(result: MediaStream | CameraError): result is CameraError {
  return typeof result === 'object' && result !== null && 'type' in result;
}

/**
 * Requests a camera stream from the browser.
 *
 * @param facingMode - `'user'` for front camera, `'environment'` for rear.
 * @returns A `MediaStream` on success, or a {@link CameraError} on failure.
 */
export async function startStream(
  facingMode: 'user' | 'environment',
): Promise<MediaStream | CameraError> {
  if (!isCameraSupported()) {
    return {
      type: 'not_supported',
      message:
        "Your browser doesn't support camera access. Please use a modern browser over HTTPS.",
    };
  }
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode,
        width: { ideal: 640 },
        height: { ideal: 480 },
      },
    });
  } catch (err) {
    return mapToCameraError(err);
  }
}

/** Stops all tracks on the given `MediaStream`, releasing the camera. */
export function stopStream(stream: MediaStream): void {
  stream.getTracks().forEach((track) => track.stop());
}

/** Maps a caught error (typically a `DOMException`) to a typed {@link CameraError}. */
export function mapToCameraError(err: unknown): CameraError {
  if (err instanceof DOMException) {
    switch (err.name) {
      case 'NotAllowedError':
        return {
          type: 'permission_denied',
          message:
            'Camera access was denied. Please allow camera access in your browser settings and try again.',
        };
      case 'NotFoundError':
        return { type: 'not_found', message: 'No camera was found on this device.' };
      case 'NotReadableError':
        return {
          type: 'not_readable',
          message: 'The camera is in use by another app. Please close other apps and try again.',
        };
      case 'OverconstrainedError':
        return {
          type: 'overconstrained',
          message: "Your camera doesn't support the required settings.",
        };
      default:
        return { type: 'unknown', message: err.message || 'Unknown camera error' };
    }
  }
  return { type: 'unknown', message: 'An unexpected camera error occurred. Please try again.' };
}

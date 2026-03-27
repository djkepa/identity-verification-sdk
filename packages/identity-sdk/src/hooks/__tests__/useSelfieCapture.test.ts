import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSelfieCapture } from '../useSelfieCapture';
import { mapToCameraError, isCameraSupported } from '../../utils/cameraStream';

function makeStream(): MediaStream {
  const track = { stop: vi.fn() } as unknown as MediaStreamTrack;
  return { getTracks: () => [track] } as unknown as MediaStream;
}

function removeGetUserMedia() {
  Object.defineProperty(navigator, 'mediaDevices', {
    value: undefined,
    configurable: true,
    writable: true,
  });
}

function stubGetUserMediaError(name: string) {
  Object.defineProperty(navigator, 'mediaDevices', {
    value: { getUserMedia: vi.fn().mockRejectedValue(new DOMException('err', name)) },
    configurable: true,
    writable: true,
  });
}

describe('isCameraSupported', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    Object.defineProperty(navigator, 'mediaDevices', {
      value: undefined,
      configurable: true,
      writable: true,
    });
  });

  it('returns false when mediaDevices is unavailable', () => {
    removeGetUserMedia();
    expect(isCameraSupported()).toBe(false);
  });

  it('returns true when getUserMedia is available', () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: vi.fn() },
      configurable: true,
      writable: true,
    });
    expect(isCameraSupported()).toBe(true);
  });
});

describe('mapToCameraError', () => {
  it('maps NotAllowedError to permission_denied', () => {
    const err = new DOMException('denied', 'NotAllowedError');
    expect(mapToCameraError(err)).toEqual({
      type: 'permission_denied',
      message:
        'Camera access was denied. Please allow camera access in your browser settings and try again.',
    });
  });

  it('maps NotFoundError to not_found', () => {
    const err = new DOMException('missing', 'NotFoundError');
    expect(mapToCameraError(err)).toEqual({
      type: 'not_found',
      message: 'No camera was found on this device.',
    });
  });

  it('maps NotReadableError to not_readable', () => {
    const err = new DOMException('busy', 'NotReadableError');
    expect(mapToCameraError(err)).toEqual({
      type: 'not_readable',
      message: 'The camera is in use by another app. Please close other apps and try again.',
    });
  });

  it('maps OverconstrainedError to overconstrained', () => {
    const err = new DOMException('bad constraints', 'OverconstrainedError');
    expect(mapToCameraError(err)).toEqual({
      type: 'overconstrained',
      message: "Your camera doesn't support the required settings.",
    });
  });

  it('maps other DOMException to unknown with the original message', () => {
    const err = new DOMException('weird', 'AbortError');
    const result = mapToCameraError(err);
    expect(result.type).toBe('unknown');
    expect(result.message).toBe('weird');
  });

  it('maps non-DOMException to unknown', () => {
    const result = mapToCameraError(new Error('oops'));
    expect(result).toEqual({
      type: 'unknown',
      message: 'An unexpected camera error occurred. Please try again.',
    });
  });
});

describe('useSelfieCapture', () => {
  afterEach(() => {
    vi.restoreAllMocks();

    Object.defineProperty(navigator, 'mediaDevices', {
      value: undefined,
      configurable: true,
      writable: true,
    });
  });

  it('initialises with no capture, no stream, no error', () => {
    const { result } = renderHook(() => useSelfieCapture());
    expect(result.current.capturedImage).toBeNull();
    expect(result.current.isStreaming).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it('pre-populates capturedImage from initialCapture option', () => {
    const { result } = renderHook(() =>
      useSelfieCapture({ initialCapture: 'data:image/jpeg;base64,init' }),
    );
    expect(result.current.capturedImage).toBe('data:image/jpeg;base64,init');
  });

  it('sets not_supported error when getUserMedia is unavailable', async () => {
    removeGetUserMedia();
    const { result } = renderHook(() => useSelfieCapture());

    await act(async () => {
      await result.current.startCamera();
    });

    expect(result.current.error).not.toBeNull();
    expect(result.current.error?.type).toBe('not_supported');
    expect(result.current.isStreaming).toBe(false);
  });

  it('sets permission_denied error when getUserMedia is rejected with NotAllowedError', async () => {
    stubGetUserMediaError('NotAllowedError');
    const { result } = renderHook(() => useSelfieCapture());

    await act(async () => {
      await result.current.startCamera();
    });

    expect(result.current.error?.type).toBe('permission_denied');
    expect(result.current.isStreaming).toBe(false);
  });

  it('sets not_readable error when getUserMedia is rejected with NotReadableError', async () => {
    stubGetUserMediaError('NotReadableError');
    const { result } = renderHook(() => useSelfieCapture());

    await act(async () => {
      await result.current.startCamera();
    });

    expect(result.current.error?.type).toBe('not_readable');
    expect(result.current.isStreaming).toBe(false);
  });

  it('is idempotent — stops the existing stream before opening a new one', async () => {
    const stream1 = makeStream();
    const stream2 = makeStream();
    const getUserMedia = vi.fn().mockResolvedValueOnce(stream1).mockResolvedValueOnce(stream2);

    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia },
      configurable: true,
      writable: true,
    });

    const { result } = renderHook(() => useSelfieCapture());

    await act(async () => {
      await result.current.startCamera();
    });
    await act(async () => {
      await result.current.startCamera();
    });

    const firstTrack = stream1.getTracks()[0];
    expect(firstTrack.stop).toHaveBeenCalledTimes(1);
  });

  it('sets isStreaming to true when camera starts successfully', async () => {
    const stream = makeStream();
    const mockVideo = {
      srcObject: null as unknown,
      play: vi.fn().mockResolvedValue(undefined),
    };

    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: vi.fn().mockResolvedValue(stream) },
      configurable: true,
      writable: true,
    });

    const { result } = renderHook(() => useSelfieCapture());

    // inject mock video element — videoRef is a mutable object, direct assignment is valid
    // @ts-expect-error — intentional ref injection for test
    result.current.videoRef.current = mockVideo;

    await act(async () => {
      await result.current.startCamera();
    });

    expect(result.current.isStreaming).toBe(true);
    expect(result.current.error).toBeNull();
  });

  it('capture() is a no-op when video element is not mounted', () => {
    // renderHook does not mount a real DOM, so videoRef.current is null —
    // capture() must exit cleanly without throwing or updating state.
    const { result } = renderHook(() => useSelfieCapture());

    act(() => {
      result.current.capture();
    });

    expect(result.current.capturedImage).toBeNull();
    expect(result.current.isStreaming).toBe(false);
  });

  it('cleans up the stream on unmount', async () => {
    const stream = makeStream();

    Object.defineProperty(navigator, 'mediaDevices', {
      value: { getUserMedia: vi.fn().mockResolvedValue(stream) },
      configurable: true,
      writable: true,
    });

    const { result, unmount } = renderHook(() => useSelfieCapture());

    // @ts-expect-error — intentional ref injection for test
    result.current.videoRef.current = {
      srcObject: null,
      play: vi.fn().mockResolvedValue(undefined),
    };

    await act(async () => {
      await result.current.startCamera();
    });

    unmount();

    const track = stream.getTracks()[0];
    expect(track.stop).toHaveBeenCalled();
  });

  it('retake() clears capturedImage from initialCapture and attempts to restart', async () => {
    const { result } = renderHook(() =>
      useSelfieCapture({ initialCapture: 'data:image/jpeg;base64,abc' }),
    );

    expect(result.current.capturedImage).toBe('data:image/jpeg;base64,abc');

    await act(async () => {
      await result.current.retake();
    });

    // capturedImage is cleared immediately regardless of whether the new stream succeeds
    expect(result.current.capturedImage).toBeNull();
  });
});

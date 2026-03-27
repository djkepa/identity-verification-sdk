import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SelfieCapture } from '../SelfieCapture';
import * as SelfieCaptureHook from '../../../hooks/useSelfieCapture';
import type { CameraError } from '../../../core/types';

function mockHookError(error: CameraError) {
  vi.spyOn(SelfieCaptureHook, 'useSelfieCapture').mockImplementation(() => ({
    videoRef: { current: null },
    canvasRef: { current: null },
    capturedImage: null,
    isStreaming: false,
    error,
    startCamera: vi.fn(),
    capture: vi.fn(),
    retake: vi.fn(),
  }));
}

describe('SelfieCapture', () => {
  it('renders start button when not streaming', () => {
    render(<SelfieCapture onCapture={() => {}} />);
    expect(screen.getByText(/start camera/i)).toBeInTheDocument();
  });

  it('shows image preview when initialCapture is provided', () => {
    const img = 'data:image/jpeg;base64,abc123';
    render(<SelfieCapture onCapture={() => {}} initialCapture={img} />);
    expect(screen.getByAltText(/captured selfie/i)).toHaveAttribute('src', img);
    expect(screen.getByRole('button', { name: /retake/i })).toBeInTheDocument();
  });

  describe('camera error display', () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('shows error message and retry button on recoverable error', () => {
      mockHookError({ type: 'not_found', message: 'No camera detected on this device.' });
      render(<SelfieCapture onCapture={() => {}} />);
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText(/no camera detected/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /retry/i })).toBeInTheDocument();
    });

    it('does not show a retry button for not_supported errors', () => {
      mockHookError({ type: 'not_supported', message: 'Camera not supported in this browser.' });
      render(<SelfieCapture onCapture={() => {}} />);
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /retry/i })).not.toBeInTheDocument();
    });

    it('keeps video element in DOM when error is shown so retry can attach the stream', () => {
      mockHookError({ type: 'permission_denied', message: 'Camera access was denied.' });
      render(<SelfieCapture onCapture={() => {}} />);
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByLabelText(/camera preview/i)).toBeInTheDocument();
    });
  });
});

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { PhoneInput } from '../PhoneInput';

describe('PhoneInput', () => {
  it('calls onChange with E.164 normalized value when input changes', () => {
    const onChange = vi.fn();

    render(<PhoneInput onChange={onChange} />);

    fireEvent.change(screen.getByPlaceholderText(/phone number/i), {
      target: { value: '2025550100' },
    });

    expect(onChange).toHaveBeenCalledWith(expect.stringMatching(/^\+/));
  });

  it('calls onValidationChange with correct validity', () => {
    const onValidationChange = vi.fn();

    render(<PhoneInput onValidationChange={onValidationChange} />);

    fireEvent.change(screen.getByPlaceholderText(/phone number/i), {
      target: { value: '2025550100' },
    });

    expect(onValidationChange).toHaveBeenCalledWith(true);
  });

  it('shows error message for invalid input', () => {
    render(<PhoneInput />);

    fireEvent.change(screen.getByPlaceholderText(/phone number/i), {
      target: { value: '123' },
    });

    expect(screen.getByText(/invalid phone number/i)).toBeInTheDocument();
  });

  it('updates validation when country changes', () => {
    const onValidationChange = vi.fn();

    render(<PhoneInput onValidationChange={onValidationChange} />);

    fireEvent.change(screen.getByLabelText(/country/i), {
      target: { value: 'GB' },
    });
    fireEvent.change(screen.getByPlaceholderText(/phone number/i), {
      target: { value: '07911123456' },
    });

    expect(onValidationChange).toHaveBeenCalledWith(true);
  });
});

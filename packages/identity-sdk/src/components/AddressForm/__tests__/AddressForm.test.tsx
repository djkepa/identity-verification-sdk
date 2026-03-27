import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { AddressForm } from '../AddressForm';

const FULL_ADDRESS = {
  street: '123 Main St',
  city: 'Springfield',
  state: 'IL',
  country: 'US',
  postalCode: '62701',
};

describe('AddressForm', () => {
  it('renders all five fields', () => {
    render(<AddressForm onSubmit={vi.fn()} />);
    expect(screen.getByLabelText(/street address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/city/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/state/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/country/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/postal/i)).toBeInTheDocument();
  });

  it('submit button is enabled on an empty form', () => {
    render(<AddressForm onSubmit={vi.fn()} />);
    expect(screen.getByRole('button', { name: /submit address/i })).not.toBeDisabled();
  });

  it('shows all error messages when submit is clicked on an empty form', () => {
    render(<AddressForm onSubmit={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /submit address/i }));
    expect(screen.getAllByRole('alert').length).toBe(5);
  });

  it('does not call onSubmit when submit is clicked on an empty form', () => {
    const onSubmit = vi.fn();
    render(<AddressForm onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole('button', { name: /submit address/i }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('calls onSubmit with trimmed values when all fields are valid', () => {
    const onSubmit = vi.fn();
    render(<AddressForm onSubmit={onSubmit} defaultValues={FULL_ADDRESS} />);
    fireEvent.click(screen.getByRole('button', { name: /submit address/i }));
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit).toHaveBeenCalledWith(FULL_ADDRESS);
  });

  it('pre-fills fields from defaultValues', () => {
    render(<AddressForm onSubmit={vi.fn()} defaultValues={FULL_ADDRESS} />);
    expect(screen.getByLabelText<HTMLInputElement>(/street address/i).value).toBe('123 Main St');
    expect(screen.getByLabelText<HTMLInputElement>(/city/i).value).toBe('Springfield');
  });

  it('shows error and marks field invalid on blur when empty', () => {
    render(<AddressForm onSubmit={vi.fn()} />);
    const streetInput = screen.getByLabelText(/street address/i);
    fireEvent.blur(streetInput);
    expect(streetInput).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(/this field is required/i);
  });

  it('clears error when a previously empty field receives a value', () => {
    render(<AddressForm onSubmit={vi.fn()} />);
    const streetInput = screen.getByLabelText(/street address/i);
    fireEvent.blur(streetInput); // trigger error
    fireEvent.change(streetInput, { target: { value: '1 New St' } });
    expect(streetInput).toHaveAttribute('aria-invalid', 'false');
  });
});

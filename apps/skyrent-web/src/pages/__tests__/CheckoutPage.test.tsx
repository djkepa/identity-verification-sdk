import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { CheckoutPage } from '../CheckoutPage';
import { useCartStore } from '../../store/cartStore';
import { verificationSession } from '../../utils/verificationSession';

const VERIFIED_RESULT = {
  selfieUrl: 'data:image/jpeg;base64,abc',
  phone: '+15551234567',
  address: { street: '1 Main St', city: 'SF', state: 'CA', country: 'US', postalCode: '94101' },
  score: 75,
  status: 'verified' as const,
};

function renderWithRouter(locationState?: unknown) {
  return render(
    <MemoryRouter initialEntries={[{ pathname: '/checkout', state: locationState }]}>
      <Routes>
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/verification" element={<div>Verification page</div>} />
        <Route path="/confirmation" element={<div>Confirmation page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CheckoutPage', () => {
  beforeEach(() => {
    useCartStore.setState({
      items: [
        { droneId: 'd1', name: 'Test Drone', pricePerDay: 100, rentalDays: 2, category: 'filming' },
      ],
    });
    verificationSession.clear();
  });

  it('redirects to /verification when no verification result', () => {
    renderWithRouter();
    expect(screen.getByText('Verification page')).toBeInTheDocument();
  });

  it('redirects to /verification when verification status is failed', () => {
    renderWithRouter({ verificationResult: { ...VERIFIED_RESULT, status: 'failed' } });
    expect(screen.getByText('Verification page')).toBeInTheDocument();
  });

  it('renders checkout when verification is passed via location state', () => {
    renderWithRouter({ verificationResult: VERIFIED_RESULT });
    expect(screen.getByText(/identity verified/i)).toBeInTheDocument();
    expect(screen.getByText(/Test Drone/i)).toBeInTheDocument();
  });
});

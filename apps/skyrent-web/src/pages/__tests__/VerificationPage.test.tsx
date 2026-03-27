import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { VerificationPage } from '../VerificationPage';
import { useCartStore } from '../../store/cartStore';

vi.mock('../../components/verification/VerificationFlow', () => ({
  VerificationFlow: ({ onComplete }: { onComplete: (r: unknown) => void }) => (
    <div>
      <span>VerificationFlow</span>
      <button onClick={() => onComplete({})}>complete</button>
    </div>
  ),
}));

function renderWithRouter(initialEntry = '/verification') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/verification" element={<VerificationPage />} />
        <Route path="/cart" element={<div>Cart page</div>} />
        <Route path="/checkout" element={<div>Checkout page</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('VerificationPage', () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it('redirects to /cart when cart is empty', () => {
    renderWithRouter();
    expect(screen.getByText('Cart page')).toBeInTheDocument();
  });

  it('renders verification flow when cart has items', () => {
    useCartStore.setState({
      items: [
        { droneId: 'd1', name: 'Test Drone', pricePerDay: 100, rentalDays: 1, category: 'filming' },
      ],
    });
    renderWithRouter();
    expect(screen.getByText('VerificationFlow')).toBeInTheDocument();
  });
});

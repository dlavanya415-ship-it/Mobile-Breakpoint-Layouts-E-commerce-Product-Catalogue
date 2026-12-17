/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App.tsx';
import { ErrorBoundary } from '../components/ErrorBoundary.tsx';

afterEach(() => {
  cleanup();
});

describe('Storefront UI integration and error handling', () => {
  it('renders 15,000-record storefront, filters categories, and adds items to shopping bag', () => {
    render(<App />);

    expect(screen.getByText(/15,000 Indexed Objects/i)).toBeInTheDocument();

    const lightingTab = screen.getByRole('tab', { name: /Lighting/i });
    fireEvent.click(lightingTab);
    expect(screen.getByRole('heading', { name: /Lighting Collection/i })).toBeInTheDocument();

    const addButtons = screen.getAllByRole('button', { name: /^Add .* to bag$/i });
    expect(addButtons.length).toBeGreaterThan(0);
    fireEvent.click(addButtons[0]);

    expect(screen.getByRole('button', { name: /Open shopping bag, 1 items/i })).toBeInTheDocument();
  });

  it('shows a safe validation error when HTML angle brackets are typed in search', () => {
    render(<App />);

    const searchInput = screen.getByLabelText(/Search Catalogue/i);
    fireEvent.change(searchInput, { target: { value: '<script>alert(1)</script>' } });

    const alerts = screen.getAllByRole('alert');
    expect(alerts.length).toBeGreaterThan(0);
    expect(alerts[0]).toHaveTextContent(/angle brackets/i);
  });

  it('isolates render errors inside ErrorBoundary without leaking stack traces', () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    function ThrowingChild(): never {
      throw new Error('SENSITIVE_INTERNAL_DB_PATH=/var/secret');
    }

    render(
      <ErrorBoundary>
        <ThrowingChild />
      </ErrorBoundary>
    );

    expect(screen.getByText(/Something interrupted the storefront/i)).toBeInTheDocument();
    expect(screen.queryByText(/SENSITIVE_INTERNAL_DB_PATH/i)).not.toBeInTheDocument();
    consoleSpy.mockRestore();
  });
});

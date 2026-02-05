import React from 'react';
import { render, screen, fireEvent, waitFor, mockNavigate } from '../testutils';
import { LoginPage } from '../pages/LoginPage';

describe('LoginPage', () => {
    beforeEach(() => {
        mockNavigate.mockClear();
        sessionStorage.clear();
    });

    it('renders login form correctly', () => {
        render(<LoginPage />);
        expect(screen.getByTestId('login-title')).toHaveTextContent('NexusCorp');
        expect(screen.getByTestId('username-input')).toBeInTheDocument();
        expect(screen.getByTestId('password-input')).toBeInTheDocument();
        expect(screen.getByTestId('login-submit-btn')).toBeInTheDocument();
    });

    it('shows error on invalid login', async () => {
        render(<LoginPage />);

        fireEvent.change(screen.getByTestId('username-input'), { target: { value: 'wronguser' } });
        fireEvent.change(screen.getByTestId('password-input'), { target: { value: 'wrongpass' } });
        fireEvent.click(screen.getByTestId('login-submit-btn'));

        await waitFor(() => {
            expect(screen.getByTestId('login-error')).toBeInTheDocument();
        }, { timeout: 2000 });
    });

    it('redirects to dashboard on successful login', async () => {
        render(<LoginPage />);

        fireEvent.change(screen.getByTestId('username-input'), { target: { value: 'employee1' } });
        fireEvent.change(screen.getByTestId('password-input'), { target: { value: 'pass123' } });
        fireEvent.click(screen.getByTestId('login-submit-btn'));

        await waitFor(() => {
            expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
        }, { timeout: 3000 });
    });
});

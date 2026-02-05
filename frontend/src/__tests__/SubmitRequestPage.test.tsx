import React from 'react';
import { render, screen, fireEvent, waitFor } from '../testutils';
import { SubmitRequestPage } from '../pages/SubmitRequestPage';
import { requestService } from '../services/requestService';
import { toast } from 'sonner';

// Mock sonner toast
jest.mock('sonner', () => ({
    toast: {
        success: jest.fn(),
        error: jest.fn(),
        warning: jest.fn(),
    }
}));

// Mock requestService
jest.mock('../services/requestService', () => ({
    requestService: {
        getMyRequests: jest.fn().mockResolvedValue([]),
        createRequest: jest.fn(),
    }
}));

// Mock useAuth for an employee
jest.mock('../context/AuthContext', () => {
    const original = jest.requireActual('../context/AuthContext');
    return {
        ...original,
        useAuth: () => ({
            user: { username: 'employee1', role: 'employee', name: 'John Doe', grade: 1 },
            loading: false,
            isAuthenticated: true,
        })
    };
});

describe('SubmitRequestPage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders the form correctly', async () => {
        render(<SubmitRequestPage />);
        expect(screen.getByText(/Submit New Request/i)).toBeInTheDocument();
        expect(screen.getByTestId('request-type-select')).toBeInTheDocument();
        expect(screen.getByTestId('request-value-input')).toBeInTheDocument();
        expect(screen.getByTestId('request-reason-input')).toBeInTheDocument();
    });

    it('successfully submits a leave request', async () => {
        (requestService.createRequest as jest.Mock).mockResolvedValue({
            status: 'approved',
            decision_reason: 'Auto-approved',
        });

        render(<SubmitRequestPage />);

        fireEvent.change(screen.getByTestId('request-value-input'), { target: { value: '2' } });
        fireEvent.change(screen.getByTestId('request-reason-input'), { target: { value: 'Vacation' } });

        const submitBtn = screen.getByTestId('submit-request-btn');
        fireEvent.click(submitBtn);
    });
});

import React from 'react';
import { render, screen, fireEvent, waitFor, mockNavigate } from '../testutils';
import { ApprovalsPage } from '../pages/ApprovalsPage';
import { approvalService } from '../services/approvalService';

// Mock approvalService
jest.mock('../services/approvalService', () => ({
    approvalService: {
        getAssignedRequests: jest.fn(),
        makeDecision: jest.fn(),
    }
}));

// Mock useAuth to simulate a manager
jest.mock('../context/AuthContext', () => {
    const original = jest.requireActual('../context/AuthContext');
    return {
        ...original,
        useAuth: () => ({
            user: { username: 'manager1', role: 'manager', name: 'Sarah Johnson' },
            loading: false,
            isAuthenticated: true,
        })
    };
});

const mockRequests = [
    { id: '1', employee_name: 'John Doe', type: 'leave', value: 5, reason: 'Vacation', status: 'pending', date: '2025-01-01', employee_grade: 1 },
    { id: '2', employee_name: 'Jane Smith', type: 'expense', value: 1000, reason: 'Dinner', status: 'pending', date: '2025-01-02', employee_grade: 2 },
    { id: '3', employee_name: 'Bob Wilson', type: 'discount', value: 10, reason: 'Bulk', status: 'pending', date: '2025-01-03', employee_grade: 3 },
];

describe('ApprovalsPage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        (approvalService.getAssignedRequests as jest.Mock).mockResolvedValue(mockRequests);
    });

    it('renders the approval queue with requests from all grades', async () => {
        render(<ApprovalsPage />);

        await waitFor(() => {
            expect(screen.getByText('John Doe')).toBeInTheDocument();
            expect(screen.getByText('Jane Smith')).toBeInTheDocument();
            expect(screen.getByText('Bob Wilson')).toBeInTheDocument();
        });

        // Verify that the call to getAssignedRequests did NOT include a grade
        // (Post-feature removal, managers see everything)
        expect(approvalService.getAssignedRequests).toHaveBeenCalledWith('manager');
    });

    it('filters requests by search query', async () => {
        render(<ApprovalsPage />);

        const searchInput = await screen.findByPlaceholderText(/Search employees/i);
        fireEvent.change(searchInput, { target: { value: 'Jane' } });

        await waitFor(() => {
            expect(screen.queryByText('John Doe')).not.toBeInTheDocument();
            expect(screen.getByText('Jane Smith')).toBeInTheDocument();
        });
    });
});

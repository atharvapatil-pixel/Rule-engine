import React from 'react';
import { render, screen, waitFor } from '../testutils';
import { DashboardPage } from '../pages/DashboardPage';
import { requestService } from '../services/requestService';
import { approvalService } from '../services/approvalService';

// Mock services
jest.mock('../services/requestService', () => ({
    requestService: {
        getMyRequests: jest.fn().mockResolvedValue([]),
    }
}));

jest.mock('../services/approvalService', () => ({
    approvalService: {
        getAssignedRequests: jest.fn().mockResolvedValue([]),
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

describe('DashboardPage', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders employee dashboard with welcome message and cards', async () => {
        render(<DashboardPage />);

        // Greeting only uses first name
        await waitFor(() => {
            expect(screen.getByText(/Welcome back, John/i)).toBeInTheDocument();
        });

        // Check for card headers
        await waitFor(() => {
            expect(screen.getByText(/Leave Balance/i)).toBeInTheDocument();
            expect(screen.getByText(/Expense Budget/i)).toBeInTheDocument();
            expect(screen.getByText(/Total Submissions/i)).toBeInTheDocument();
        });
    });
});

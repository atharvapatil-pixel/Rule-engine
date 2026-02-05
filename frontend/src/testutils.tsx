import React, { ReactElement } from 'react';
import { render, RenderOptions } from '@testing-library/react';

// Create a stable mock for navigate
export const mockNavigate = jest.fn();

// Mock react-router-dom
jest.mock('react-router-dom', () => ({
    MemoryRouter: ({ children }: any) => <div>{children}</div>,
    BrowserRouter: ({ children }: any) => <div>{children}</div>,
    useNavigate: () => mockNavigate,
    useLocation: () => ({ pathname: '/' }),
    useParams: () => ({}),
    Link: ({ children, to }: any) => <a href={to}>{children}</a>,
    Navigate: () => null,
}));

// Mock adminService globally for tests
jest.mock('./services/adminService', () => ({
    adminService: {
        getRules: jest.fn().mockResolvedValue({
            grade1: { maxExpense: 10000, maxLeave: 30, maxDiscount: 10 },
            grade2: { maxExpense: 25000, maxLeave: 36, maxDiscount: 15 },
            grade3: { maxExpense: 50000, maxLeave: 45, maxDiscount: 20 },
        }),
        getAllRequests: jest.fn().mockResolvedValue([]),
        getUsers: jest.fn().mockResolvedValue([]),
    }
}));

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
    observe() { }
    unobserve() { }
    disconnect() { }
};

// Mock PointerEvent if not present
if (!global.PointerEvent) {
    (global as any).PointerEvent = class PointerEvent extends Event {
        constructor(type: string, props: any) {
            super(type, props);
            Object.assign(this, props);
        }
    };
}

import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { RuleProvider } from './context/RuleContext';

const AllTheProviders = ({ children }: { children: React.ReactNode }) => {
    return (
        <MemoryRouter>
            <AuthProvider>
                <RuleProvider>
                    {children}
                </RuleProvider>
            </AuthProvider>
        </MemoryRouter>
    );
};

const customRender = (
    ui: ReactElement,
    options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options });

export * from '@testing-library/react';
export { customRender as render };

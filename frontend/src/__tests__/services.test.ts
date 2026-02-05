import { requestService } from '../services/requestService';
import { approvalService } from '../services/approvalService';

describe('Services', () => {
    const mockUser = {
        username: 'employee1',
        name: 'John Doe',
        role: 'employee',
        grade: 1
    };

    describe('requestService', () => {
        it('should create a request successfully', async () => {
            const formData = new FormData();
            formData.append('type', 'leave');
            formData.append('value', '2');
            formData.append('reason', 'Vacation');
            formData.append('urgent', 'false');

            const result = await requestService.createRequest(formData, mockUser);
            expect(result.status).toBeDefined();
            expect(result.employee_name).toBe('John Doe');
        });

        it('should get personal requests', async () => {
            const requests = await requestService.getMyRequests('employee1');
            expect(Array.isArray(requests)).toBe(true);
        });
    });

    describe('approvalService', () => {
        it('should fetch assigned requests for a manager', async () => {
            const requests = await approvalService.getAssignedRequests('manager1');
            expect(Array.isArray(requests)).toBe(true);
        });

        it('should make a decision on a request', async () => {
            const decision = await approvalService.makeDecision('2', 'approve', 'Looks good', 'Sarah Johnson');
            expect(decision.status).toBe('approved');
            expect(decision.processed_by).toBe('Sarah Johnson');
        });
    });
});

import { mockAuthService } from '../lib/mockAuth';

describe('mockAuthService', () => {
    it('should login successfully with valid credentials', async () => {
        const result = await mockAuthService.login('employee1', 'pass123');
        expect(result.user.username).toBe('employee1');
        expect(result.access_token).toBeDefined();
    });

    it('should reject login with invalid credentials', async () => {
        await expect(mockAuthService.login('employee1', 'wrongpass')).rejects.toEqual({
            detail: 'Invalid username or password'
        });
    });

    it('should register a new user successfully', async () => {
        const userData = {
            username: 'newuser',
            password: 'newpass',
            name: 'New User',
            grade: '1'
        };
        const result = await mockAuthService.register(userData);
        expect(result.user.username).toBe('newuser');
        expect(result.user.name).toBe('New User');
    });
});

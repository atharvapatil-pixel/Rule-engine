const ACCESS_TOKEN_KEY = 'access_token';
const USER_KEY = 'user_data';

export const storage = {
    getToken: (): string | null => {
        return localStorage.getItem(ACCESS_TOKEN_KEY);
    },

    setToken: (token: string): void => {
        localStorage.setItem(ACCESS_TOKEN_KEY, token);
    },

    removeToken: (): void => {
        localStorage.removeItem(ACCESS_TOKEN_KEY);
    },

    getUser: (): any | null => {
        const user = localStorage.getItem(USER_KEY);
        return user ? JSON.parse(user) : null;
    },

    setUser: (user: any): void => {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    },

    removeUser: (): void => {
        localStorage.removeItem(USER_KEY);
    }
};

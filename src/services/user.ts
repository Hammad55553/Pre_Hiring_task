import { UserData } from './auth';
import { api } from './api';

class UserService {
    /* -------------------------------------------------------------------------- */
    /*                                User Fetching                               */
    /* -------------------------------------------------------------------------- */
    async getAllUsers(): Promise<UserData[]> {
        try {
            const response = await api.get('/users');
            return response.data;
        } catch (error) {
            console.error('Error fetching users API:', error);
            throw error;
        }
    }

    async getUsersExcludingCurrent(currentUserId: string): Promise<UserData[]> {
        try {
            const response = await api.get('/users');
            const allUsers = response.data as UserData[];
            return allUsers.filter(u => u.id !== currentUserId);
        } catch (error) {
            console.error('Error fetching users API:', error);
            throw error;
        }
    }
}

export const userService = new UserService();

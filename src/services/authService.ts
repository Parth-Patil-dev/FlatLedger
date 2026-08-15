import { User } from '../types';
import { FLATMATE_USERS } from '../lib/constants';

/**
 * Authentication Service interface and local foundation stubs
 * Will interface with Firebase Authentication in later blocks.
 */
export const authService = {
  async getAvailableFlatmates(): Promise<User[]> {
    return FLATMATE_USERS;
  },

  async loginAsFlatmate(flatmateId: string): Promise<User | null> {
    const user = FLATMATE_USERS.find((u) => u.id === flatmateId);
    return user || null;
  },

  async logout(): Promise<void> {
    // Stub for session teardown
  },
};

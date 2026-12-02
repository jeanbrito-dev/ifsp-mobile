
import type { User } from '../../types/auth';
import { apiClient } from './client';

export interface UpdateProfilePayload {
  nome?: string;
  email?: string;
  senhaAtual?: string;
  senha?: string;
}

export const usersService = {
  async updateProfile(
    userId: string,
    payload: UpdateProfilePayload,
  ): Promise<User> {
    const response = await apiClient.patch<User>(
      `/users/${userId}`,
      payload,
    );

    return response.data;
  },
};

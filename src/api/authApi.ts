import { axiosInstance } from '../lib/axios';
import { SignInFormData, SignUpFormData } from "@/schemas/authSchema";

interface AuthResponse {
  user: {
    id: string;
    email: string;
    displayName: string;
    isActive: boolean;
    role: string;
  };
  accessToken: string;
}

export const authApi = {
  signIn: async (data: SignInFormData): Promise<AuthResponse> => {
    const response = await axiosInstance.post('/auth/login', data, {
      withCredentials: true
    });
    return response.data.data;
  },

  signUp: async (data: SignUpFormData): Promise<AuthResponse> => {
    const { confirmPassword, ...signUpData } = data;
    const response = await axiosInstance.post('/auth/register-admin', {
      ...signUpData,
      isActive: false,
    }, {
      withCredentials: true
    });
    return response.data.data;
  },

  signOut: async (): Promise<void> => {
    await axiosInstance.post('/auth/logout', {}, {
      withCredentials: true,
    });
  },
};
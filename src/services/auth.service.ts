import api from "./api";
import type {
  User,
  LoginData,
  LoginResponse,
  RegisterData,
} from "../types/auth";

export const registerUser = async (data: RegisterData) => {
  const response = await api.post<User>("/auth/register", data);
  return response.data;
};

export const loginUser = async (data: LoginData) => {
  const response = await api.post<LoginResponse>("/auth/login", data);
  return response.data;
};

export const getCurrentUser = async (token: string) => {
  const response = await api.get<User>("/users/me", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

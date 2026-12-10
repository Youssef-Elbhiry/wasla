export type Role = "Customer" | "Driver" | "Admin";

export interface AuthResponse {
  token: string;
  errorMessage: string | null;
  isAuthenticated: boolean;
  name: string;
  role: Role;
  refreshTokenExpiration: string;
  phoneNumber: string;
}

export interface LoginRequest {
  phoneNumber: string;
  password: string;
}

export interface RegisterRequest extends LoginRequest {
  name: string;
  confirmPassword: string;
}

export interface AdminRegisterRequest extends RegisterRequest {
  role: Role;
}

export type AuthSession = Pick<
  AuthResponse,
  "token" | "name" | "role" | "refreshTokenExpiration" | "phoneNumber"
>;

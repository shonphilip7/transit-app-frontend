export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  token_type: string;
}

export interface ValidationErrorResponse {
  message: string;
  errors?: Record<string, string[]>; //Similar to PHP associative array. An optional property
}

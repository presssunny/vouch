import { apiClient } from './client'
import type {
  LoginCredentials,
  LoginResponse,
  RegisterCompanyRequest,
  RegisterCustomerRequest,
} from './types'

export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>('/api/auth/login', credentials)
  return data
}

/** 201, and already logged in - the response carries a real token,
 *  there's no separate login call to make after this succeeds. */
export async function registerCompany(
  request: RegisterCompanyRequest,
): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>('/api/companies/register', request)
  return data
}

export async function registerCustomer(
  request: RegisterCustomerRequest,
): Promise<LoginResponse> {
  const { data } = await apiClient.post<LoginResponse>('/api/customers/register', request)
  return data
}

import { apiClient } from './client'
import type { AdminStatsDto, CompanyDto, CustomerDto } from './types'

export async function listCompanies(): Promise<CompanyDto[]> {
  const { data } = await apiClient.get<CompanyDto[]>('/api/admin/companies')
  return data
}

export async function listCustomers(): Promise<CustomerDto[]> {
  const { data } = await apiClient.get<CustomerDto[]>('/api/admin/customers')
  return data
}

export async function getAdminStats(): Promise<AdminStatsDto> {
  const { data } = await apiClient.get<AdminStatsDto>('/api/admin/stats')
  return data
}

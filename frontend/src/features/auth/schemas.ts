import { z } from 'zod'

// Mirrors LoginCredentials' validation on the backend (@NotBlank email,
// @NotBlank password) - `type` isn't a form field, it comes from the role
// selector in LoginPage instead of being typed in.
export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
})
export type LoginFormValues = z.infer<typeof loginSchema>

// Mirrors RegisterCompanyRequest: name/@NotBlank, email/@NotBlank+@Email,
// password/@NotBlank+@Size(min=8).
export const registerCompanySchema = z.object({
  name: z.string().min(1, 'Company name is required'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})
export type RegisterCompanyFormValues = z.infer<typeof registerCompanySchema>

// Mirrors RegisterCustomerRequest: firstName/lastName/@NotBlank,
// email/@NotBlank+@Email, password/@NotBlank+@Size(min=8).
export const registerCustomerSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})
export type RegisterCustomerFormValues = z.infer<typeof registerCustomerSchema>

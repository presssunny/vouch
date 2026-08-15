import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { registerCompany } from '@/api/auth'
import { getFieldErrors, toDisplayMessage } from '@/api/problemDetail'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuthStore } from './authStore'
import { AuthLayout } from './AuthLayout'
import { roleHome } from './roleHome'
import { registerCompanySchema, type RegisterCompanyFormValues } from './schemas'

export function RegisterCompanyPage() {
  const [formError, setFormError] = useState<string | null>(null)
  const storeLogin = useAuthStore((state) => state.login)
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterCompanyFormValues>({ resolver: zodResolver(registerCompanySchema) })

  async function onSubmit(values: RegisterCompanyFormValues) {
    setFormError(null)
    try {
      const response = await registerCompany(values)
      // 201 + already logged in, per LoginResponse - no separate login
      // call needed after this succeeds.
      storeLogin(response)
      void navigate(roleHome(response.role), { replace: true })
    } catch (error) {
      const fieldErrors = getFieldErrors(error)
      if (fieldErrors) {
        for (const [field, message] of Object.entries(fieldErrors)) {
          if (field === 'name' || field === 'email' || field === 'password') {
            setError(field, { message })
          }
        }
      } else {
        setFormError(toDisplayMessage(error))
      }
    }
  }

  return (
    <AuthLayout
      title="Register your company"
      description="Create coupons and manage your marketplace presence."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="text-accent hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
        <Input
          label="Company name"
          autoComplete="organization"
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          error={errors.password?.message}
          {...register('password')}
        />

        {formError && (
          <p role="alert" className="text-sm text-danger">
            {formError}
          </p>
        )}

        <Button type="submit" disabled={isSubmitting} className="mt-2">
          {isSubmitting ? 'Creating account…' : 'Create company account'}
        </Button>
      </form>
    </AuthLayout>
  )
}

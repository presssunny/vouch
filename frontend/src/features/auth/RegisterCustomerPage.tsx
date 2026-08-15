import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { registerCustomer } from '@/api/auth'
import { getFieldErrors, toDisplayMessage } from '@/api/problemDetail'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuthStore } from './authStore'
import { AuthLayout } from './AuthLayout'
import { roleHome } from './roleHome'
import { registerCustomerSchema, type RegisterCustomerFormValues } from './schemas'

export function RegisterCustomerPage() {
  const [formError, setFormError] = useState<string | null>(null)
  const storeLogin = useAuthStore((state) => state.login)
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterCustomerFormValues>({
    resolver: zodResolver(registerCustomerSchema),
  })

  async function onSubmit(values: RegisterCustomerFormValues) {
    setFormError(null)
    try {
      const response = await registerCustomer(values)
      storeLogin(response)
      void navigate(roleHome(response.role), { replace: true })
    } catch (error) {
      const fieldErrors = getFieldErrors(error)
      if (fieldErrors) {
        for (const [field, message] of Object.entries(fieldErrors)) {
          if (
            field === 'firstName' ||
            field === 'lastName' ||
            field === 'email' ||
            field === 'password'
          ) {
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
      title="Create your account"
      description="Browse deals and start saving on real purchases."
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
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="First name"
            autoComplete="given-name"
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <Input
            label="Last name"
            autoComplete="family-name"
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>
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
          {isSubmitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </AuthLayout>
  )
}

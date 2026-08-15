import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { isAxiosError } from 'axios'
import { login } from '@/api/auth'
import { LOGIN_TYPE, type Role } from '@/api/types'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuthStore } from './authStore'
import { AuthLayout } from './AuthLayout'
import { RoleSelector } from './RoleSelector'
import { roleHome } from './roleHome'
import { loginSchema, type LoginFormValues } from './schemas'

const ROLE_LABEL: Record<Role, string> = {
  CUSTOMER: 'customer',
  COMPANY: 'company',
  ADMIN: 'admin',
}

export function LoginPage() {
  const [role, setRole] = useState<Role>('CUSTOMER')
  const [formError, setFormError] = useState<string | null>(null)
  const storeLogin = useAuthStore((state) => state.login)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  async function onSubmit(values: LoginFormValues) {
    setFormError(null)
    try {
      const response = await login({ ...values, type: LOGIN_TYPE[role] })
      storeLogin(response)
      const from = searchParams.get('from')
      void navigate(from ?? roleHome(response.role), { replace: true })
    } catch (error) {
      // The backend can't tell "wrong password" apart from "right password,
      // wrong role selected" - both are just InvalidLoginException with the
      // same generic message, since it only sees a 0/1/2 discriminator, not
      // intent. Naming the selected role here is what makes the fix
      // (toggle to the right account type) discoverable instead of reading
      // as an unexplained wrong password.
      if (isAxiosError(error) && error.response?.status === 400) {
        setFormError(
          `No ${ROLE_LABEL[role]} account matches that email and password. Wrong account type selected?`,
        )
      } else {
        setFormError('Something went wrong. Please try again.')
      }
    }
  }

  return (
    <AuthLayout
      title="Log in"
      description="Welcome back - pick your account type and sign in."
      footer={
        <>
          New here?{' '}
          <Link to="/register/customer" className="text-accent hover:underline">
            Create a customer account
          </Link>{' '}
          or{' '}
          <Link to="/register/company" className="text-accent hover:underline">
            register a company
          </Link>
          .
        </>
      }
    >
      <RoleSelector value={role} onChange={setRole} />

      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4" noValidate>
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
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />

        {formError && (
          <p role="alert" className="text-sm text-danger">
            {formError}
          </p>
        )}

        <Button type="submit" disabled={isSubmitting} className="mt-2">
          {isSubmitting ? 'Logging in…' : 'Log in'}
        </Button>
      </form>
    </AuthLayout>
  )
}

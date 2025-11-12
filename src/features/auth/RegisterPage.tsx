import { useMutation } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { UserPlus2 } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { register as registerUser, type RegisterPayload } from './api'

type RegisterFormValues = RegisterPayload

export const RegisterPage = () => {
  const navigate = useNavigate()
  const {
    register: registerField,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    defaultValues: {
      username: '',
      email: '',
      first_name: '',
      last_name: '',
      password: '',
      password2: '',
    },
  })

  const registerMutation = useMutation({
    mutationFn: (values: RegisterFormValues) => registerUser(values),
    onSuccess: () => navigate('/login', { replace: true }),
  })

  const renderRegisterError = () => {
    const error = registerMutation.error
    if (!error) return null

    if (isAxiosError(error)) {
      const errorData = (error.response?.data ?? {}) as {
        errors?: Record<string, string[] | string>
        detail?: string
      }

      if (errorData.errors) {
        return (
          <div className="md:col-span-2 space-y-1">
            {Object.entries(errorData.errors).map(([field, messages]) => (
              <p key={field} className="text-sm text-rose-400">
                {field}: {Array.isArray(messages) ? messages.join(', ') : String(messages)}
              </p>
            ))}
          </div>
        )
      }

      return (
        <div className="md:col-span-2">
          <p className="text-sm text-rose-400">
            {errorData.detail ?? 'Unable to create account. Please review your details.'}
          </p>
        </div>
      )
    }

    const fallbackMessage =
      error instanceof Error
        ? error.message
        : 'Unable to create account. Please review your details.'

    return (
      <div className="md:col-span-2">
        <p className="text-sm text-rose-400">{fallbackMessage}</p>
      </div>
    )
  }

  const onSubmit = (values: RegisterFormValues) => {
    registerMutation.mutate(values)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-950 to-slate-900 p-4">
      <Card className="w-full max-w-xl border border-slate-800 bg-slate-900/80 p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand/20 text-brand">
            <UserPlus2 />
          </div>
          <h1 className="mt-4 text-xl font-semibold text-slate-100">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Join the community and start sharing your voice.
          </p>
        </div>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
          <Input
            label="Username"
            placeholder="yourusername"
            {...registerField('username', { required: 'Username is required' })}
            error={errors.username?.message}
          />
          <Input
            type="email"
            label="Email"
            placeholder="you@example.com"
            {...registerField('email', { required: 'Email is required' })}
            error={errors.email?.message}
          />
          <Input
            label="First name"
            placeholder="First name"
            {...registerField('first_name', { required: 'First name is required' })}
            error={errors.first_name?.message}
          />
          <Input
            label="Last name"
            placeholder="Last name"
            {...registerField('last_name', { required: 'Last name is required' })}
            error={errors.last_name?.message}
          />
          <Input
            type="password"
            label="Password"
            placeholder="Create a password"
            {...registerField('password', {
              required: 'Password is required',
              minLength: { value: 8, message: 'Minimum 8 characters' },
            })}
            error={errors.password?.message}
          />
          <Input
            type="password"
            label="Confirm password"
            placeholder="Confirm password"
            {...registerField('password2', {
              required: 'Please confirm your password',
              validate: (value) =>
                value === watch('password') || 'Passwords do not match',
            })}
            error={errors.password2?.message}
          />
          {renderRegisterError()}
          <div className="md:col-span-2 flex flex-col gap-4">
            <Button type="submit" loading={registerMutation.isPending}>
              Create account
            </Button>
            <p className="text-center text-sm text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="text-brand hover:underline">
                Sign in
              </Link>
            </p>
          </div>
        </form>
      </Card>
    </div>
  )
}


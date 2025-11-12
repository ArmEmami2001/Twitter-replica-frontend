import { useEffect } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { LogIn } from 'lucide-react'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/Input'
import { Button } from '../../components/ui/Button'
import { useAuthStore } from '../../store/auth'
import { login, fetchCurrentUser, type LoginPayload } from './api'

type LoginFormValues = LoginPayload

export const LoginPage = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const setTokens = useAuthStore((state) => state.setTokens)
  const setUser = useAuthStore((state) => state.setUser)
  const accessToken = useAuthStore((state) => state.accessToken)

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
      username: '',
      password: '',
    },
  })

  const loginMutation = useMutation({
    mutationFn: (values: LoginFormValues) => login(values),
    onSuccess: async (tokens) => {
      setTokens(tokens)
      try {
        const userProfile = await fetchCurrentUser()
        setUser(userProfile)
        queryClient.invalidateQueries()
      } catch (error) {
        console.error('Failed to fetch current user', error)
      }
      const redirectTo = (location.state as { from?: string })?.from ?? '/'
      navigate(redirectTo, { replace: true })
    },
  })

  useEffect(() => {
    if (accessToken) {
      navigate('/', { replace: true })
    }
  }, [accessToken, navigate])

  const onSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(values)
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-950 via-slate-950 to-slate-900 p-4">
      <Card className="w-full max-w-md border border-slate-800 bg-slate-900/80 p-8">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-brand/20 text-brand">
            <LogIn />
          </div>
          <h1 className="mt-4 text-xl font-semibold text-slate-100">
            Sign in to ChirpSphere
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Connect with friends and join the conversation.
          </p>
        </div>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
          <Input
            label="Username"
            placeholder="Enter your username"
            {...registerField('username', { required: 'Username is required' })}
            error={errors.username?.message}
          />
          <Input
            type="password"
            label="Password"
            placeholder="Enter your password"
            {...registerField('password', { required: 'Password is required' })}
            error={errors.password?.message}
          />
          {loginMutation.error && (
            <p className="text-sm text-rose-400">
              Invalid credentials. Please try again.
            </p>
          )}
          <Button type="submit" loading={loginMutation.isPending}>
            Sign in
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-brand hover:underline">
            Create one
          </Link>
        </p>
      </Card>
    </div>
  )
}


'use client'

import { useState } from 'react'
import Link from 'next/link'
import { signIn } from 'next-auth/react'
import { IconAlertCircle, IconLoader2 } from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Field } from '@/components/ui/field'

export default function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    const result = await signIn('credentials', {
      redirect: false,
      email,
      password,
    })

    setLoading(false)

    if (result?.error) {
      setError('Неверный email или пароль')
      return
    }

    window.location.href = '/dashboard'
  }

  return (
    <Card className="w-full max-w-[420px] p-6 sm:p-8">
      <div className="mb-7">
        <h1 className="text-2xl font-medium tracking-tight text-fg">
          Добро пожаловать
        </h1>
        <p className="mt-1.5 text-[15px] text-subtle">
          Нет аккаунта?{' '}
          <Link
            href="/register"
            className="text-accent underline-offset-4 transition-colors hover:underline"
          >
            Зарегистрироваться
          </Link>
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Field
          id="email"
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="ivan@example.com"
        />

        <Field
          id="password"
          label="Пароль"
          type="password"
          name="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Введи пароль"
        />

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-danger-line bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
          >
            <IconAlertCircle size={16} stroke={1.8} aria-hidden className="mt-px shrink-0" suppressHydrationWarning />
            {error}
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          disabled={loading}
          className="mt-2 w-full"
        >
          {loading && (
            <IconLoader2 size={16} stroke={2} aria-hidden className="animate-spin" suppressHydrationWarning />
          )}
          {loading ? 'Загрузка…' : 'Войти'}
        </Button>
      </form>
    </Card>
  )
}

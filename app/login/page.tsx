import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import SiteFooter from '@/components/SiteFooter'
import LoginForm from './login-form'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Вход',
  description: 'Войдите в аккаунт PolitaevJS и продолжите обучение.',
}

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-col">
      <Navbar />

      <section className="flex flex-1 items-center justify-center px-4 py-12">
        <LoginForm />
      </section>

      <SiteFooter />
    </main>
  )
}

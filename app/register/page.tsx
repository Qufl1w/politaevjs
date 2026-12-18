import type { Metadata } from 'next'
import Navbar from '@/components/Navbar'
import SiteFooter from '@/components/SiteFooter'
import RegisterForm from './register-form'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Регистрация',
  description:
    'Создайте аккаунт PolitaevJS — доступ к курсам по JavaScript и Node.js откроется сразу.',
}

export default function RegisterPage() {
  return (
    <main className="flex min-h-dvh flex-col">
      <Navbar />

      <section className="flex flex-1 items-center justify-center px-4 py-12">
        <RegisterForm />
      </section>

      <SiteFooter />
    </main>
  )
}

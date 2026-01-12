import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="">
      <Header />
      <main className="">
        {children}
      </main>
      <Footer />
    </div>
  )
}

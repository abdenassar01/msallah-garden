'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Circle, LogOut, User, Menu, X } from 'lucide-react'
import { useState } from 'react'

export function Header() {
  const { data: session } = useSession()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <Circle className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg">MSAllah Garden</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/" className="transition-colors hover:text-primary">
              Home
            </Link>
            <Link href="/contact" className="transition-colors hover:text-primary">
              Contact
            </Link>
            <Link href="/gallery" className="transition-colors hover:text-primary">
              Gallery
            </Link>
            <Link href="/reglement" className="transition-colors hover:text-primary">
              Règlement
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {/* Mobile menu button */}
          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>

          {session ? (
            <>
              <Link href="/dashboard">
                <Button variant="ghost" size="sm">
                  <User className="h-4 w-4 mr-2" />
                  {session.user.name}
                </Button>
              </Link>
              {session.user.role === 'ADMIN' && (
                <Link href="/admin">
                  <Button variant="outline" size="sm">
                    Admin
                  </Button>
                </Link>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => signOut({ callbackUrl: '/' })}
              >
                <LogOut className="h-4 w-4 mr-2" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm">Sign up</Button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <nav className="md:hidden border-t border-border/40 py-4">
          <div className="container flex flex-col gap-4">
            <Link href="/" className="text-sm transition-colors hover:text-primary" onClick={() => setMobileMenuOpen(false)}>
              Home
            </Link>
            <Link href="/contact" className="text-sm transition-colors hover:text-primary" onClick={() => setMobileMenuOpen(false)}>
              Contact
            </Link>
            <Link href="/gallery" className="text-sm transition-colors hover:text-primary" onClick={() => setMobileMenuOpen(false)}>
              Gallery
            </Link>
            <Link href="/reglement" className="text-sm transition-colors hover:text-primary" onClick={() => setMobileMenuOpen(false)}>
              Règlement
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}

import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

// NextAuth v5 middleware wrapper
export default auth((req) => {
  const { pathname } = req.nextUrl
  const isAuthenticated = !!req.auth
  const userRole = req.auth?.user?.role as string | undefined

  // Define route patterns
  const isDashboardRoute = pathname.startsWith('/dashboard')
  const isAdminRoute = pathname.startsWith('/admin')
  const isLoginPage = pathname === '/login'
  const isRegisterPage = pathname === '/register'

  // Redirect authenticated users away from login/register pages
  if ((isLoginPage || isRegisterPage) && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', req.url))
  }

  // Check if accessing protected routes
  if (isDashboardRoute || isAdminRoute) {
    if (!isAuthenticated) {
      // Redirect to login if not authenticated
      const loginUrl = new URL('/login', req.url)
      loginUrl.searchParams.set('callbackUrl', pathname)
      return NextResponse.redirect(loginUrl)
    }

    // Check admin role for admin routes
    if (isAdminRoute && userRole !== 'ADMIN') {
      const dashboardUrl = new URL('/dashboard', req.url)
      return NextResponse.redirect(dashboardUrl)
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: [
    // Match dashboard routes
    '/dashboard/:path*',
    // Match admin routes
    '/admin/:path*',
    // Match login and register pages (to redirect authenticated users)
    '/login',
    '/register',
  ],
}

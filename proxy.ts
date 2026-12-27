import { NextResponse, type NextRequest } from 'next/server'
import { decrypt, SESSION_COOKIE } from '@/lib/auth/session'

// Optimistic check only (cookie, no network/DB). Real enforcement lives in
// lib/auth/dal.ts, next to the data.
export async function proxy(req: NextRequest) {
  const session = await decrypt(req.cookies.get(SESSION_COOKIE)?.value)
  const { pathname } = req.nextUrl

  if ((pathname.startsWith('/dashboard') || pathname.startsWith('/studio')) && !session) {
    return NextResponse.redirect(new URL('/login', req.nextUrl))
  }
  if ((pathname === '/login' || pathname === '/sign-up') && session) {
    return NextResponse.redirect(new URL('/dashboard', req.nextUrl))
  }
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|svg|jpg|ico)$).*)'],
}

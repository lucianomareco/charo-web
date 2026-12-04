import { NextResponse, type NextRequest } from 'next/server'

// "/" sends visitors to /es or /en based on their browser language.
export function proxy(request: NextRequest) {
  const lang = request.headers.get('accept-language') || ''
  const locale = /^\s*es\b/i.test(lang) || !/\ben\b/i.test(lang) ? 'es' : 'en'
  return NextResponse.redirect(new URL(`/${locale}`, request.url))
}

export const config = {
  matcher: '/',
}

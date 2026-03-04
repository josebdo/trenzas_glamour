import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// Routes that require authentication
const protectedRoutes = ['/reservar', '/mis-citas', '/perfil', '/admin', '/empleada']

// Routes that require specific roles
const roleRoutes: Record<string, string[]> = {
  '/admin': ['superadmin', 'admin'],
  '/empleada': ['empleada', 'admin', 'superadmin'],
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet: { name: string; value: string; options: any }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const pathname = request.nextUrl.pathname

  // Check if route requires authentication
  const isProtected = protectedRoutes.some((route) => pathname.startsWith(route))

  if (isProtected && !user) {
    const url = request.nextUrl.clone()
    url.pathname = '/auth/login'
    url.searchParams.set('redirect', pathname)
    // Create redirect response but include cookies from supabaseResponse
    const response = NextResponse.redirect(url)
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      response.cookies.set(cookie.name, cookie.value)
    })
    return response
  }

  // Check role-based access
  if (user) {
    // If it's an auth page, we redirect to dashboard
    const isAuthPage = pathname.startsWith('/auth/') && !pathname.includes('/auth/callback')

    // For protected routes or auth pages, we need the profile
    const needsProfileCheck = isAuthPage || Object.keys(roleRoutes).some(route => pathname.startsWith(route))

    if (needsProfileCheck) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      const userRole = profile?.role || 'cliente'

      if (isAuthPage) {
        const url = request.nextUrl.clone()
        if (userRole === 'admin' || userRole === 'superadmin') {
          url.pathname = '/admin'
        } else if (userRole === 'empleada') {
          url.pathname = '/empleada'
        } else {
          url.pathname = '/'
        }
        const response = NextResponse.redirect(url)
        supabaseResponse.cookies.getAll().forEach((cookie) => {
          response.cookies.set(cookie.name, cookie.value)
        })
        return response
      }

      for (const [routePrefix, allowedRoles] of Object.entries(roleRoutes)) {
        if (pathname.startsWith(routePrefix)) {
          if (!allowedRoles.includes(userRole)) {
            const url = request.nextUrl.clone()
            if (userRole === 'empleada') {
              url.pathname = '/empleada'
            } else if (userRole === 'admin' || userRole === 'superadmin') {
              url.pathname = '/admin'
            } else {
              url.pathname = '/'
            }
            const response = NextResponse.redirect(url)
            supabaseResponse.cookies.getAll().forEach((cookie) => {
              response.cookies.set(cookie.name, cookie.value)
            })
            return response
          }
        }
      }
    }
  }

  return supabaseResponse
}

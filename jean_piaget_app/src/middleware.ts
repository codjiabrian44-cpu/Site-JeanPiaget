import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET || "default_secret_for_dev" });
  
  const path = request.nextUrl.pathname;
  
  // Routes publiques
  if (path === '/' || path.startsWith('/login') || path.startsWith('/api/auth')) {
    return NextResponse.next();
  }

  // Redirection si non authentifié
  if (!token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Vérification des accès par rôle
  const role = token.role as string;
  
  if (path.startsWith('/dashboard/admin') && role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  
  if (path.startsWith('/dashboard/teacher') && role !== 'TEACHER') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  
  if (path.startsWith('/dashboard/student') && role !== 'STUDENT') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  if (path.startsWith('/dashboard/parent') && role !== 'PARENT') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};

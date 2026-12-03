import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Middleware executado em todas as rotas (exceto assets estáticos).
 * 1. Renova a sessão Supabase (necessário com @supabase/ssr).
 * 2. Protege /admin/**: exige login E profiles.is_admin = true.
 * 3. Protege /conta/**: exige apenas login.
 */
// Endereço oficial do site. Os outros endereços abaixo redirecionam para ele (308 = permanente).
const CANONICAL_HOST = 'www.vetterluxury.com.br';
const REDIRECT_HOSTS = [
  'vetterluxury.com.br',
  'vetterluxury.vercel.app',
  'vetterluxury-de3a.vercel.app',
];

export async function middleware(request: NextRequest) {
  const host = (request.headers.get('host') ?? '').split(':')[0].toLowerCase();
  if (REDIRECT_HOSTS.includes(host)) {
    const url = request.nextUrl.clone();
    url.protocol = 'https:';
    url.host = CANONICAL_HOST;
    url.port = '';
    return NextResponse.redirect(url, 308);
  }

  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: { name: string; value: string; options?: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request: { headers: request.headers } });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options as CookieOptions)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;
  const isAdminRoute = path.startsWith('/admin');
  // Atenção: comparar o caminho exato ('/conta') ou com barra ('/conta/'), senão '/contato'
  // (página pública de contato) também seria tratada como área do cliente e pediria login.
  const isAccountRoute =
    path === '/conta' ||
    path.startsWith('/conta/') ||
    path === '/favoritos' ||
    path.startsWith('/favoritos/');

  if ((isAdminRoute || isAccountRoute) && !user) {
    const redirectUrl = new URL('/login', request.url);
    redirectUrl.searchParams.set('redirect', path);
    return NextResponse.redirect(redirectUrl);
  }

  if (isAdminRoute && user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('is_admin')
      .eq('id', user.id)
      .single();

    if (!profile?.is_admin) {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return response;
}

export const config = {
  matcher: [
    /*
     * Roda em todas as rotas exceto arquivos estáticos e imagens do Next.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

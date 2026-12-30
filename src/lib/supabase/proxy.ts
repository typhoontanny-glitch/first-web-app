import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const CACHE_HEADERS = ["cache-control", "expires", "pragma"] as const;

function copySessionTo(response: NextResponse, source: NextResponse) {
  source.cookies.getAll().forEach((cookie) => response.cookies.set(cookie));
  for (const header of CACHE_HEADERS) {
    const value = source.headers.get(header);
    if (value) response.headers.set(header, value);
  }
  return response;
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  // With Fluid compute, never store the client in a module-level variable.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value)
          );
        },
      },
    }
  );

  // Do not run code between createServerClient and getClaims().
  // getClaims() verifies the token and refreshes the session if needed.
  const { data, error } = await supabase.auth.getClaims();
  const isSignedIn = !error && Boolean(data?.claims?.sub);
  const { pathname } = request.nextUrl;

  // Protected routes: must be signed in.
  if (
    !isSignedIn &&
    (pathname === "/notes" || pathname.startsWith("/notes/"))
  ) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    return copySessionTo(NextResponse.redirect(url), supabaseResponse);
  }

  // Auth pages: signed-in users go straight to their notes.
  if (isSignedIn && (pathname === "/login" || pathname === "/signup")) {
    const url = request.nextUrl.clone();
    url.pathname = "/notes";
    url.search = "";
    return copySessionTo(NextResponse.redirect(url), supabaseResponse);
  }

  // IMPORTANT: return the latest supabaseResponse so refreshed cookies reach
  // both the browser and Server Components. Do not create a new response here.
  return supabaseResponse;
}

import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, LogIn, UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

/**
 * Reads the session cookie, so render it inside <Suspense> on the home page.
 */
export async function HomeAuthActions() {
  // Render at request time only (Next 16 Cache Components): the Supabase
  // client reads Date.now() to check token expiry, which can't be prerendered.
  await connection();

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = error ? undefined : data?.claims;

  if (claims?.sub) {
    return (
      <div className="flex flex-col items-center gap-2">
        <Button asChild size="lg">
          <Link href="/notes">
            Open your notes <ArrowRight />
          </Link>
        </Button>
        <p className="text-xs text-muted-foreground">
          Signed in as {String(claims.email ?? "your account")}
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Button asChild size="lg">
        <Link href="/signup">
          <UserPlus /> Create account
        </Link>
      </Button>
      <Button asChild variant="outline" size="lg">
        <Link href="/login">
          <LogIn /> Sign in
        </Link>
      </Button>
    </div>
  );
}

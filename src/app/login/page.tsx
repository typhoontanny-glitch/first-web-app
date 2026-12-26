import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-16">
      <LoginForm />
      <Button asChild variant="ghost" size="sm">
        <Link href="/">
          <ArrowLeft /> Back to home
        </Link>
      </Button>
    </main>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = {
  title: "Create account",
};

export default function SignupPage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 py-16">
      <SignupForm />
      <Button asChild variant="ghost" size="sm">
        <Link href="/">
          <ArrowLeft /> Back to home
        </Link>
      </Button>
    </main>
  );
}

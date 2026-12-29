import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";

export default function NotFound() {
  return (
    <PublicShell>
      <section className="bg-brand-light py-24 sm:py-32">
        <div className="container-site text-center max-w-lg">
          <p className="font-display text-6xl font-bold text-brand-red">404</p>
          <h1 className="mt-4 font-display text-3xl font-bold text-brand-black">
            Page Not Found
          </h1>
          <p className="mt-3 text-base text-neutral-600">
            The page you are looking for does not exist or may have been moved.
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-brand-black px-6 py-3 text-sm font-semibold text-white hover:bg-brand-red transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Home</span>
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}

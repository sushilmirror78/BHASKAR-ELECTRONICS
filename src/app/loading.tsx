import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <main className="grid min-h-[45vh] place-items-center px-5 py-12" aria-busy="true" aria-live="polite">
      <div className="flex flex-col items-center gap-3 text-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-brand-red" aria-hidden="true" />
        <p className="text-sm font-medium text-neutral-600">Loading your page…</p>
      </div>
    </main>
  );
}

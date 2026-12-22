import Link from "next/link";
import type { ReactNode } from "react";
import { agency } from "@/data/homes";

export default function Shell({ children, dark = false }: { children: ReactNode; dark?: boolean }) {
  return (
    <>
      <a href="#main" className="skip">Skip to content</a>
      <p data-testid="demo-notice" className="bg-lamp px-4 py-2 text-center text-[13px] font-semibold text-night">Demo with an invented agency and invented homes. Please don't enter real details.</p>
      <header className={dark ? "bg-night text-white" : "border-b border-line bg-white"}>
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <Link href="/" className="font-display text-xl font-bold tracking-tight">{agency.name}</Link>
          <nav className="flex gap-5 text-sm font-semibold"><Link href="/#homes" className="hover:underline">Homes</Link><Link href="/owner" className="hover:underline">Agent sign-in</Link></nav>
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="mt-24 bg-night px-5 py-10 text-sm text-[#B9CAD5]">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-4"><p>{agency.name}. {agency.strap}.</p><p>Built by <a className="text-white underline underline-offset-4" href="https://amaeda.vercel.app">Amaeda Qureshi</a></p></div>
      </footer>
    </>
  );
}

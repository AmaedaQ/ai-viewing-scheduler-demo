import Link from "next/link";
import Shell from "@/components/Shell";

export default function NotFound() {
  return <Shell><div className="mx-auto max-w-6xl px-5 pt-24"><h1 className="font-display text-4xl font-extrabold">No home at this address</h1><p className="mt-4 text-lg">It may have been sold or the link may be mistyped.</p><Link href="/#homes" className="mt-6 inline-block rounded-lg bg-pine px-5 py-3 font-bold text-white">See homes for sale</Link></div></Shell>;
}

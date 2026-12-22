import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CopyLink from "@/components/CopyLink";
import FloorPlan from "@/components/FloorPlan";
import House, { houseHeight, houseWidth } from "@/components/House";
import Shell from "@/components/Shell";
import ViewingForm from "@/components/ViewingForm";
import { agency, findHome, homes, money } from "@/data/homes";

type Props = { params: { slug: string } };
export const dynamicParams = false;
export const generateStaticParams = () => homes.map(({ slug }) => ({ slug }));

// Each home gets its own title, description, canonical and share preview.
export function generateMetadata({ params }: Props): Metadata {
  const h = findHome(params.slug);
  if (!h) return {};
  const title = `${h.street}, ${h.area}: ${h.beds} bed ${h.kind.toLowerCase()}, ${money(h.price)}`;
  return { title, description: `${h.headline}. ${h.beds} bedrooms, ${h.baths} bathrooms, ${h.sqft} sq ft.`, alternates: { canonical: `/homes/${h.slug}` }, openGraph: { title, description: h.headline, url: `/homes/${h.slug}`, type: "website" } };
}

export default function HomePage({ params }: Props) {
  const h = findHome(params.slug);
  if (!h) notFound();
  const i = homes.indexOf(h), next = homes[(i + 1) % homes.length];
  const w = houseWidth(h.look), ht = houseHeight(h.look), scale = Math.min(1.25, 236 / ht);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "RealEstateListing", name: h.street, description: h.description, url: `/homes/${h.slug}`,
    offers: { "@type": "Offer", price: h.price, priceCurrency: "USD", availability: h.status === "For sale" ? "https://schema.org/InStock" : "https://schema.org/LimitedAvailability" },
    about: { "@type": "House", numberOfBedrooms: h.beds, numberOfBathroomsTotal: h.baths, yearBuilt: h.year, floorSize: { "@type": "QuantitativeValue", value: h.sqft, unitCode: "FTK" }, address: { "@type": "PostalAddress", streetAddress: h.street, addressLocality: agency.town } },
  };
  return (
    <Shell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice" role="img" aria-label={`Drawing of ${h.street}`} className="h-[300px] w-full bg-dusk sm:h-[400px]">
        <circle cx="820" cy="80" r="28" fill="#F6EFD8" /><path d="M0 352 Q300 290 600 330 T1200 306 V400 H0Z" fill="#1D3A4C" /><rect y="352" width="1200" height="48" fill="#0F2230" />
        <g transform={`translate(${600 - (w * scale) / 2} 352) scale(${scale})`}><House look={h.look} seed={i + 1} /></g>
      </svg>
      <div className="mx-auto grid max-w-6xl gap-12 px-5 pt-10 lg:grid-cols-[1fr_380px]">
        <article>
          <nav aria-label="Breadcrumb" className="text-sm text-slate"><Link href="/#homes" className="underline underline-offset-4">All homes</Link> / {h.area}</nav>
          <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{h.street}</h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2"><span className="font-display text-3xl font-bold tabular-nums text-pine">{money(h.price)}</span><span className="rounded bg-mist px-2.5 py-1 text-sm font-semibold">{h.status}</span><CopyLink /></p>
          <dl className="mt-8 grid grid-cols-2 gap-y-5 border-y border-line py-6 sm:grid-cols-4">
            {[["Bedrooms", h.beds], ["Bathrooms", h.baths], ["Size", `${h.sqft.toLocaleString("en-US")} sq ft`], ["Built", h.year]].map(([k, v]) => <div key={k}><dt className="text-sm text-slate">{k}</dt><dd className="mt-0.5 text-xl font-semibold">{v}</dd></div>)}
          </dl>
          <p className="mt-8 max-w-prose font-display text-2xl font-semibold leading-snug">{h.headline}.</p>
          <p className="mt-4 max-w-prose text-lg leading-relaxed">{h.description}</p>
          <h2 className="mt-12 font-display text-2xl font-bold">Good to know before you visit</h2>
          <ul className="mt-4 max-w-prose divide-y divide-line border-y border-line">{h.goodToKnow.map(t => <li key={t} className="py-3">{t}</li>)}</ul>
          <h2 className="mt-12 font-display text-2xl font-bold">Main floor</h2>
          <div className="mt-4 max-w-xl rounded-2xl bg-mist p-5"><FloorPlan rooms={h.plan} label={`Floor plan of ${h.street}`} /></div>
          <p className="mt-2 text-sm text-slate">Not to scale.</p>
        </article>
        <div id="viewing" className="lg:sticky lg:top-6 lg:self-start"><ViewingForm slug={h.slug} street={h.street} /></div>
      </div>
      <Link href={`/homes/${next.slug}`} className="mx-auto mt-20 block max-w-6xl px-5"><span className="block border-t border-line pt-6 text-sm text-slate">Next door</span><span className="font-display text-3xl font-bold hover:underline">{next.street}</span></Link>
      <a href="#viewing" className="viewing-bar">Ask for a viewing</a>
    </Shell>
  );
}

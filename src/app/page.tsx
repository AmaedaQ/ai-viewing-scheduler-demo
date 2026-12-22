import HomeGrid from "@/components/HomeGrid";
import Shell from "@/components/Shell";
import Street from "@/components/Street";
import { agency } from "@/data/homes";

export default function Page() {
  return (
    <Shell dark>
      <section className="overflow-hidden bg-night text-white">
        <div className="mx-auto max-w-6xl px-5 pb-6 pt-10 sm:pt-14">
          <h1 className="max-w-3xl font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight [text-wrap:balance] sm:text-6xl">Choose a door in {agency.town}.</h1>
          <p className="mt-5 max-w-xl text-lg text-[#C3D3DD]">Pick a house to see its rooms, its price and what to know before you visit. Ask for a viewing at any hour.</p>
        </div>
        <Street />
      </section>
      <HomeGrid />
    </Shell>
  );
}

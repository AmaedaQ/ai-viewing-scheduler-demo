import type { Metadata } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/figtree";
import "./globals.css";
import { agency } from "@/data/homes";

export const metadata: Metadata = {
  metadataBase: new URL("https://ai-viewing-scheduler-demo-amaedas-projects.vercel.app"),
  title: `${agency.name}: homes for sale in ${agency.town} (demo)`,
  description: "A demo property website where every home has its own page and buyers can ask for a viewing at any hour.",
  // The homes are invented, so they must not appear in search results. Remove this for a real agency.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}

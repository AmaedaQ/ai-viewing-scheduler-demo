export type Property = {
  name: string; duration: string; price: string;
  image: string; beds: number; baths: number; size: string;
  address: string; listed: string; status: string;
  rating: number; reviews: number; specialities: string[];
  kind: "House" | "Apartment" | "Valuation";
};

export const clientConfig = {
  businessName: "Hills Estate Agents",
  tagline: "Award-winning estate agents in Salford & Greater Manchester — Sales • Lettings • Mortgages",
  ownerName: "Martin Hill",
  phone: "0161 707 4900",
  address: "Sentinel House, Albert Street, Eccles, Manchester M30 0SS",
  hours: "Viewings by appointment — 7 days a week",
  primaryColor: "#1B4D2E",
  accentColor: "#B98A2F",
  bannerNotice: "",
  services: [
    {
      name: "Viewing — Mather Road, Eccles", duration: "60 mins", price: "Offers in excess of £210,000",
      image: "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200&q=80&auto=format&fit=crop",
      beds: 3, baths: 1, size: "1,240 sq ft", address: "Mather Road, Eccles, Manchester M30",
      listed: "Listed 3 days ago", status: "New",
      rating: 4.9, reviews: 214, kind: "House",
      specialities: ["Accompanied viewings 7 days a week", "Proof of funds checked in chat", "Chain-free seller — ready to move"],
    },
    {
      name: "Viewing — Corbel House, Clifton Road, Eccles", duration: "60 mins", price: "Offers in excess of £180,000",
      image: "https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=1200&q=80&auto=format&fit=crop",
      beds: 2, baths: 1, size: "980 sq ft", address: "Corbel House, Clifton Road, Eccles, Manchester M30",
      listed: "Listed 6 days ago", status: "New",
      rating: 4.8, reviews: 167, kind: "Apartment",
      specialities: ["Ground-floor apartment with garden", "Ideal first home or buy-to-let", "Video tours available"],
    },
    {
      name: "Viewing — Mitchell Street, Monton", duration: "60 mins", price: "Offers in excess of £270,000",
      image: "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&q=80&auto=format&fit=crop",
      beds: 3, baths: 2, size: "1,480 sq ft", address: "Mitchell Street, Monton, Eccles, Manchester M30",
      listed: "Listed 2 days ago", status: "New",
      rating: 5.0, reviews: 98, kind: "House",
      specialities: ["Extended family home near Monton Green", "Driveway + garage", "Evening viewings available"],
    },
    {
      name: "Free Home Valuation — sell with Hills", duration: "45 mins", price: "Free",
      image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80&auto=format&fit=crop",
      beds: 0, baths: 0, size: "", address: "Your home — valued in person or by video",
      listed: "Free · No obligation", status: "Valuation",
      rating: 4.9, reviews: 900, kind: "Valuation",
      specialities: ["Comparable sales from the last 6 months", "Honest price — no inflated valuations", "No obligation, no pressure"],
    },
  ] as Property[],
  availableSlots: [
    "Monday 10:00 AM",
    "Monday 2:00 PM",
    "Tuesday 11:00 AM",
    "Wednesday 10:00 AM",
    "Saturday 11:00 AM",
  ],
};
export type ClientConfig = typeof clientConfig;

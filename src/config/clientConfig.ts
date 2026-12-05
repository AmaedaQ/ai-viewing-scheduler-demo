export const clientConfig = {
  businessName: "Hills Estate Agents",
  tagline: "Award-winning estate agents in Salford & Greater Manchester — Sales \u2022 Lettings \u2022 Mortgages",
  ownerName: "Martin Hill",
  phone: "0161 707 4900",
  address: "Sentinel House, Albert Street, Eccles, Manchester M30 0SS",
  hours: "Viewings by appointment \u2014 7 days a week",
  primaryColor: "#14532D",
  accentColor: "#0F172A",
  bannerNotice: "After-Hours Demo Mode: Book a viewing 24/7 \u2014 the AI viewing assistant is always online.",
  services: [
    { name: "Viewing \u2014 Mather Road, Eccles", duration: "60 mins", price: "Offers in excess of \u00A3210,000" },
    { name: "Viewing \u2014 Corbel House, Clifton Road, Eccles", duration: "60 mins", price: "Offers in excess of \u00A3180,000" },
    { name: "Viewing \u2014 Mitchell Street, Monton", duration: "60 mins", price: "Offers in excess of \u00A3270,000" },
    { name: "Free Home Valuation \u2014 sell with Hills", duration: "45 mins", price: "Free" },
  ],
  availableSlots: [
    "Monday 10:00 AM",
    "Monday 2:00 PM",
    "Tuesday 11:00 AM",
    "Wednesday 10:00 AM",
    "Saturday 11:00 AM",
  ],
};
export type ClientConfig = typeof clientConfig;

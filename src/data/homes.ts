// Everything here is invented: the agency, the town, the homes and the prices.
export const agency = { name: "Lantern Row", town: "Marrow Bay", strap: "An invented estate agency, built as a demo" };

export type Look = {
  w: number; floors: number; bays: number; roof: "gable" | "hip" | "flat" | "steep";
  body: string; roofColor: string; door: string; doorBay: number; garage?: boolean; balcony?: boolean;
};
/** Rooms as you see them when the front of the house opens, left to right. */
export type Kind = "sit" | "eat" | "cook" | "sleep" | "wash" | "work" | "hall" | "car";
export type Inside = { floor: string; at: number | "roof" | "garage"; rooms: { name: string; share: number; size: string; kind: Kind }[] };
export type Room = { name: string; x: number; y: number; w: number; h: number };
export type Home = {
  slug: string; street: string; area: string; kind: string; price: number; beds: number; baths: number; sqft: number; year: number;
  status: "For sale" | "Under offer"; headline: string; description: string; goodToKnow: string[]; look: Look; plan: Room[]; inside: Inside[];
};

export const homes: Home[] = [
  {
    slug: "14-lantern-row", street: "14 Lantern Row", area: "Old Harbour", kind: "Terraced house", price: 485000, beds: 3, baths: 2, sqft: 1420, year: 1912, status: "For sale",
    headline: "A tall harbour terrace with the kitchen at the back, where the light is",
    description: "Three floors, two living rooms and a kitchen that opens straight onto the yard. The top bedroom looks over the rooftops to the water.",
    goodToKnow: ["Street parking with a resident permit", "Roof replaced in 2021", "The third bedroom is small: 8 ft by 9 ft"],
    look: { w: 120, floors: 3, bays: 2, roof: "gable", body: "#B9553F", roofColor: "#3B2F3A", door: "#F2C14E", doorBay: 0 },
    inside: [
      { floor: "Ground floor", at: 0, rooms: [{ name: "Living room", share: 0.55, size: "15 × 12 ft", kind: "sit" }, { name: "Kitchen", share: 0.45, size: "18 × 9 ft", kind: "cook" }] },
      { floor: "First floor", at: 1, rooms: [{ name: "Main bedroom", share: 0.6, size: "15 × 12 ft", kind: "sleep" }, { name: "Bathroom", share: 0.4, size: "9 × 7 ft", kind: "wash" }] },
      { floor: "Second floor", at: 2, rooms: [{ name: "Bedroom 2", share: 0.38, size: "13 × 11 ft", kind: "sleep" }, { name: "Shower room", share: 0.26, size: "6 × 6 ft", kind: "wash" }, { name: "Bedroom 3", share: 0.36, size: "8 × 9 ft", kind: "sleep" }] },
    ],
    plan: [{ name: "Living room", x: 0, y: 0, w: 52, h: 38 }, { name: "Hall", x: 52, y: 0, w: 18, h: 60 }, { name: "Dining", x: 0, y: 38, w: 52, h: 22 }, { name: "Kitchen", x: 0, y: 60, w: 70, h: 30 }, { name: "Yard", x: 70, y: 0, w: 30, h: 90 }],
  },
  {
    slug: "2-saltmarsh-lane", street: "2 Saltmarsh Lane", area: "Eastfield", kind: "Detached house", price: 742000, beds: 4, baths: 3, sqft: 2310, year: 1998, status: "For sale",
    headline: "Room for a big family, a garage, and a garden that gets the evening sun",
    description: "A wide, easy house on a quiet lane. Everyone eats in the kitchen, and the study by the front door has its own entrance.",
    goodToKnow: ["Garage fits one car and bikes", "Annual flood insurance is required", "Ten minutes' walk to Eastfield School"],
    look: { w: 210, floors: 2, bays: 3, roof: "hip", body: "#E4D8C0", roofColor: "#4A5A66", door: "#2F6B5E", doorBay: 1, garage: true },
    inside: [
      { floor: "Ground floor", at: 0, rooms: [{ name: "Study", share: 0.2, size: "10 × 9 ft", kind: "work" }, { name: "Kitchen", share: 0.36, size: "22 × 14 ft", kind: "cook" }, { name: "Shower room", share: 0.14, size: "7 × 6 ft", kind: "wash" }, { name: "Living room", share: 0.3, size: "18 × 14 ft", kind: "sit" }] },
      { floor: "First floor", at: 1, rooms: [{ name: "Main bedroom", share: 0.22, size: "16 × 14 ft", kind: "sleep" }, { name: "En suite", share: 0.12, size: "8 × 6 ft", kind: "wash" }, { name: "Bedroom 2", share: 0.19, size: "12 × 11 ft", kind: "sleep" }, { name: "Bathroom", share: 0.13, size: "9 × 8 ft", kind: "wash" }, { name: "Bedroom 3", share: 0.17, size: "11 × 10 ft", kind: "sleep" }, { name: "Bedroom 4", share: 0.17, size: "10 × 9 ft", kind: "sleep" }] },
      { floor: "Beside the house", at: "garage", rooms: [{ name: "Garage", share: 1, size: "18 × 10 ft", kind: "car" }] },
    ],
    plan: [{ name: "Garage", x: 0, y: 0, w: 28, h: 44 }, { name: "Study", x: 28, y: 0, w: 24, h: 30 }, { name: "Hall", x: 52, y: 0, w: 16, h: 44 }, { name: "Living room", x: 68, y: 0, w: 32, h: 56 }, { name: "Kitchen", x: 0, y: 44, w: 68, h: 46 }, { name: "Utility", x: 68, y: 56, w: 32, h: 34 }],
  },
  {
    slug: "flat-5-the-chandlery", street: "Flat 5, The Chandlery", area: "Old Harbour", kind: "Apartment", price: 318000, beds: 2, baths: 1, sqft: 860, year: 2016, status: "For sale",
    headline: "A corner flat with a balcony over the slipway",
    description: "On the third floor with a lift. The living room has windows on two sides, so it stays bright until evening.",
    goodToKnow: ["Service charge is $210 a month", "One allocated parking space", "No short-term letting allowed"],
    look: { w: 150, floors: 4, bays: 3, roof: "flat", body: "#5F7C8A", roofColor: "#2C3E47", door: "#E9EEF0", doorBay: 1, balcony: true },
    inside: [
      { floor: "Third floor", at: 3, rooms: [{ name: "Bedroom 1", share: 0.23, size: "13 × 11 ft", kind: "sleep" }, { name: "Bathroom", share: 0.17, size: "8 × 7 ft", kind: "wash" }, { name: "Living and kitchen", share: 0.38, size: "21 × 15 ft", kind: "sit" }, { name: "Bedroom 2", share: 0.22, size: "11 × 9 ft", kind: "sleep" }] },
    ],
    plan: [{ name: "Living and kitchen", x: 0, y: 0, w: 58, h: 54 }, { name: "Balcony", x: 0, y: 54, w: 58, h: 16 }, { name: "Hall", x: 58, y: 28, w: 42, h: 14 }, { name: "Bathroom", x: 58, y: 0, w: 42, h: 28 }, { name: "Bedroom 1", x: 58, y: 42, w: 42, h: 28 }, { name: "Bedroom 2", x: 0, y: 70, w: 100, h: 20 }],
  },
  {
    slug: "31-ropewalk", street: "31 Ropewalk", area: "Ropewalk", kind: "Cottage", price: 396000, beds: 2, baths: 1, sqft: 940, year: 1874, status: "Under offer",
    headline: "The small house with the steep roof everyone photographs",
    description: "Low ceilings downstairs, a real fireplace and two bedrooms under the eaves. The garden is long and wild at the far end.",
    goodToKnow: ["Listed building: changes need permission", "Stairs are steep", "Shared path along the side"],
    look: { w: 130, floors: 1, bays: 2, roof: "steep", body: "#F0EDE4", roofColor: "#7A4B35", door: "#3C6E9C", doorBay: 0 },
    inside: [
      { floor: "Ground floor", at: 0, rooms: [{ name: "Sitting room", share: 0.38, size: "14 × 12 ft", kind: "sit" }, { name: "Kitchen", share: 0.36, size: "16 × 9 ft", kind: "cook" }, { name: "Bathroom", share: 0.26, size: "7 × 6 ft", kind: "wash" }] },
      { floor: "Under the roof", at: "roof", rooms: [{ name: "Bedroom 1", share: 0.5, size: "12 × 11 ft", kind: "sleep" }, { name: "Bedroom 2", share: 0.5, size: "10 × 9 ft", kind: "sleep" }] },
    ],
    plan: [{ name: "Sitting room", x: 0, y: 0, w: 56, h: 50 }, { name: "Stairs", x: 56, y: 0, w: 16, h: 50 }, { name: "Bathroom", x: 72, y: 0, w: 28, h: 50 }, { name: "Kitchen", x: 0, y: 50, w: 100, h: 40 }],
  },
  {
    slug: "8-orchard-close", street: "8 Orchard Close", area: "Eastfield", kind: "Semi-detached house", price: 529000, beds: 3, baths: 2, sqft: 1580, year: 1964, status: "For sale",
    headline: "Three good bedrooms at the end of a close where children still play outside",
    description: "Extended at the back in 2019 to make one big kitchen and living space. The front room closes off for quiet work.",
    goodToKnow: ["Driveway for two cars", "Loft is boarded, not converted", "Heating system is from 2019"],
    look: { w: 160, floors: 2, bays: 2, roof: "gable", body: "#8FA98F", roofColor: "#51413A", door: "#C8553D", doorBay: 1 },
    inside: [
      { floor: "Ground floor", at: 0, rooms: [{ name: "Front room", share: 0.3, size: "13 × 12 ft", kind: "work" }, { name: "Kitchen and living", share: 0.48, size: "26 × 15 ft", kind: "cook" }, { name: "Shower room", share: 0.22, size: "7 × 5 ft", kind: "wash" }] },
      { floor: "First floor", at: 1, rooms: [{ name: "Main bedroom", share: 0.3, size: "14 × 12 ft", kind: "sleep" }, { name: "Bathroom", share: 0.2, size: "8 × 7 ft", kind: "wash" }, { name: "Bedroom 2", share: 0.26, size: "12 × 10 ft", kind: "sleep" }, { name: "Bedroom 3", share: 0.24, size: "9 × 8 ft", kind: "sleep" }] },
    ],
    plan: [{ name: "Front room", x: 0, y: 0, w: 50, h: 36 }, { name: "Hall", x: 50, y: 0, w: 22, h: 36 }, { name: "Shower room", x: 72, y: 0, w: 28, h: 36 }, { name: "Kitchen and living", x: 0, y: 36, w: 100, h: 54 }],
  },
];

export const money = (n: number) => `$${n.toLocaleString("en-US")}`;
export const findHome = (slug: string) => homes.find(h => h.slug === slug);

// Weekly viewing times. One agent does the viewings, so a time is used once across all homes.
export const viewingTimes = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].flatMap(d =>
  (d === "Saturday" ? ["10:00 AM", "11:00 AM", "12:00 PM"] : ["10:00 AM", "12:00 PM", "3:00 PM", "5:30 PM"]).map(t => `${d} ${t}`),
);

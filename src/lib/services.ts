import {
  Trash2,
  Truck,
  Armchair,
  HardHat,
  Package,
  Recycle,
  Droplets,
  Car,
  AlertTriangle,
  type LucideIcon,
} from "lucide-react";

export type Service = {
  slug: string;
  title: string;
  icon: LucideIcon;
  short: string;
  description: string;
  includes: string[];
  startingPrice: string;
  image: string;
  isHazardous?: boolean;
};

export const SERVICES: Service[] = [
  {
    slug: "moving",
    title: "Moving Help",
    icon: Truck,
    short:
      "$25/hr per worker · 3hr minimum · $200 min charge. Apartment move-in/move-out, storage unit moves.",
    description:
      "Local moves done right. We bring blankets, straps, and dollies. Apartments, storage units, and small-to-mid homes around Jackson MS. Pricing negotiable depending on project scope.",
    includes: [
      "Loading & unloading",
      "Furniture pads & straps",
      "Dollies and equipment",
      "Careful handling, no rush",
    ],
    startingPrice: "$25/hr per worker",
    image: "https://images.unsplash.com/photo-1600518464441-9154a4dea21b?w=800&auto=format&fit=crop",
  },
  {
    slug: "junk-removal",
    title: "Junk Removal",
    icon: Trash2,
    short:
      "16 cu yd load from $325. Full household or office cleanouts — old furniture, appliances, trash, and more.",
    description:
      "From a single item to a full estate cleanout, our crew handles the lifting, loading, and disposal so you don't have to. We sort for donation and recycling whenever possible.",
    includes: [
      "3-man crew + truck",
      "All labor and hauling",
      "Donation & recycling sorting",
      "Site swept clean after",
    ],
    startingPrice: "$325 per 16 cu yd load",
    image: "https://images.unsplash.com/photo-1581579186913-45ac3e6e3dd2?w=800&auto=format&fit=crop",
  },
  {
    slug: "debris-hauling",
    title: "Debris Removal",
    icon: HardHat,
    short:
      "Construction debris from $325 flat. Cabinet demolition ~$50/hr (scope-dependent). We handle the heavy stuff.",
    description:
      "Post-renovation cleanup, storm debris, fence demo, yard waste — we move the heavy material your trash service won't touch.",
    includes: [
      "Heavy material handling",
      "Yard & construction debris",
      "Tarped loads",
      "Licensed disposal sites",
    ],
    startingPrice: "$325 flat",
    image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800&auto=format&fit=crop",
  },
  {
    slug: "vehicle-haul-off",
    title: "Vehicle Haul-Off",
    icon: Car,
    short:
      "Cars, trucks & scrap metal removal. $50 – $100 small fee. We haul away old vehicles and scrap responsibly.",
    description:
      "Have an old car, truck, or scrap vehicle taking up space? We remove vehicles and transport them to scrap yards or recycling facilities. Small fee applies based on size and location.",
    includes: [
      "Car, truck & scrap removal",
      "Transport to scrap yards",
      "Paperwork assistance",
      "Licensed disposal",
    ],
    startingPrice: "$50 – $100",
    image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&auto=format&fit=crop",
  },
  {
    slug: "pressure-washing",
    title: "Pressure Washing",
    icon: Droplets,
    short:
      "Per sq ft — quote after measurement. Photos required for estimate. Driveways, patios, decks, exteriors.",
    description:
      "Professional pressure washing for driveways, sidewalks, patios, decks, and building exteriors. Pricing provided after on-site or photo-based measurement. Contact us with photos for a fast quote.",
    includes: [
      "Driveways & sidewalks",
      "Patios & decks",
      "Building exteriors",
      "Photo-based quotes",
    ],
    startingPrice: "Per sq ft",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&auto=format&fit=crop",
  },
  {
    slug: "packing-loading",
    title: "Packing & Loading",
    icon: Package,
    short:
      "Part of our moving service. We pack, wrap, and load your belongings safely into the truck.",
    description:
      "Already have a rental truck or pod? We provide the muscle: careful packing, wrapping, and Tetris-tight loading.",
    includes: [
      "Wrapping & padding",
      "Box packing if needed",
      "Tight, secure loading",
      "Hourly or flat rate",
    ],
    startingPrice: "Included with moving",
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&auto=format&fit=crop",
  },
  {
    slug: "scrap-metal",
    title: "Scrap Metal",
    icon: Recycle,
    short:
      "Old appliances, metal scraps. Small removal fee applies. We recycle scrap metal responsibly.",
    description:
      "Appliances, water heaters, swing sets, fencing, vehicle parts — if it's metal, we recycle it the right way.",
    includes: [
      "Appliance removal",
      "Recycling to local yards",
      "No EPA-listed items",
      "Free quote",
    ],
    startingPrice: "Small fee applies",
    image: "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?w=800&auto=format&fit=crop",
  },
  {
    slug: "hazardous-cleanup",
    title: "Hazardous Cleanup",
    icon: AlertTriangle,
    short:
      "Rotten food/meat removal. Deep freezer $400–$450. Hazmat fees apply. Photos required.",
    description:
      "We handle what others won't. Rotten food, contaminated appliances, and hazardous waste removed safely with proper protective equipment and disposal protocols. Additional hazmat fees apply.",
    includes: [
      "Rotten meat & food waste",
      "Contaminated appliances",
      "Proper PPE & disposal",
      "Biohazard protocols",
    ],
    startingPrice: "$200 – $500",
    image: "https://images.unsplash.com/photo-1581579186913-45ac3e6e3dd2?w=800&auto=format&fit=crop",
    isHazardous: true,
  },
];

export const TIME_SLOTS = [
  { value: "morning", label: "Morning (8am – 12pm)" },
  { value: "afternoon", label: "Afternoon (12pm – 5pm)" },
  { value: "evening", label: "Evening (5pm – 7pm)" },
];

export const CITIES = [
  "Jackson",
  "Ridgeland",
  "Madison",
  "Brandon",
  "Flowood",
  "Pearl",
  "Byram",
  "Clinton",
  "Richland",
  "Florence",
  "Terry",
  "Raymond",
  "Hattiesburg",
  "Meridian",
  "Vicksburg",
  "Natchez",
  "Greenwood",
  "Greenville",
  "Tupelo",
  "Columbus",
  "Gulfport",
  "Biloxi",
  "McComb",
  "Laurel",
  "Brookhaven",
  "Canton",
  "Yazoo City",
  "Starkville",
];

export const BUSINESS = {
  name: "Kingdom Come Services",
  phone: "(601) 555-0198",
  phoneHref: "tel:+16015550198",
  email: "hello@kingdomcomeservices.com",
  city: "Jackson, MS",
  hours: "Mon–Sat 7AM–7PM | Sun: On Request",
};

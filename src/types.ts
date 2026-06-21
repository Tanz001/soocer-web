export interface Player {
  id: string;
  name: string;
  number: string;
  position: string;
  club: string;
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defense: number;
  physical: number;
  bgGlow: string;
  avatarSeed: string; // Used to generate or reference distinct card styles
}

export interface MatchHighlight {
  id: string;
  title: string;
  subtitle: string;
  timestamp: string;
  opponents: string;
  poster: string;
  duration: string;
}

export interface StatHUD {
  label: string;
  value: number;
  suffix: string;
  desc: string;
}

export interface GearProduct {
  id: string;
  name: string;
  tagline: string;
  price: string;
  colors: { name: string; hex: string; ballColorHex: string; ambientColorHex: string }[];
  description: string;
  specs: string[];
}

export interface Fixture {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeLogo: string;
  awayLogo: string;
  date: string;
  time: string;
  stadium: string;
  status: string;
}

export interface NewsCard {
  id: string;
  title: string;
  category: string;
  date: string;
  size: 'large' | 'medium' | 'small';
  img: string;
  readTime: string;
}

export const PLAYERS_DATA: Player[] = [
  {
    id: "p1",
    name: "AURELIEN KANTE",
    number: "08",
    position: "MIDFIELD GENERAL",
    club: "CHAMPIONS FC",
    pace: 89,
    shooting: 84,
    passing: 94,
    dribbling: 91,
    defense: 88,
    physical: 86,
    bgGlow: "rgba(216, 178, 92, 0.15)",
    avatarSeed: "midfielder"
  },
  {
    id: "p2",
    name: "LEO BENZEMA",
    number: "09",
    position: "RUTHLESS STRIKER",
    club: "CHAMPIONS FC",
    pace: 93,
    shooting: 96,
    passing: 85,
    dribbling: 92,
    defense: 42,
    physical: 88,
    bgGlow: "rgba(63, 163, 77, 0.15)",
    avatarSeed: "striker"
  },
  {
    id: "p3",
    name: "MARCO SILVA",
    number: "04",
    position: "TITAN DEFENDER",
    club: "CHAMPIONS FC",
    pace: 84,
    shooting: 62,
    passing: 81,
    dribbling: 78,
    defense: 95,
    physical: 92,
    bgGlow: "rgba(62, 124, 255, 0.15)",
    avatarSeed: "defender"
  },
  {
    id: "p4",
    name: "VALENTINA ROSS",
    number: "10",
    position: "WING MAESTRO",
    club: "CHAMPIONS FC",
    pace: 96,
    shooting: 88,
    passing: 90,
    dribbling: 97,
    defense: 35,
    physical: 74,
    bgGlow: "rgba(216, 178, 92, 0.2)",
    avatarSeed: "winger"
  }
];

export const HIGHLIGHTS: MatchHighlight[] = [
  {
    id: "m1",
    title: "THE ECLIPSE DERBY",
    subtitle: "STUNNING 30-YARD VOLLEY SEALS THE TRIPLE COUPE",
    timestamp: "LIVE NOW - 89th MINUTE",
    opponents: "CHAMPIONS FC vs ROYAL UNITED",
    poster: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=1200",
    duration: "4:12"
  },
  {
    id: "m2",
    title: "REIGNING IN THE RAIN",
    subtitle: "TACTICAL MASTERCLASS INDEED UNDER MONSOON LIGHTS",
    timestamp: "2 DAYS AGO",
    opponents: "ATHLETICO ATOMS vs CHAMPIONS FC",
    poster: "https://images.unsplash.com/photo-1544698310-74ea9d1c8258?auto=format&fit=crop&q=80&w=1200",
    duration: "6:45"
  },
  {
    id: "m3",
    title: "EUROPA FINALS PRE-REEL",
    subtitle: "A HISTORIC BACKSTAGE LOOK AT TRAINING SESSIONS",
    timestamp: "1 WEEK AGO",
    opponents: "CHAMPIONS ROADSHOW MINDS",
    poster: "https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=1200",
    duration: "9:20"
  }
];

export const STATS: StatHUD[] = [
  { label: "SEASON GOALS", value: 142, suffix: "", desc: "All competitions championship-high score count" },
  { label: "PASS ACCURACY", value: 92.4, suffix: "%", desc: "Highest distribution efficiency in mid-tier leagues" },
  { label: "CLEAN SHEETS", value: 38, suffix: "", desc: "Solid line-defending locking down inside boxes" },
  { label: "POSSESSION RATE", value: 58.7, suffix: "%", desc: "Dominant control and tactical spacing gameplay" },
  { label: "SPRINT DENSITY", value: 450, suffix: " KM", desc: "High-intensity forward runs mapped per match session" },
  { label: "STADIUM FANS", value: 65, suffix: "K+", desc: "Average weekly stadium energy attendance rate" }
];

export const GEAR_DATA: GearProduct = {
  id: "air-carbon",
  name: "AIR-CARBON PRO '26",
  tagline: "FORGED IN PRESSURE. REFINED BY SCIENCE.",
  price: "€279.99",
  colors: [
    { name: "AURUM GOLD", hex: "#D8B25C", ballColorHex: "#D8B25C", ambientColorHex: "#2b220d" },
    { name: "PITCH GREEN", hex: "#3FA34D", ballColorHex: "#3FA34D", ambientColorHex: "#0d2b15" },
    { name: "ELECTRIC BLUE", hex: "#3E7CFF", ballColorHex: "#3E7CFF", ambientColorHex: "#0d1a2b" },
    { name: "STEALTH NOIR", hex: "#222222", ballColorHex: "#333333", ambientColorHex: "#111111" }
  ],
  description: "Crafted with dynamic multi-layer thermoplastic cover meshes, micro-textured panels for precision swerves, and aerodynamically optimized grooves. Tuned for award-winning ball trajectory physics.",
  specs: [
    "Draco-compressed polymer core base structural composite",
    "Micro-convex textured dimples mimicking elite flight control",
    "Gold foil thermobonded dual-stitch alignment lines",
    "Responsive cushioning bladder absorbing heavy kinetic impacts"
  ]
};

export const FIXTURES: Fixture[] = [
  {
    id: "f1",
    homeTeam: "CHAMPIONS FC",
    awayTeam: "MADRID ACADEMY",
    homeLogo: "🏆",
    awayLogo: "👑",
    date: "JUNE 25, 2026",
    time: "20:45 CET",
    stadium: "GOLDEN DOME THEATER",
    status: "UPCOMING"
  },
  {
    id: "f2",
    homeTeam: "MILAN CLUB",
    awayTeam: "CHAMPIONS FC",
    homeLogo: "🛡️",
    awayLogo: "🏆",
    date: "JULY 02, 2026",
    time: "19:00 CET",
    stadium: "THE NEST COLOSEUM",
    status: "UPCOMING"
  },
  {
    id: "f3",
    homeTeam: "CHAMPIONS FC",
    awayTeam: "MUNCHEN SPURS",
    homeLogo: "🏆",
    awayLogo: "🎖️",
    date: "JULY 10, 2026",
    time: "21:00 CET",
    stadium: "GOLDEN DOME THEATER",
    status: "UPCOMING"
  },
  {
    id: "f4",
    homeTeam: "LONDON UNITED",
    awayTeam: "CHAMPIONS FC",
    homeLogo: "🦁",
    awayLogo: "🏆",
    date: "JULY 18, 2026",
    time: "18:30 GMT",
    stadium: "THE APEX STADIUM",
    status: "UPCOMING"
  }
];

export const NEWS: NewsCard[] = [
  {
    id: "n1",
    title: "HOW THE MODERN THERMOBONDED EMBOSS CHANGED THE SPEED PHYSICS OF FOOTBALLS",
    category: "AERODYNAMICS",
    date: "JUNE 18, 2026",
    size: "large",
    img: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800",
    readTime: "5 MIN READ"
  },
  {
    id: "n2",
    title: "THE MIDFIELD GENERAL AURELIEN KANTE SECURES GOLD BALL NOMINATION FIRST LISTINGS",
    category: "NEWS",
    date: "JUNE 15, 2026",
    size: "medium",
    img: "https://images.unsplash.com/photo-1518063319789-7217e6706b04?auto=format&fit=crop&q=80&w=800",
    readTime: "3 MIN READ"
  },
  {
    id: "n3",
    title: "INSIDE THE GOLDEN DOME: ARCHITECTS DISCLOSE FLOODLIGHT DESIGN OF THE FUTURE",
    category: "STADIUMS",
    date: "JUNE 12, 2026",
    size: "medium",
    img: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?auto=format&fit=crop&q=80&w=800",
    readTime: "4 MIN READ"
  },
  {
    id: "n4",
    title: "FITTING THE CHROME CLEATS: TESTING ADVANCED BOOT TRACTIONS",
    category: "GEAR ANALYSIS",
    date: "JUNE 09, 2026",
    size: "small",
    img: "https://images.unsplash.com/photo-1544698310-74ea9d1c8258?auto=format&fit=crop&q=80&w=600",
    readTime: "7 MIN READ"
  },
  {
    id: "n5",
    title: "STREAK STATISTICS: ARE WE WITNESSING THE LONGEST UNBEATEN RUN IN HISTORY?",
    category: "DATA HUD",
    date: "JUNE 05, 2026",
    size: "large",
    img: "https://images.unsplash.com/photo-1511886929837-354d827aae26?auto=format&fit=crop&q=80&w=800",
    readTime: "6 MIN READ"
  }
];

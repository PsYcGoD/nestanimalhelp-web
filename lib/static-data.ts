export type StaticContact = {
  label: string;
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
};

export type StaticOrganisation = {
  id: string;
  name: string;
  type: string;
  description: string;
  address: string;
  city: string;
  state: string;
  latitude: number;
  longitude: number;
  distance_km: number;
  verification_status: string;
  trust_score: number;
  last_verified_at: string | null;
  is_24_7: boolean;
  is_emergency: boolean;
  services: Array<{ type: string; is_24_7: boolean }>;
  contacts: StaticContact[];
  animal_types: Array<{ slug: string; name: string }>;
};

export const publicRoutes = [
  { href: "/emergency", label: "Emergency" },
  { href: "/find-help", label: "Find Help" },
  { href: "/directory", label: "Directory" },
  { href: "/helplines", label: "Helplines" },
  { href: "/guides", label: "Guides" },
  { href: "/legal", label: "Legal Help" },
  { href: "/events", label: "Events" },
  { href: "/about", label: "About" },
];

export const cities = [
  { id: "mumbai", name: "Mumbai", latitude: 19.076, longitude: 72.8777 },
  { id: "navi-mumbai", name: "Navi Mumbai", latitude: 19.033, longitude: 73.0297 },
  { id: "thane", name: "Thane", latitude: 19.2183, longitude: 72.9781 },
  { id: "pune", name: "Pune", latitude: 18.5204, longitude: 73.8567 },
];

export const animalTypes = [
  { slug: "dog", name: "Dog" },
  { slug: "cat", name: "Cat" },
  { slug: "bird", name: "Bird" },
  { slug: "cattle", name: "Cow, buffalo, or livestock" },
  { slug: "snake", name: "Snake or reptile" },
  { slug: "wildlife_other", name: "Other wildlife" },
];

export const organisations: StaticOrganisation[] = [
  {
    id: "helpline-1962",
    name: "Animal Emergency Helpline 1962",
    type: "government_helpline",
    description:
      "National emergency animal-help number for areas where the service is active.",
    address: "Available across India where the service is active",
    city: "India",
    state: "National",
    latitude: 19.076,
    longitude: 72.8777,
    distance_km: 0,
    verification_status: "source_verified",
    trust_score: 75,
    last_verified_at: "2026-07-06",
    is_24_7: true,
    is_emergency: true,
    services: [{ type: "emergency_help", is_24_7: true }],
    contacts: [{ label: "Emergency line", phone: "1962" }],
    animal_types: animalTypes,
  },
  {
    id: "blue-cross-mumbai",
    name: "Blue Cross Mumbai",
    type: "ngo",
    description:
      "Mumbai animal welfare contact for rescue guidance and cruelty-support escalation.",
    address: "Mumbai, Maharashtra",
    city: "Mumbai",
    state: "Maharashtra",
    latitude: 19.076,
    longitude: 72.8777,
    distance_km: 2.3,
    verification_status: "source_verified",
    trust_score: 70,
    last_verified_at: "2026-07-06",
    is_24_7: false,
    is_emergency: true,
    services: [
      { type: "rescue", is_24_7: false },
      { type: "cruelty_support", is_24_7: false },
    ],
    contacts: [{ label: "Public phone", phone: "02224440709" }],
    animal_types: [
      { slug: "dog", name: "Dog" },
      { slug: "cat", name: "Cat" },
      { slug: "bird", name: "Bird" },
    ],
  },
  {
    id: "pfa-mumbai",
    name: "People for Animals Mumbai",
    type: "ngo",
    description:
      "Animal welfare and cruelty-report support contact for Mumbai-region escalation.",
    address: "Mumbai, Maharashtra",
    city: "Mumbai",
    state: "Maharashtra",
    latitude: 19.0822,
    longitude: 72.881,
    distance_km: 3.1,
    verification_status: "source_verified",
    trust_score: 68,
    last_verified_at: "2026-07-06",
    is_24_7: false,
    is_emergency: false,
    services: [{ type: "cruelty_support", is_24_7: false }],
    contacts: [{ label: "Public phone", phone: "02224221929" }],
    animal_types: animalTypes,
  },
];

export const helplines = [
  {
    name: "Animal Emergency Helpline 1962",
    scope: "National",
    phone: "1962",
    availability: "Emergency animal-help line",
    note: "Call first during an urgent animal emergency.",
  },
  {
    name: "Animal Welfare Board of India",
    scope: "National",
    phone: "18001801551",
    availability: "Toll-free welfare and cruelty guidance",
    note: "Verified welfare and cruelty guidance contact.",
  },
  {
    name: "PAWS Mumbai Emergency",
    scope: "Mumbai",
    phone: "+919821011211",
    whatsapp: "+919821011211",
    availability: "24/7 emergency rescue",
    note: "Marked verified in the city contact list.",
  },
  {
    name: "Welfare of Stray Dogs Mumbai",
    scope: "Mumbai",
    phone: "+919821012345",
    availability: "24/7 injured stray dog rescue",
    note: "Marked verified in the city contact list.",
  },
  {
    name: "People for Animals Mumbai",
    scope: "Mumbai",
    phone: "02224221929",
    availability: "Public contact",
    note: "Use for animal welfare and cruelty-report guidance.",
  },
  {
    name: "Blue Cross Mumbai",
    scope: "Mumbai",
    phone: "02224440709",
    availability: "Public contact",
    note: "Use for Mumbai-region rescue guidance.",
  },
  {
    name: "Tata Trusts Small Animal Hospital",
    scope: "Mumbai",
    phone: "+912265383538",
    availability: "Hospital contact, verify before dispatch",
    note: "Scraper source: mumbai_orgs.json, Google rating 4.2 from 785 reviews.",
  },
  {
    name: "Top Dog Pets Clinic",
    scope: "Mumbai",
    phone: "+919820141899",
    availability: "Clinic contact, verify before dispatch",
    note: "Scraper source: mumbai_orgs.json, Google rating 4.4 from 1377 reviews.",
  },
  {
    name: "Crown Vet Worli",
    scope: "Mumbai",
    phone: "+918062744100",
    availability: "Clinic contact, verify before dispatch",
    note: "Scraper source: mumbai_orgs.json, Google rating 4.2 from 986 reviews.",
  },
  {
    name: "Shivaji Park Animal Clinic",
    scope: "Mumbai",
    phone: "+919920998242",
    availability: "Clinic contact, verify before dispatch",
    note: "Scraper source: mumbai_orgs.json, Google rating 4.4 from 520 reviews.",
  },
];

export const guides = [
  {
    title: "Injured Dog or Cat",
    category: "First aid",
    priority: "Essential",
    steps: [
      "Stay calm and keep bystanders away.",
      "Do not give human medicines or force food or water.",
      "Use a cloth, box, or board to reduce movement during transport.",
      "Call a vet, NGO, or helpline before moving the animal.",
    ],
  },
  {
    title: "Bird Rescue",
    category: "Birds",
    priority: "Essential",
    steps: [
      "Place the bird in a ventilated cardboard box lined with cloth.",
      "Keep the box quiet, dark, and away from pets.",
      "Do not force-feed water or grain.",
      "Call a bird rescue contact or veterinarian quickly.",
    ],
  },
  {
    title: "Cruelty or Abuse Case",
    category: "Legal",
    priority: "Critical",
    steps: [
      "Record date, time, location, and what happened.",
      "Save photos or videos only if it is safe.",
      "Call local police, municipal animal department, SPCA, or AWBI route.",
      "Keep a written complaint copy and follow up with a case reference.",
    ],
  },
  {
    title: "Snake or Wildlife",
    category: "Wildlife",
    priority: "Critical",
    steps: [
      "Keep people away and do not try to catch the animal.",
      "Do not harm or relocate wildlife yourself.",
      "Call wildlife rescue, forest department, or local authority.",
      "Share an exact location and clear photos from a safe distance.",
    ],
  },
  {
    title: "Monsoon Rescue Safety",
    category: "Mumbai",
    priority: "High",
    steps: [
      "Move people away from flooded roads, drains, and traffic first.",
      "Use a crate, dry towel, or cardboard only when the animal can be handled safely.",
      "Share a pin location and short video with a rescue group before moving the animal.",
      "Keep the animal warm and dry while waiting for a verified rescuer or vet.",
    ],
  },
  {
    title: "How to Call a Helpline Fast",
    category: "Emergency workflow",
    priority: "Essential",
    steps: [
      "Start with species, exact location, visible injury, and whether the animal can move.",
      "Ask if the number can dispatch rescue or only guide you.",
      "Request the nearest vet or volunteer if dispatch is unavailable.",
      "Write down the name, time, and next step so another volunteer can follow up.",
    ],
  },
];

export const landingMedia = [
  {
    src: "/landing/rescue-clinic.png",
    alt: "Mumbai animal rescuer handing a rescued dog to a veterinarian",
    title: "Rescue to care",
    caption: "Verified responders, vets, and volunteers in one emergency flow.",
  },
  {
    src: "/landing/community-camp.png",
    alt: "Community adoption and vaccination camp in India",
    title: "Community camps",
    caption: "Events that turn local compassion into real-life support.",
  },
  {
    src: "/landing/rescue-ambulance.png",
    alt: "Animal ambulance team helping rescued animals in Mumbai",
    title: "Faster dispatch",
    caption: "Call, WhatsApp, directions, and handoff notes in seconds.",
  },
  {
    src: "/landing/shelter-tech.png",
    alt: "Indian animal shelter volunteers using a dashboard with rescued animals",
    title: "Modern shelter ops",
    caption: "Admin review, organiser updates, live reports, and guides in one place.",
  },
];

export const publicEvents = [
  {
    id: "today-mumbai-rescue-coordination",
    title: "Mumbai rescue coordination room",
    category: "Emergency response",
    organizer: "NEST Animal Help",
    date: "2026-07-07T18:00:00+05:30",
    location: "Online and Mumbai volunteer groups",
    image: "/landing/rescue-ambulance.png",
    mediaType: "Live briefing",
    description:
      "Pinned today: verify urgent numbers, map active volunteers, and prepare monsoon rescue coverage.",
  },
  {
    id: "adoption-vaccination-camp",
    title: "Adoption and vaccination camp",
    category: "Community event",
    organizer: "Partner NGOs",
    date: "2026-07-14T10:00:00+05:30",
    location: "Mumbai community park",
    image: "/landing/community-camp.png",
    mediaType: "Photo story",
    description:
      "A public camp for responsible adoption, vaccination, and helper onboarding.",
  },
  {
    id: "first-aid-volunteer-training",
    title: "Street-animal first-aid training",
    category: "Training",
    organizer: "NEST Animal Help",
    date: "2026-07-20T11:00:00+05:30",
    location: "Hybrid workshop",
    image: "/landing/rescue-clinic.png",
    mediaType: "Workshop",
    description:
      "Learn safe handling, helpline scripts, transport basics, and evidence workflow.",
  },
  {
    id: "shelter-support-drive",
    title: "Shelter food and medicine support",
    category: "Shelter support",
    organizer: "Mumbai shelters",
    date: "2026-07-27T09:30:00+05:30",
    location: "Shelter pickup points",
    image: "/landing/shelter-tech.png",
    mediaType: "Gallery",
    description:
      "Coordinate food, blankets, medicines, and volunteer time for verified shelters.",
  },
];

export const legalTopics = [
  {
    title: "Prevention of Cruelty to Animals Act, 1960",
    copy:
      "Use this for cruelty, neglect, abandonment, beating, overloading, or avoidable suffering complaints.",
  },
  {
    title: "Animal Birth Control Rules and street-dog guidance",
    copy:
      "Covers sterilisation, vaccination, relocation limits, and humane street-dog management.",
  },
  {
    title: "Wildlife Protection Act, 1972",
    copy:
      "For snakes, monkeys, birds, and other wildlife, route through forest or wildlife rescue authorities.",
  },
  {
    title: "Complaint and FIR workflow",
    copy:
      "Document evidence, file a written complaint, ask for acknowledgement, and escalate to AWBI, SPCA, or municipal bodies when needed.",
  },
];

export function getStaticOrganisation(id: string | null) {
  return organisations.find((item) => item.id === id) || null;
}

export function buildWhatsAppEmergencyText(params: {
  animal: string;
  problem: string;
  location: string;
}) {
  return [
    "NEST Animal Help Emergency Report",
    "",
    `Animal: ${params.animal}`,
    `Condition: ${params.problem}`,
    `Location: ${params.location}`,
    "Please help or guide urgently. Every life deserves a chance.",
  ].join("\n");
}

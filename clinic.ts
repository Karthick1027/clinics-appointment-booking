export const c = {
  name: "Elara Clinic",
  logo: "/mark.svg",
  tagline: "Personalised care for every generation",
  hero: "/hero.webp",
  colors: {
    green: "#075E54",
    teal: "#128C7E",
    mint: "#EAF6F2",
    paper: "#F8FBF9",
    white: "#FFFFFF",
    ink: "#25332F",
    muted: "#718078",
  },
  city: "Dubai, UAE",
  address: "",
  phone: "",
  whatsapp: "",
  email: "",
  map: "",
  social: {} as Record<string, string>,
  hours: "Mon – Sat, 9:00 AM – 8:00 PM",
  booking: {
    api: "/api/requests",
    zone: "Asia/Dubai",
    days: [1, 2, 3, 4, 5, 6],
    times: [
      "09:00",
      "10:00",
      "11:00",
      "12:00",
      "14:00",
      "15:00",
      "16:00",
      "17:00",
      "18:00",
      "19:00",
    ],
  },
  about:
    "At Elara, we bring family medicine, dentistry and skin care together under one roof. Your visit starts with a conversation about what matters most to you.",
  philosophy:
    "We make space for questions. From your first conversation in a private consultation room to a follow-up after treatment, our team explains each option and helps you decide what fits your everyday life.",
  services: [
    {
      id: "general",
      name: "General Consultation",
      image: "/0.webp",
      text: "Everyday health concerns, routine checkups and ongoing care for your family.",
      detail:
        "Talk through changes in your health and review your history with a family doctor. Together you can plan an examination, discuss any tests and decide when to check in again.",
    },
    {
      id: "dental",
      name: "Dental Care",
      image: "/1.webp",
      text: "Gentle dental examinations, cleaning and personalised treatment planning.",
      detail:
        "Your dentist will ask about sensitivity and your daily routine, examine your teeth and gums and walk you through options for preventive or restorative care.",
    },
    {
      id: "skin",
      name: "Skin Care",
      image: "/2.webp",
      text: "Individual consultations for acne, sensitive skin and changing skin needs.",
      detail:
        "Discuss your skin history, current products and goals. Your dermatologist can review affected areas and explain a routine and follow-up plan tailored to you.",
    },
  ],
  doctors: [
    {
      id: "omar",
      name: "Dr. Omar Faris",
      specialty: "Family Medicine",
      service: "general",
      image: "/3.webp",
      bio: "Omar helps families plan routine checkups and coordinate ongoing care.",
    },
    {
      id: "maya",
      name: "Dr. Maya Rao",
      specialty: "Dentistry",
      service: "dental",
      image: "/4.webp",
      bio: "Maya takes time to explain dental procedures to patients who feel nervous about their visit.",
    },
    {
      id: "lina",
      name: "Dr. Lina Chen",
      specialty: "Dermatology",
      service: "skin",
      image: "/5.webp",
      bio: "Lina works with patients to simplify their skin care routines and track changes over time.",
    },
  ].map((d) => ({
    ...d,
    qualifications: "Not supplied",
    experience: "Not supplied",
    availability: "By request during clinic hours",
  })),
  facilities: [
    ["Reception & waiting area", "/6.webp"],
    ["Consultation room", "/7.webp"],
    ["Dental suite", "/8.webp"],
  ],
  reviews: [
    [
      "A. K.",
      "General Consultation",
      "I had time to ask every question on my list. I left knowing exactly what to do next.",
    ],
    [
      "S. M.",
      "Dental Care",
      "The dentist talked me through each step and gave me time to settle in.",
    ],
  ],
  faq: [
    [
      "How can I book an appointment?",
      "Send a request with your preferred time. Please wait for the clinic to confirm before visiting.",
    ],
    [
      "Can I choose my preferred doctor?",
      "Yes. Select a department to see the doctors who offer that service.",
    ],
    ["What are the clinic opening hours?", ""],
    [
      "Can I reschedule my appointment?",
      "Contact reception with your appointment reference and preferred new date.",
    ],
    [
      "Should I bring previous medical reports?",
      "Bring any relevant reports, a medication list and your questions.",
    ],
    [
      "Which payment methods are accepted?",
      "Please check payment options and insurance coverage with reception before your visit.",
    ],
  ],
};
export const now = () =>
  new Intl.DateTimeFormat("sv-SE", {
    timeZone: c.booking.zone,
    dateStyle: "short",
    timeStyle: "short",
    hour12: false,
  }).format(new Date());
export function validSlot(date: string, time: string) {
  const day = new Date(date + "T00:00:00Z");
  return (
    Number.isFinite(+day) &&
    day.toISOString().slice(0, 10) === date &&
    c.booking.days.includes(day.getUTCDay()) &&
    c.booking.times.includes(time) &&
    date + " " + time > now()
  );
}
export const phonePattern = "\\+?[0-9]{7,15}";

import { z } from "zod";
export const org = {
  name: "Binyui Mobile Health Outreach",
  email: "binyuimobilehealthoutreach@gmail.com",
  nigeria: "2347079677218",
  international: "237674269027",
  address: "No. 12 Mary Slessor, Calabar",
  registration: "CAC/BNY/MHO/2024/1189",
  scuml: "SC 091401521",
};
export const tiers = [
  { amount: "₦5,000", description: "Provides basic medication for 1 person", icon: "medication" },
  {
    amount: "₦20,000",
    description: "Provides a full first aid kit for emergency response",
    icon: "kit",
  },
  {
    amount: "₦50,000",
    description: "Supports treatment for 10 less privileged patients",
    icon: "care",
  },
  {
    amount: "₦100,000+",
    description: "Sponsors a community sensitization program",
    icon: "community",
  },
];
export const programs = [
  {
    number: "01",
    title: "Free medical aid",
    fullTitle: "Free Medical Aid to the Less Privileged",
    description:
      "Bringing consultations, health checks, basic treatment and free medication to children, women, older people and families who need them most.",
    icon: "care",
  },
  {
    number: "02",
    title: "Emergency response",
    fullTitle: "Emergency Response",
    description:
      "Showing up when every moment matters. First aid, stabilization and rapid care for accident victims and public health emergencies.",
    icon: "emergency",
  },
  {
    number: "03",
    title: "Training & sensitization",
    fullTitle: "Training & Community Sensitization",
    description:
      "Equipping communities with first aid skills and practical knowledge about hygiene, disease prevention, maternal health and healthy living.",
    icon: "training",
  },
];
export const crossRiverLGAs = [
  "Abi",
  "Akamkpa",
  "Akpabuyo",
  "Bakassi",
  "Bekwarra",
  "Biase",
  "Boki",
  "Calabar Municipal",
  "Calabar South",
  "Etung",
  "Ikom",
  "Obanliku",
  "Obubra",
  "Obudu",
  "Odukpani",
  "Ogoja",
  "Yakurr",
  "Yala",
] as const;
const name = z.string().trim().min(2, "Please enter your name.").max(100);
const trap = z.string().max(200).default("");
export const contactSchema = z.object({
  name,
  email: z.string().trim().email("Please enter a valid email address.").max(255),
  message: z
    .string()
    .trim()
    .min(10, "Please tell us a little more (at least 10 characters).")
    .max(2000),
  trap,
});
export const volunteerSchema = z.object({
  name,
  lga: z.enum(crossRiverLGAs, { error: "Please select your Local Government Area." }),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{7,25}$/, "Please enter a valid phone number.")
    .refine((value) => value.replace(/\D/g, "").length >= 7, "Please enter a valid phone number."),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\+?[\d\s()-]{7,25}$/, "Please enter a valid WhatsApp number.")
    .refine(
      (value) => value.replace(/\D/g, "").length >= 7,
      "Please enter a valid WhatsApp number.",
    ),
  skill: z.string().trim().min(2, "Please enter your skill or preferred role.").max(150),
  trap,
});
export function whatsapp(message: string, international = false) {
  const safe = z.string().trim().min(1).max(4000).parse(message);
  return `https://wa.me/${international ? org.international : org.nigeria}?text=${encodeURIComponent(safe)}`;
}
export function volunteerWhatsapp(data: unknown) {
  const v = volunteerSchema.parse(data);
  return whatsapp(
    `Hello Binyui, I would like to volunteer.\nName: ${v.name}\nPhone: ${v.phone}\nWhatsApp: ${v.whatsappNumber}\nLGA: ${v.lga}\nSkill / role: ${v.skill}`,
  );
}
export function pageHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | Binyui Mobile Health Outreach` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | Binyui Mobile Health Outreach` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}

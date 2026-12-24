export const photos = {
  emblem: "/emblem.webp",
  care: "/outreach-0.webp",
  outreach: "/outreach-1.webp",
  teamCare: "/outreach-2.webp",
  group: "/outreach-3.webp",
  portrait: "/outreach-4.webp",
};
export const outreachPhotoSlots = [
  { label: "Outreach photo 01", src: photos.care, alt: "Binyui outreach care in the community" },
  { label: "Outreach photo 02", src: photos.outreach, alt: "Binyui community health outreach" },
  { label: "Outreach photo 03", src: photos.teamCare, alt: "Binyui team providing care" },
  { label: "Outreach photo 04", src: photos.group, alt: "Community members at a Binyui outreach" },
  { label: "Outreach photo 05", src: photos.portrait, alt: "Binyui outreach team member" },
  { label: "Outreach photo 06", src: null, alt: "" },
  { label: "Outreach photo 07", src: null, alt: "" },
] as const;

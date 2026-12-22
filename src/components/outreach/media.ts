import emblem from "@/assets/emblem.asset.json";
import care from "@/assets/outreach-0.asset.json";
import outreach from "@/assets/outreach-1.asset.json";
import teamCare from "@/assets/outreach-2.asset.json";
import group from "@/assets/outreach-3.asset.json";
import portrait from "@/assets/outreach-4.asset.json";
export const photos = {
  emblem: emblem.url,
  care: care.url,
  outreach: outreach.url,
  teamCare: teamCare.url,
  group: group.url,
  portrait: portrait.url,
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

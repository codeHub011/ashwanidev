import HOSTELS_DATA from "../../../Data/hostelsData";

/* Constants and helpers of the Hostels section (/campus-life/hostels/...). Content comes from
   src/Data/hostelsData.js; the shared components are in hostelsUi.jsx. */

export const BASE = "/campus-life/hostels";
// Full width from xl (1280px) up, with wider side padding on large screens.
export const CONTAINER = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 xl:max-w-none xl:px-10 2xl:px-14";
export const CARD = "rounded-2xl border border-slate-200 bg-white shadow-sm";

export const TYPE_LABEL = { girls: "Girls' Hostel", boys: "Boys' Hostel", married: "Married Accommodation" };
export const GROUPS = [
  { type: "girls", title: "Girls' Hostels" },
  { type: "boys", title: "Boys' Hostels" },
  { type: "married", title: "Married Accommodation" },
];

export const hostelsOfType = (type) => HOSTELS_DATA.hostels.filter((hostel) => hostel.type === type);
export const findHostel = (slug) => HOSTELS_DATA.hostels.find((hostel) => hostel.slug === slug);
export const hostelPath = (hostel) => `${BASE}/${hostel.slug}`;
// "0120-234 7072" -> "tel:+911202347072"
export const telHref = (phone) => `tel:+91${String(phone).replace(/\D/g, "").replace(/^0/, "")}`;
export const roomsFact = (hostel) => hostel.facilities.find((fact) => /room/i.test(fact.label));

export { HOSTELS_DATA };

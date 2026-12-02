import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { HostelsShell, PersonPhoto, PersonRow, SectionHeading } from "./hostelsUi.jsx";
import { BASE, CARD, HOSTELS_DATA, hostelsOfType } from "./hostelsUtils.js";

const { officials, officeStaff } = HOSTELS_DATA;

// The Chief Wardens look after the boys' or girls' hostels (as listed on each hostel page).
const wardenOf = (role) => {
  if (/girls/i.test(role)) return { count: hostelsOfType("girls").length, label: "girls' hostels" };
  if (/boys/i.test(role)) return { count: hostelsOfType("boys").length, label: "boys' hostels" };
  return null;
};

const OfficialCard = ({ person }) => {
  const charge = wardenOf(person.role);
  return (
    <div className={`${CARD} flex h-full items-center gap-4 p-4 sm:gap-5 sm:p-5`}>
      <PersonPhoto person={person} className="h-32 w-24 shrink-0 rounded-xl shadow-sm ring-1 ring-slate-200 sm:h-40 sm:w-32" />
      <div className="min-w-0">
        <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 ring-1 ring-blue-100">{person.role}</span>
        <p className="mt-2 font-display text-lg font-bold leading-snug text-slate-900 sm:text-xl">{person.name}</p>
        {person.org && <p className="mt-0.5 text-sm text-slate-500">{person.org}</p>}
        {charge && (
          <Link to={`${BASE}#our-hostels`} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline">
            {charge.count} {charge.label} <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
};

const HostelsOfficials = () => (
  <HostelsShell title="Officials & Staff">
    <section aria-labelledby="officials">
      <SectionHeading id="officials" title="Officials" />
      <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {officials.map((person) => (
          <li key={person.name}>
            <OfficialCard person={person} />
          </li>
        ))}
      </ul>
    </section>

    <section aria-labelledby="office-staff">
      <SectionHeading id="office-staff" title="Office Staff" />
      <p className="-mt-2 mb-4 text-sm text-slate-600">DSA / Chief Warden / Chief Proctor Office, Gautam Buddha University</p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {officeStaff.map((person) => (
          <li key={`${person.name}-${person.office}`}>
            <PersonRow person={person} detail={person.office.replace(/, Gautam Buddha University$/, "")} />
          </li>
        ))}
      </ul>
    </section>
  </HostelsShell>
);

export default HostelsOfficials;

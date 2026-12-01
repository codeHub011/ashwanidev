import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Bath, BedDouble, Building2, Layers, Phone, SearchX, Users } from "lucide-react";
import { HostelCard, HostelPhoto, HostelsShell, PersonRow, PhoneLink, SectionHeading, TypeBadge } from "./hostelsUi.jsx";
import { BASE, CARD, HOSTELS_DATA, TYPE_LABEL, findHostel, hostelPath, hostelsOfType } from "./hostelsUtils.js";

const FACT_ICON = [
  [/room/i, BedDouble],
  [/toilet|washroom/i, Bath],
  [/staff/i, Users],
  [/floor/i, Layers],
];
const factIcon = (label) => (FACT_ICON.find(([test]) => test.test(label)) || [null, Building2])[1];

// "1+3" floors on the old site means ground floor plus three.
const factValue = (fact) => (/floor/i.test(fact.label) ? fact.value.replace(/^1\+(\d+)$/, "G + $1") : fact.value);

const NotFound = () => (
  <HostelsShell title="Hostel not found">
    <div className={`${CARD} mx-auto max-w-md p-8 text-center`}>
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
        <SearchX className="h-7 w-7" />
      </span>
      <p className="mt-4 text-sm leading-6 text-slate-600">This hostel page does not exist. All hostels are listed on the Hostels overview.</p>
      <Link to={BASE} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700">
        <ArrowLeft className="h-4 w-4" /> All hostels
      </Link>
    </div>
  </HostelsShell>
);

const Facts = ({ hostel }) => {
  if (!hostel.facilities.length && !hostel.phone) return null;
  return (
    <section aria-labelledby="hostel-facts">
      <h2 id="hostel-facts" className="sr-only">
        Hostel facilities
      </h2>
      <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-2">
        {hostel.facilities.map((fact) => {
          const Icon = factIcon(fact.label);
          return (
            <li key={fact.label} className={`${CARD} flex flex-col gap-2 p-4`}>
              <Icon className="h-5 w-5 text-blue-600" />
              <span className="font-display text-2xl font-bold text-blue-950">{factValue(fact)}</span>
              <span className="text-sm leading-snug text-slate-600">{fact.label}</span>
            </li>
          );
        })}
        {hostel.phone && (
          <li className={`${CARD} col-span-2 flex flex-col gap-2 p-4 md:col-span-1 xl:col-span-2`}>
            <Phone className="h-5 w-5 text-blue-600" />
            <PhoneLink phone={hostel.phone} icon={false} className="font-display text-xl" />
            <span className="text-sm text-slate-600">Caretaker</span>
          </li>
        )}
      </ul>
    </section>
  );
};

const Namesake = ({ namesake }) => {
  const [open, setOpen] = useState(false);
  if (!namesake) return null;
  const paragraphs = open && namesake.full.length ? namesake.full : namesake.intro;
  return (
    <section aria-labelledby="namesake" className={`${CARD} p-5 sm:p-7`}>
      <div className="flex flex-col gap-6 md:flex-row md:items-start">
        {namesake.portrait && (
          <img
            src={namesake.portrait}
            alt={namesake.name}
            loading="lazy"
            decoding="async"
            className="mx-auto w-40 shrink-0 rounded-xl object-cover shadow-sm ring-1 ring-slate-200 sm:w-48 md:mx-0"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-blue-600">The hostel is named after</p>
          <h2 id="namesake" className="mt-1 font-display text-xl font-bold text-blue-950 sm:text-2xl">
            {namesake.name}
          </h2>
          <div className="mt-3 max-w-5xl space-y-3 text-[15px] leading-7 text-slate-700">
            {paragraphs.map((paragraph) => (
              <p key={paragraph.slice(0, 48)}>{paragraph}</p>
            ))}
          </div>
          {open && namesake.source && <p className="mt-3 text-xs text-slate-400">Source: {namesake.source.replace(/^source:\s*/i, "")}</p>}
          {namesake.full.length > 0 && (
            <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-4 text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline">
              {open ? "Show less" : "Read full biography"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
};

const Team = ({ hostel }) => {
  const chiefs = hostel.chiefWardens.map((type) => HOSTELS_DATA.chiefWardens[type]);
  const people = [
    ...hostel.team.map((person) => ({ person, role: person.role, detail: hostel.name })),
    ...chiefs.map((person) => ({ person, role: person.role, detail: "Gautam Buddha University" })),
  ];
  if (!people.length) return null;
  return (
    <section aria-labelledby="hostel-team">
      <SectionHeading id="hostel-team" title="Hostel Team" />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {people.map(({ person, role, detail }) => (
          <li key={`${person.name}-${role}`}>
            <PersonRow person={person} role={role} detail={detail} />
          </li>
        ))}
      </ul>
    </section>
  );
};

const OtherHostels = ({ hostel }) => {
  const same = hostelsOfType(hostel.type);
  const all = HOSTELS_DATA.hostels;
  const i = all.indexOf(hostel);
  const prev = all[(i - 1 + all.length) % all.length];
  const next = all[(i + 1) % all.length];
  const others = same.filter((other) => other !== hostel);
  return (
    <section aria-labelledby="other-hostels">
      {others.length > 0 && (
        <>
          <SectionHeading id="other-hostels" title={`Other ${TYPE_LABEL[hostel.type].replace("Hostel", "Hostels")}`}>
            <Link to={`${BASE}#our-hostels`} className="text-sm font-semibold text-blue-700 hover:underline">
              All hostels
            </Link>
          </SectionHeading>
          <ul className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
            {others.slice(0, 4).map((other) => (
              <li key={other.slug} className="w-64 shrink-0 snap-start sm:w-auto">
                <HostelCard hostel={other} />
              </li>
            ))}
          </ul>
        </>
      )}
      <nav aria-label="Previous and next hostel" className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link to={hostelPath(prev)} className={`${CARD} group flex items-center gap-3 p-4 transition hover:border-blue-200`}>
          <ArrowLeft className="h-5 w-5 shrink-0 text-slate-400 group-hover:text-blue-700" />
          <span className="min-w-0">
            <span className="block text-xs text-slate-500">Previous</span>
            <span className="block truncate text-sm font-semibold text-slate-800 group-hover:text-blue-700">{prev.name}</span>
          </span>
        </Link>
        <Link to={hostelPath(next)} className={`${CARD} group flex items-center justify-end gap-3 p-4 text-right transition hover:border-blue-200`}>
          <span className="min-w-0">
            <span className="block text-xs text-slate-500">Next</span>
            <span className="block truncate text-sm font-semibold text-slate-800 group-hover:text-blue-700">{next.name}</span>
          </span>
          <ArrowRight className="h-5 w-5 shrink-0 text-slate-400 group-hover:text-blue-700" />
        </Link>
      </nav>
    </section>
  );
};

const HostelDetail = () => {
  const { hostelSlug } = useParams();
  const hostel = findHostel(hostelSlug);
  if (!hostel) return <NotFound />;

  return (
    <HostelsShell title={hostel.name}>
      {/* From xl the photo sits beside the facts, close to the photo's real size */}
      <section aria-label={`${hostel.name} photo`} className="space-y-4 xl:grid xl:grid-cols-3 xl:gap-5 xl:space-y-0">
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl bg-slate-100 shadow-sm sm:aspect-[59/20] xl:col-span-2 xl:aspect-auto xl:min-h-[320px]">
          <HostelPhoto hostel={hostel} eager className="absolute inset-0" />
          <TypeBadge type={hostel.type} className="absolute left-3 top-3 shadow-sm sm:left-4 sm:top-4" />
        </div>
        <Facts hostel={hostel} />
      </section>
      <Namesake namesake={hostel.namesake} />
      <Team hostel={hostel} />
      <OtherHostels hostel={hostel} />
    </HostelsShell>
  );
};

export default HostelDetail;

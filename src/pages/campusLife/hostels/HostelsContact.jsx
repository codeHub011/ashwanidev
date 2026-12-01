import React from "react";
import { Link } from "react-router-dom";
import { Building2, ShieldCheck } from "lucide-react";
import { HostelsShell, PhoneLink, SectionHeading } from "./hostelsUi.jsx";
import { BASE, CARD, HOSTELS_DATA, hostelPath } from "./hostelsUtils.js";

const { contacts, hostels } = HOSTELS_DATA;

const key = (s) => s.toLowerCase().replace("shree", "shri").replace("rama bai", "ramabai").replace(/[^a-z]/g, "");
const hostelFor = (place) => hostels.find((hostel) => key(hostel.name) === key(place));

const GROUPS = [
  { id: "girls-hostels", title: "Girls' Hostels", icon: Building2, test: (c) => /girls/i.test(c.place) },
  { id: "boys-hostels", title: "Boys' Hostels", icon: Building2, test: (c) => /boys/i.test(c.place) },
  { id: "gate-security", title: "Gate Security", icon: ShieldCheck, test: (c) => /security/i.test(c.who) },
];

const ContactCard = ({ contact, icon }) => {
  const Icon = icon;
  const hostel = hostelFor(contact.place);
  return (
    <div className={`${CARD} flex items-start gap-3 p-4`}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0">
        {hostel ? (
          <Link to={hostelPath(hostel)} className="font-semibold leading-snug text-slate-900 hover:text-blue-700 hover:underline">
            {hostel.name}
          </Link>
        ) : (
          <p className="font-semibold leading-snug text-slate-900">{contact.place}</p>
        )}
        <p className="text-xs text-slate-500">{contact.who}</p>
        <PhoneLink phone={contact.phone} className="mt-1.5 text-sm" />
      </div>
    </div>
  );
};

const HostelsContact = () => (
  <HostelsShell title="Contact">
    <p className="text-sm text-slate-600">
      Telephone directory of the hostel caretakers and gate security. For the Chief Wardens and the hostel office, see{" "}
      <Link to={`${BASE}/officials`} className="font-semibold text-blue-700 hover:underline">
        Officials &amp; Staff
      </Link>
      .
    </p>
    {GROUPS.map((group) => {
      const list = contacts.filter(group.test);
      if (!list.length) return null;
      return (
        <section key={group.id} aria-labelledby={group.id}>
          <SectionHeading id={group.id} title={group.title} />
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
            {list.map((contact) => (
              <li key={`${contact.place}-${contact.phone}`}>
                <ContactCard contact={contact} icon={group.icon} />
              </li>
            ))}
          </ul>
        </section>
      );
    })}
  </HostelsShell>
);

export default HostelsContact;

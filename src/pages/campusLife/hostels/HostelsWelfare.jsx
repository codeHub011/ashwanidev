import React from "react";
import { HostelsShell, SectionHeading } from "./hostelsUi.jsx";
import { CARD, HOSTELS_DATA } from "./hostelsUtils.js";

const { welfare } = HOSTELS_DATA;

// One committee: a table from md up, stacked cards on phones.
const Committee = ({ committee }) => {
  const withUnit = committee.members.some((member) => "unit" in member);
  return (
    <section aria-labelledby={committee.slug} className="scroll-mt-40" id={`${committee.slug}-section`}>
      <SectionHeading id={committee.slug} title={committee.title}>
        <span className="text-sm text-slate-500">{committee.members.length} members</span>
      </SectionHeading>

      <div className={`${CARD} hidden overflow-hidden md:block`}>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="w-14 px-4 py-3">
                S.No.
              </th>
              {withUnit && (
                <th scope="col" className="w-28 px-4 py-3">
                  Unit
                </th>
              )}
              <th scope="col" className="px-4 py-3">
                Name
              </th>
              <th scope="col" className="w-56 px-4 py-3">
                {withUnit ? "Designation" : "Responsibility"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {committee.members.map((member, i) => (
              <tr key={`${member.name}-${i}`} className="align-top">
                <td className="px-4 py-3 text-slate-400">{i + 1}.</td>
                {withUnit && <td className="px-4 py-3 text-slate-600">{member.unit || "—"}</td>}
                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-900">{member.name}</p>
                  {member.designation && <p className="mt-0.5 text-xs text-slate-500">{member.designation}</p>}
                </td>
                <td className="px-4 py-3 font-medium text-blue-800">{member.role || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ol className="space-y-2 md:hidden">
        {committee.members.map((member, i) => (
          <li key={`${member.name}-${i}`} className={`${CARD} p-4`}>
            <div className="flex items-start justify-between gap-3">
              <p className="font-semibold leading-snug text-slate-900">{member.name}</p>
              {member.role && <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">{member.role}</span>}
            </div>
            {member.designation && <p className="mt-1 text-xs leading-snug text-slate-500">{member.designation}</p>}
            {member.unit && <p className="mt-1 text-xs font-medium text-slate-600">{member.unit}</p>}
          </li>
        ))}
      </ol>

      {committee.note && <p className="mt-3 text-sm text-slate-600">* {committee.note}</p>}
    </section>
  );
};

const HostelsWelfare = () => (
  <HostelsShell title="Student Welfare">
    <nav aria-label="Committees" className="flex flex-wrap gap-2">
      {welfare.map((committee) => (
        <a
          key={committee.slug}
          href={`#${committee.slug}-section`}
          className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-700 ring-1 ring-slate-200 transition hover:text-blue-700 hover:ring-blue-200"
        >
          {committee.title}
        </a>
      ))}
    </nav>
    {welfare.map((committee) => (
      <Committee key={committee.slug} committee={committee} />
    ))}
  </HostelsShell>
);

export default HostelsWelfare;

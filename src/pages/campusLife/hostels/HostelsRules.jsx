import React from "react";
import { ExternalLink, ShieldAlert } from "lucide-react";
import { HostelsShell, SectionHeading } from "./hostelsUi.jsx";
import { CARD, HOSTELS_DATA } from "./hostelsUtils.js";

const { rules } = HOSTELS_DATA;

const HostelsRules = () => (
  <HostelsShell title="Rules">
    <section aria-labelledby="dos-donts">
      <p className="text-xs font-bold uppercase tracking-wide text-blue-600">Student Discipline Norms</p>
      <SectionHeading id="dos-donts" title="Do's & Don'ts" />
      <ol className={`${CARD} divide-y divide-slate-100 overflow-hidden`}>
        {rules.map((rule, i) => (
          <li key={rule.text.slice(0, 40)} className={`flex gap-3 p-4 sm:gap-4 sm:px-5 ${rule.link ? "bg-amber-50/60" : ""}`}>
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700 ring-1 ring-blue-100">{i + 1}</span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="max-w-5xl text-[15px] leading-7 text-slate-700">{rule.text}</p>
              {rule.link && (
                <a
                  href={rule.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-amber-700"
                >
                  <ShieldAlert className="h-4 w-4" /> Submit the Anti-Ragging form <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  </HostelsShell>
);

export default HostelsRules;

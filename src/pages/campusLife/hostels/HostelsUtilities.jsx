import React, { useState } from "react";
import { HostelsShell } from "./hostelsUi.jsx";
import { CARD, HOSTELS_DATA } from "./hostelsUtils.js";

const { utilities } = HOSTELS_DATA;

const UtilityCard = ({ item }) => {
  const [open, setOpen] = useState(false);
  // The full write-up starts with the same summary; show it in place of the summary when opened.
  const more = item.full.length > 0 && item.full.join(" ").length > item.summary.length + 40;
  return (
    <article id={item.slug} className={`${CARD} flex h-full scroll-mt-40 flex-col overflow-hidden`}>
      <div className="aspect-[4/3] overflow-hidden bg-slate-100">
        <img src={item.photo} alt={item.title} loading="lazy" decoding="async" className="h-full w-full object-cover" />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h2 className="font-display text-lg font-bold text-blue-950">{item.title}</h2>
        <div className="mt-2 space-y-3 text-sm leading-6 text-slate-700">
          {(open ? item.full : [item.summary]).map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
        </div>
        {more && (
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-auto self-start pt-3 text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline">
            {open ? "Show less" : "Read more"}
          </button>
        )}
      </div>
    </article>
  );
};

const HostelsUtilities = () => (
  <HostelsShell title="Student Utilities">
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {utilities.map((item) => (
        <li key={item.slug} className="h-full">
          <UtilityCard item={item} />
        </li>
      ))}
    </ul>
  </HostelsShell>
);

export default HostelsUtilities;

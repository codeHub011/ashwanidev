import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";

/*
 * "Hostel Life" section of the Campus Life overview (/campus-life/hero, anchor #hostel-life).
 * A short preview of the Hostels section (/campus-life/hostels), from the same data. The data file
 * (with every hostel's biography) is loaded on its own so it stays out of the main bundle.
 */

const GROUPS = [
  { type: "girls", title: "Girls' Hostels" },
  { type: "boys", title: "Boys' Hostels" },
  { type: "married", title: "Married Accommodation" },
];
const OHMS_URL = "https://ohms.gbu.ac.in";

const HostelLife = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    import("../../Data/hostelsData")
      .then((module) => active && setData(module.default))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="hostel-life" className="relative bg-slate-50 py-6 sm:py-10">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-8 lg:px-16">
        <div className="mx-auto mb-6 max-w-3xl text-center sm:mb-8">
          <h2 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">Hostel Life</h2>
          {data ? <p className="mt-4 text-base leading-7 text-slate-600">{data.about[0]}</p> : <div className="mx-auto mt-4 h-20 max-w-2xl animate-pulse rounded-lg bg-slate-200/70" />}
        </div>

        <ul className="grid gap-4 md:grid-cols-3">
          {GROUPS.map((group) => {
            const list = data ? data.hostels.filter((hostel) => hostel.type === group.type) : [];
            const cover = list.find((hostel) => hostel.photos.length)?.photos[0];
            return (
              <li key={group.type}>
                <Link
                  to="/campus-life/hostels#our-hostels"
                  className="group relative block aspect-[16/10] overflow-hidden rounded-2xl bg-slate-200 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
                >
                  {cover && <img src={cover} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105" />}
                  <span className="absolute inset-0 bg-slate-950/45 transition group-hover:bg-slate-950/55" />
                  <span className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <span className="block min-h-9 font-display text-3xl font-bold">{data ? list.length : ""}</span>
                    <span className="block text-lg font-semibold">{group.title}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link to="/campus-life/hostels" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
            Explore Hostels <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={OHMS_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
          >
            OHMS Portal <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
};

export default HostelLife;

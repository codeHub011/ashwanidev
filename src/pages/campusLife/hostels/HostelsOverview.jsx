import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Ambulance,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  FileText,
  HeartPulse,
  Phone,
  Play,
  ScrollText,
  ShieldCheck,
  Trophy,
  Tv,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { HostelCard, HostelsShell, SectionHeading } from "./hostelsUi.jsx";
import { BASE, CARD, GROUPS, HOSTELS_DATA, TYPE_LABEL, hostelPath, roomsFact } from "./hostelsUtils.js";

const { about, video, links, hostels, officeOrders } = HOSTELS_DATA;

// What every hostel offers, as stated in the old site's "About Hostels" text.
const HIGHLIGHTS = [
  { icon: UtensilsCrossed, label: "Four meals a day" },
  { icon: ShieldCheck, label: "Round-the-clock staff & security" },
  { icon: Users, label: "Wardens living on campus" },
  { icon: Tv, label: "T.T. Room & T.V. Room" },
  { icon: BookOpen, label: "Reading Room" },
  { icon: HeartPulse, label: "First Aid Room" },
  { icon: Trophy, label: "Basketball, badminton & volleyball courts" },
  { icon: Ambulance, label: "24×7 ambulance service" },
];

const EXPLORE = [
  { to: `${BASE}/officials`, icon: Users, title: "Officials & Staff", text: "Chief Wardens, Student Affairs and the hostel office staff." },
  { to: `${BASE}/student-utilities`, icon: HeartPulse, title: "Student Utilities", text: "Dispensary, shopping complex, post office, gym, bank and indoor stadium." },
  { to: `${BASE}/student-welfare`, icon: ShieldCheck, title: "Student Welfare", text: "Proctorial Board and the Sports Committee." },
  { to: `${BASE}/rules`, icon: ScrollText, title: "Rules", text: "Student discipline norms: the do's and don'ts for hostel residents." },
  { to: `${BASE}/contact`, icon: Phone, title: "Contact", text: "Caretaker and gate security telephone numbers." },
];

const formatDate = (iso) => new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

// Every hostel photo, in hostel order (Savitri Bai Phule has two).
const GALLERY = hostels.flatMap((hostel) =>
  hostel.photos.map((src, i) => ({ src, thumb: hostel.thumbs[i] || src, hostel, n: i + 1, of: hostel.photos.length })),
);

const HostelGallery = () => {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  // Only photos that have been shown (and the next one) are put in the page, so the gallery does
  // not load all 17 full-size photos at once.
  const [seen, setSeen] = useState(() => new Set([0, 1]));
  const stripRef = useRef(null);
  const count = GALLERY.length;
  const current = GALLERY[index];

  useEffect(() => {
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (paused || still || count < 2) return undefined;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(timer);
  }, [paused, count]);

  useEffect(() => {
    setSeen((prev) => (prev.has(index) && prev.has((index + 1) % count) ? prev : new Set([...prev, index, (index + 1) % count])));
    // Keep the active thumbnail in view inside the strip (without moving the page).
    const strip = stripRef.current;
    const thumb = strip?.querySelector(`[data-index="${index}"]`);
    if (!strip || !thumb) return;
    if (thumb.offsetLeft < strip.scrollLeft || thumb.offsetLeft + thumb.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2, behavior: "smooth" });
    }
  }, [index, count]);

  const go = (step) => setIndex((i) => (i + step + count) % count);
  const label = (item) => `${item.hostel.name}${item.of > 1 ? `, photo ${item.n} of ${item.of}` : ""}`;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Hostel photo gallery"
      className={`${CARD} p-2 sm:p-3`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-slate-200 sm:aspect-[59/20]">
        {GALLERY.map((item, i) =>
          seen.has(i) ? (
            <img
              key={item.src}
              src={item.src}
              alt={label(item)}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              aria-hidden={i !== index}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${i === index ? "opacity-100" : "opacity-0"}`}
            />
          ) : null,
        )}

        <div className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2" aria-live="polite">
          <Link
            to={hostelPath(current.hostel)}
            className="group inline-flex min-w-0 items-center gap-3 rounded-xl bg-slate-950/70 px-3 py-2 text-white backdrop-blur-sm transition hover:bg-slate-950/85 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="min-w-0">
              <span className="block text-[11px] font-semibold uppercase tracking-wide text-white/70">{TYPE_LABEL[current.hostel.type]}</span>
              <span className="block truncate text-sm font-bold sm:text-base">{current.hostel.name}</span>
            </span>
            <ArrowRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-0.5" />
          </Link>
          <span className="shrink-0 rounded-full bg-slate-950/70 px-2.5 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur-sm">
            {index + 1} / {count}
          </span>
        </div>

        <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow transition hover:bg-white">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next photo" className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow transition hover:bg-white">
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div ref={stripRef} role="tablist" aria-label="Choose a hostel photo" className="no-scrollbar relative mt-2 flex gap-2 overflow-x-auto p-1 sm:mt-3">
        {GALLERY.map((item, i) => (
          <button
            key={item.src}
            type="button"
            role="tab"
            data-index={i}
            aria-selected={i === index}
            aria-label={label(item)}
            title={label(item)}
            onClick={() => setIndex(i)}
            className={`relative h-12 w-[72px] shrink-0 overflow-hidden rounded-lg transition sm:h-14 sm:w-24 ${
              i === index ? "ring-2 ring-blue-600 ring-offset-2 ring-offset-white" : "opacity-60 hover:opacity-100"
            }`}
          >
            <img src={item.thumb} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>
    </section>
  );
};

const QuickLinks = () => {
  const items = [
    { href: links.ohms, external: true, icon: ClipboardList, title: "Online Hostel Management System", sub: "OHMS" },
    { href: links.digiforms, external: true, icon: FileText, title: "Digiforms Portal", sub: "GBU" },
    { href: "#office-orders", icon: ScrollText, title: "Hostel Exemption Office Orders", sub: `${officeOrders.length} orders` },
  ];
  return (
    <div className="grid gap-3 sm:grid-cols-3 xl:h-full xl:grid-cols-1 xl:grid-rows-3">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <a
            key={item.title}
            href={item.href}
            {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={`${CARD} group flex items-center gap-3 p-4 transition hover:border-blue-200 hover:shadow-md`}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 ring-1 ring-blue-100 transition-colors group-hover:bg-blue-600 group-hover:text-white">
              <Icon className="h-5 w-5" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-1 text-sm font-bold leading-snug text-slate-900 group-hover:text-blue-700">
                {item.title}
                {item.external && <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-400" />}
              </span>
              <span className="text-xs text-slate-500">{item.sub}</span>
            </span>
          </a>
        );
      })}
    </div>
  );
};

const Stats = () => {
  const count = (type) => hostels.filter((hostel) => hostel.type === type).length;
  // Rooms as listed on each hostel page ("116/100" = single / double seater)
  const rooms = hostels.reduce((sum, hostel) => {
    const fact = roomsFact(hostel);
    return sum + (fact ? fact.value.split("/").reduce((s, n) => s + (parseInt(n, 10) || 0), 0) : 0);
  }, 0);
  const items = [
    { value: hostels.length, label: "Hostels" },
    { value: count("girls"), label: "Girls' Hostels" },
    { value: count("boys"), label: "Boys' Hostels" },
    { value: count("married"), label: "Married Accommodation" },
    { value: rooms.toLocaleString("en-IN"), label: "Rooms" },
  ];
  return (
    <dl className={`${CARD} grid grid-cols-2 divide-slate-100 sm:grid-cols-5 sm:divide-x`}>
      {items.map((item, i) => (
        <div key={item.label} className={`px-4 py-4 text-center sm:py-5 ${i === items.length - 1 ? "col-span-2 border-t border-slate-100 sm:col-span-1 sm:border-t-0" : i > 1 ? "border-t border-slate-100 sm:border-t-0" : ""}`}>
          <dd className="font-display text-2xl font-bold text-blue-900 sm:text-3xl">{item.value}</dd>
          <dt className="mt-0.5 text-xs font-medium text-slate-500 sm:text-sm">{item.label}</dt>
        </div>
      ))}
    </dl>
  );
};

const Video = () => {
  const [playing, setPlaying] = useState(false);
  return (
    <div className="overflow-hidden rounded-2xl bg-slate-900 shadow-sm">
      <div className="relative aspect-video">
        {playing ? (
          <iframe
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${video}?autoplay=1&rel=0`}
            title="Gautam Buddha University hostels video"
            allow="autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 h-full w-full" aria-label="Play the hostels video">
            <img src="/assets/hostels/overview/video.webp" alt="" loading="lazy" className="h-full w-full object-cover opacity-90 transition group-hover:opacity-100" />
            <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-red-600 text-white shadow-lg transition group-hover:scale-110">
              <Play className="ml-1 h-7 w-7" fill="currentColor" />
            </span>
          </button>
        )}
      </div>
    </div>
  );
};

const About = () => {
  const [open, setOpen] = useState(false);
  const shown = open ? about : about.slice(0, 2);
  return (
    <section aria-labelledby="about-hostels" className="grid items-start gap-6 lg:grid-cols-5 lg:gap-8 2xl:grid-cols-2 2xl:gap-12">
      <div className="lg:col-span-3 2xl:col-span-1">
        <SectionHeading id="about-hostels" title="About Hostels" />
        <div className="space-y-3 text-[15px] leading-7 text-slate-700">
          {shown.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
        </div>
        {about.length > 2 && (
          <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-3 text-sm font-semibold text-blue-700 hover:text-blue-800 hover:underline">
            {open ? "Show less" : "Read more"}
          </button>
        )}
      </div>
      <div className="lg:col-span-2 lg:pt-12 2xl:col-span-1">
        <Video />
      </div>
    </section>
  );
};

const Highlights = () => (
  <section aria-labelledby="hostel-facilities">
    <SectionHeading id="hostel-facilities" title="In Every Hostel" />
    <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
      {HIGHLIGHTS.map((item) => {
        const Icon = item.icon;
        return (
          <li key={item.label} className={`${CARD} flex items-center gap-3 p-4`}>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Icon className="h-5 w-5" />
            </span>
            <span className="text-sm font-semibold leading-snug text-slate-800">{item.label}</span>
          </li>
        );
      })}
    </ul>
  </section>
);

const Directory = () => {
  const [filter, setFilter] = useState("all");
  const tabs = [{ type: "all", title: "All" }, ...GROUPS];
  const shown = useMemo(() => (filter === "all" ? hostels : hostels.filter((hostel) => hostel.type === filter)), [filter]);
  return (
    <section aria-labelledby="our-hostels">
      <SectionHeading id="our-hostels" title="Our Hostels">
        <div role="tablist" aria-label="Filter hostels" className="no-scrollbar -mx-1 flex max-w-full gap-1 overflow-x-auto px-1">
          {tabs.map((tab) => {
            const n = tab.type === "all" ? hostels.length : hostels.filter((hostel) => hostel.type === tab.type).length;
            const active = filter === tab.type;
            return (
              <button
                key={tab.type}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.type)}
                className={`shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${active ? "bg-blue-600 text-white shadow-sm" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:text-blue-700 hover:ring-blue-200"}`}
              >
                {tab.title} <span className={active ? "text-blue-100" : "text-slate-400"}>{n}</span>
              </button>
            );
          })}
        </div>
      </SectionHeading>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
        {shown.map((hostel) => (
          <li key={hostel.slug}>
            <HostelCard hostel={hostel} />
          </li>
        ))}
      </ul>
    </section>
  );
};

const OfficeOrders = () => (
  <section aria-labelledby="office-orders">
    <SectionHeading id="office-orders" title="Hostel Exemption Office Orders" />
    <ol className={`${CARD} divide-y divide-slate-100 overflow-hidden`}>
      {officeOrders.map((order) => (
        <li key={order.file} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4 sm:px-5">
          <span className="hidden h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600 ring-1 ring-red-100 sm:flex">
            <FileText className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold leading-snug text-slate-900 sm:text-[15px]">{order.title}</p>
            <p className="mt-0.5 text-xs text-slate-500">
              <time dateTime={order.date}>{formatDate(order.date)}</time> · PDF
            </p>
          </div>
          <a
            href={order.file}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 self-start rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700 sm:self-auto"
            aria-label={`View ${order.title} (PDF)`}
          >
            View PDF <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </li>
      ))}
    </ol>
  </section>
);

const Explore = () => (
  <section aria-labelledby="explore-hostels">
    <SectionHeading id="explore-hostels" title="More About Hostel Life" />
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {EXPLORE.map((item) => {
        const Icon = item.icon;
        return (
          <li key={item.to}>
            <Link to={item.to} className={`${CARD} group flex h-full flex-col p-4 transition hover:border-blue-200 hover:shadow-md`}>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                <Icon className="h-5 w-5" />
              </span>
              <span className="mt-3 font-display text-base font-bold text-slate-900 group-hover:text-blue-700">{item.title}</span>
              <span className="mt-1 text-sm leading-snug text-slate-500">{item.text}</span>
              <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-blue-700">
                Open <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  </section>
);

const HostelsOverview = () => (
  <HostelsShell title="Hostels">
    {/* From xl the gallery sits beside the quick links, close to the photos' real size */}
    <div className="space-y-4 xl:grid xl:grid-cols-3 xl:gap-5 xl:space-y-0">
      <div className="xl:col-span-2">
        <HostelGallery />
      </div>
      <QuickLinks />
    </div>
    <Stats />
    <About />
    <Highlights />
    <Directory />
    <OfficeOrders />
    <Explore />
  </HostelsShell>
);

export default HostelsOverview;

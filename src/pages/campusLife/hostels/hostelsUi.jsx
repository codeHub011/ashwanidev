import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowRight, Building2, ChevronDown, ExternalLink, LayoutGrid, Phone, ScrollText, ShieldCheck, Store, UserRound, Users } from "lucide-react";
import BannerSection from "../../../components/HeroBanner.jsx";
import SearchableWrapper from "../../../components/Searchbar/SearchableWrapper.jsx";
import { BASE, CARD, CONTAINER, GROUPS, HOSTELS_DATA, TYPE_LABEL, hostelPath, hostelsOfType, roomsFact, telHref } from "./hostelsUtils.js";

/* Shared components of the Hostels section (/campus-life/hostels/...): page shell with the section's
   own tab bar, and the cards used on several pages. Constants and helpers are in hostelsUtils.js. */

const TYPE_BADGE = {
  girls: "bg-rose-50 text-rose-700 ring-rose-100",
  boys: "bg-blue-50 text-blue-700 ring-blue-100",
  married: "bg-amber-50 text-amber-800 ring-amber-100",
};

const initials = (name) =>
  name
    .replace(/^(Dr|Mr|Mrs|Ms|Prof)\.?\s+/i, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

/* ── Section navigation bar ──────────────────────────────────────────── */

const TABS = [
  { label: "Overview", to: BASE, end: true, icon: LayoutGrid },
  { label: "Hostels", menu: true, icon: Building2 },
  { label: "Officials & Staff", to: `${BASE}/officials`, icon: Users },
  { label: "Student Utilities", to: `${BASE}/student-utilities`, icon: Store },
  { label: "Student Welfare", to: `${BASE}/student-welfare`, icon: ShieldCheck },
  { label: "Rules", to: `${BASE}/rules`, icon: ScrollText },
  { label: "Contact", to: `${BASE}/contact`, icon: Phone },
];

const GROUP_DOT = { girls: "bg-rose-500", boys: "bg-blue-600", married: "bg-amber-500" };

// Bottom edge of the site's fixed top bars (90px on phones, 100px from sm up).
const siteHeaderBottom = () => {
  let bottom = 0;
  document.querySelectorAll("nav").forEach((element) => {
    if (getComputedStyle(element).position !== "fixed" || element.dataset.hostelsTabs) return;
    const rect = element.getBoundingClientRect();
    if (rect.top < 60 && rect.height > 0 && rect.height < 160 && rect.width >= window.innerWidth * 0.9) bottom = Math.max(bottom, rect.bottom);
  });
  return Math.round(bottom);
};

const pillClass = (active) =>
  `inline-flex h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-1 ${
    active ? "bg-blue-600 text-white shadow-sm shadow-blue-600/25" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
  }`;

// Soft fade on the edges of the pill strip when it scrolls sideways (phones, tablets).
const edgeMask = ({ left, right }) => {
  if (!left && !right) return undefined;
  const from = left ? "transparent, #000 28px" : "#000";
  const to = right ? "#000 calc(100% - 28px), transparent" : "#000";
  const mask = `linear-gradient(to right, ${from}, ${to})`;
  return { maskImage: mask, WebkitMaskImage: mask };
};

const MenuHostel = ({ hostel }) => {
  const rooms = roomsFact(hostel);
  return (
    <NavLink
      to={hostelPath(hostel)}
      className={({ isActive }) => `group flex items-center gap-3 rounded-xl p-2 transition-colors ${isActive ? "bg-blue-50 ring-1 ring-blue-100" : "hover:bg-slate-50"}`}
    >
      {({ isActive }) => (
        <>
          <span className="h-10 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100 ring-1 ring-slate-200">
            {hostel.thumbs[0] ? (
              <img src={hostel.thumbs[0]} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-slate-400">
                <Building2 className="h-4 w-4" />
              </span>
            )}
          </span>
          <span className="min-w-0">
            <span className={`block truncate text-sm font-semibold ${isActive ? "text-blue-700" : "text-slate-800 group-hover:text-blue-700"}`}>{hostel.name}</span>
            {rooms && (
              <span className="block truncate text-xs text-slate-500">
                {rooms.value} {rooms.label}
              </span>
            )}
          </span>
        </>
      )}
    </NavLink>
  );
};

const HostelsMenu = () => (
  <div id="hostels-menu" className="absolute inset-x-0 top-full border-b border-slate-200 bg-white shadow-xl shadow-slate-900/10">
    <div className={`${CONTAINER} max-h-[calc(100vh-190px)] overflow-y-auto py-5`}>
      <div className="mb-4 flex items-center justify-between gap-4 border-b border-slate-100 pb-3">
        <p className="font-display text-base font-bold text-blue-950">
          All Hostels <span className="ml-1 text-sm font-semibold text-slate-400">{HOSTELS_DATA.hostels.length}</span>
        </p>
        <Link to={`${BASE}#our-hostels`} className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-800">
          View directory <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_2fr_1fr]">
        {GROUPS.map((group) => (
          <div key={group.type} className="min-w-0">
            <p className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              <span className={`h-2 w-2 rounded-full ${GROUP_DOT[group.type]}`} aria-hidden="true" />
              {group.title}
            </p>
            <ul className={`grid gap-1 ${group.type === "boys" ? "sm:grid-cols-2" : ""}`}>
              {hostelsOfType(group.type).map((hostel) => (
                <li key={hostel.slug} className="min-w-0">
                  <MenuHostel hostel={hostel} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const HostelsTabBar = () => {
  const { pathname } = useLocation();
  const [pinnedTop, setPinnedTop] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [edges, setEdges] = useState({ left: false, right: false });
  const slotRef = useRef(null);
  const navRef = useRef(null);
  const stripRef = useRef(null);
  const onHostelPage = HOSTELS_DATA.hostels.some((hostel) => pathname === hostelPath(hostel));

  /* Pinned in script: the site sets overflow-x on <body>, which turns off CSS position: sticky. */
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const slot = slotRef.current;
      if (!slot) return;
      const headerBottom = siteHeaderBottom();
      setPinnedTop(slot.getBoundingClientRect().top <= headerBottom ? headerBottom : null);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  // Which edges of the pill strip have more pills beyond them.
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return undefined;
    const measure = () => {
      const left = strip.scrollLeft > 2;
      const right = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 2;
      setEdges((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
    };
    measure();
    strip.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      strip.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, []);

  // Close the hostels menu on navigation, Escape, or a click elsewhere.
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (event) => event.key === "Escape" && setMenuOpen(false);
    const onPointer = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [menuOpen]);

  // On phones the strip scrolls sideways: keep the active pill in view.
  useEffect(() => {
    const strip = stripRef.current;
    const active = strip?.querySelector('[aria-current="page"], [data-active="true"]');
    if (!strip || !active) return;
    const left = active.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft || left + active.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: Math.max(0, left - 24) });
    }
  }, [pathname]);

  return (
    // The slot keeps the bar's height in the page while the bar itself is pinned.
    <div ref={slotRef} className="h-[65px]">
      <nav
        ref={navRef}
        data-hostels-tabs="true"
        aria-label="Hostels section"
        style={pinnedTop !== null ? { top: pinnedTop } : undefined}
        className={`z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md ${pinnedTop !== null ? "fixed inset-x-0 shadow-md shadow-slate-900/5" : "relative"}`}
      >
        <div className={`${CONTAINER} flex h-16 items-center gap-4`}>
          <Link to={BASE} className="hidden shrink-0 items-center gap-2.5 xl:flex" aria-label="Hostels overview">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/30">
              <Building2 className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block font-display text-[15px] font-bold text-blue-950">GBU Hostels</span>
              <span className="block text-[11px] font-medium text-slate-500">Gautam Buddha University</span>
            </span>
          </Link>
          <span className="hidden h-8 w-px shrink-0 bg-slate-200 xl:block" aria-hidden="true" />

          <div ref={stripRef} style={edgeMask(edges)} className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return tab.menu ? (
                <button
                  key={tab.label}
                  type="button"
                  aria-expanded={menuOpen}
                  aria-controls="hostels-menu"
                  data-active={onHostelPage || undefined}
                  onClick={() => setMenuOpen((open) => !open)}
                  className={pillClass(onHostelPage)}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {tab.label}
                  <ChevronDown className={`h-4 w-4 shrink-0 transition-transform duration-200 ${menuOpen ? "rotate-180" : ""} ${onHostelPage ? "text-blue-100" : "text-slate-400"}`} />
                </button>
              ) : (
                <NavLink key={tab.label} to={tab.to} end={tab.end} className={({ isActive }) => pillClass(isActive)}>
                  <Icon className="h-4 w-4 shrink-0" />
                  {tab.label}
                </NavLink>
              );
            })}
          </div>

          <a
            href={HOSTELS_DATA.links.ohms}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden h-10 shrink-0 items-center gap-2 rounded-full border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700 xl:inline-flex"
          >
            OHMS Portal <ExternalLink className="h-4 w-4 text-slate-400" />
          </a>
        </div>

        {menuOpen && <HostelsMenu />}
      </nav>
    </div>
  );
};

/* ── Page shell ──────────────────────────────────────────────────────── */

export const HostelsShell = ({ title, children }) => {
  // Links such as /campus-life/hostels#our-hostels are scrolled by the site-wide useHashScroll hook.
  useEffect(() => {
    const previous = document.title;
    document.title = title === "Hostels" ? "Hostels | Gautam Buddha University" : `${title} | Hostels | Gautam Buddha University`;
    return () => {
      document.title = previous;
    };
  }, [title]);

  return (
    <SearchableWrapper>
      <div className="min-h-screen bg-slate-50 pb-12 sm:pb-16">
        <BannerSection title={title} bgTheme={11} />
        <HostelsTabBar />
        <div className={`${CONTAINER} space-y-10 pt-6 sm:space-y-12 sm:pt-8`}>{children}</div>
      </div>
    </SearchableWrapper>
  );
};

/* ── Small building blocks ───────────────────────────────────────────── */

export const SectionHeading = ({ id, title, children }) => (
  <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 sm:mb-5">
    <h2 id={id} className="scroll-mt-40 font-display text-xl font-bold text-blue-950 sm:text-2xl">
      {title}
    </h2>
    {children}
  </div>
);

export const TypeBadge = ({ type, className = "" }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${TYPE_BADGE[type]} ${className}`}>{TYPE_LABEL[type]}</span>
);

// The hostel's photo, or a plain placeholder when the old site had none.
export const HostelPhoto = ({ hostel, className = "", eager = false }) =>
  hostel.photos[0] ? (
    <img src={hostel.photos[0]} alt={hostel.name} loading={eager ? "eager" : "lazy"} decoding="async" className={`h-full w-full object-cover ${className}`} />
  ) : (
    <div className={`flex h-full w-full flex-col items-center justify-center gap-2 bg-slate-100 text-slate-400 ${className}`} role="img" aria-label={`${hostel.name} (no photo)`}>
      <Building2 className="h-10 w-10" strokeWidth={1.5} />
    </div>
  );

export const PersonPhoto = ({ person, className = "" }) =>
  person.photo ? (
    <img src={person.photo} alt={person.name} loading="lazy" decoding="async" className={`object-cover object-top ${className}`} />
  ) : (
    <span className={`flex items-center justify-center bg-slate-100 font-display font-bold text-slate-400 ${className}`} aria-hidden="true">
      {initials(person.name) || <UserRound className="h-6 w-6" />}
    </span>
  );

// Compact card: photo on the left, name and role on the right.
export const PersonRow = ({ person, role, detail }) => (
  <div className={`${CARD} flex items-center gap-4 p-4`}>
    <PersonPhoto person={person} className="h-24 w-[72px] shrink-0 rounded-xl" />
    <div className="min-w-0">
      <p className="font-semibold leading-snug text-slate-900">{person.name}</p>
      <p className="mt-0.5 text-sm font-medium text-blue-700">{role ?? person.role}</p>
      {detail && <p className="mt-1 text-xs leading-snug text-slate-500">{detail}</p>}
    </div>
  </div>
);

export const HostelCard = ({ hostel }) => {
  const rooms = roomsFact(hostel);
  const warden = hostel.team.find((person) => person.role === "Warden");
  return (
    <Link
      to={hostelPath(hostel)}
      className={`${CARD} group relative flex h-full flex-col overflow-hidden transition duration-300 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2`}
    >
      <div className="aspect-[16/9] overflow-hidden bg-slate-100">
        <HostelPhoto hostel={hostel} className="transition duration-500 group-hover:scale-105" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <TypeBadge type={hostel.type} className="self-start" />
        <h3 className="mt-2 font-display text-base font-bold leading-snug text-slate-900 group-hover:text-blue-700">{hostel.name}</h3>
        <dl className="mt-2 space-y-1 text-sm text-slate-600">
          {rooms && (
            <div className="flex gap-1.5">
              <dt className="sr-only">Rooms</dt>
              <dd>
                <span className="font-semibold text-slate-800">{rooms.value}</span> {rooms.label}
              </dd>
            </div>
          )}
          {warden && (
            <div className="flex gap-1.5">
              <dt className="text-slate-500">Warden:</dt>
              <dd className="font-medium text-slate-700">{warden.name}</dd>
            </div>
          )}
        </dl>
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-sm font-semibold text-blue-700">
          View hostel <span aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  );
};

export const PhoneLink = ({ phone, className = "", icon = true }) => (
  <a href={telHref(phone)} className={`inline-flex items-center gap-1.5 font-semibold text-blue-700 hover:text-blue-800 hover:underline ${className}`}>
    {icon && <Phone className="h-4 w-4 shrink-0" />}
    {phone}
  </a>
);


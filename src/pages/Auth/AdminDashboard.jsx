import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Save,
  Award,
  ArrowLeft,
  RotateCcw,
  LogOut,
  Shield,
  Users,
  UserPlus,
  School,
  CalendarDays,
  Newspaper,
  Bell,
  Images,
  Clock,
  Pencil,
  Trash2,
  Plus,
  KeyRound,
  Search,
  ListFilter,
  Download,
  Upload,
  Activity,
  AlertTriangle,
  Eye,
  EyeOff,
  FileText,
  BriefcaseBusiness,
  Sparkles,
  Cpu,
  Loader2,
  CheckCircle2,
  X,
  User,
  Megaphone,
  ArrowUp,
  ArrowDown,
  ClipboardList,
  Zap,
  Mail,
  Send,
  RefreshCw,
  XCircle,
  CheckCircle,
  Clock3,
  AlertCircle,
  BarChart3,
  MessageSquareWarning,
} from "lucide-react";
import GrievanceAdminTab from "../../components/grievance/GrievanceAdminTab";
import ConfirmModal from "../../components/ui/ConfirmModal";
import FileUploadField from "../../components/ui/FileUploadField";
import {
  DEFAULT_SCHOOL_DASHBOARD_DATA,
  SCHOOL_DASHBOARD_STORAGE_KEY,
} from "../../Data/schoolDashboardData";
import {
  SCHOOLS_META,
  getSchoolByApiParam,
  getSchoolByName,
  resolveSchool,
} from "../../Data/schoolsMeta";
import {
  ADMIN_PORTAL_ACCOUNTS_KEY,
  DEFAULT_ADMIN_PORTAL_ACCOUNTS,
} from "../../Data/adminDashboardData";
import {
  DEFAULT_TENDERS,
  TENDERS_STORAGE_KEY,
  getTenderAutoHideDate,
  isTenderActive,
  splitTendersByStatus,
} from "../../Data/tendersData";
/* Semester Registration is held back from this release, so its modules are not
   committed. Keeping the import live breaks the deployment build with
   "Could not resolve ../../services/registrationControl". Restore this import
   (and delete the stubs below) when the feature ships.
import { getFullRegistrationControl, setGlobalRegistration, setSchoolRegistration, REASON_OPTIONS } from '../../services/registrationControl';
*/
const getFullRegistrationControl = () => ({ global: { active: false }, schools: {} });
const setGlobalRegistration = () => {};
const setSchoolRegistration = () => {};
const REASON_OPTIONS = [];
import {
  createTender,
  deleteTender,
  listTenders,
  updateTender,
} from "../../services/tendersService";
import {
  createAdminAccount,
  deleteAdminAccount,
  dispatchCredentialEmails,
  listAdminAccountAuditLogs,
  listAdminAccounts,
  updateAdminAccount,
} from "../../services/adminAccountsService";
import {
  createFacultyProfile,
  deleteFacultyProfile,
  listFacultyProfiles,
  updateFacultyProfile,
} from "../../services/facultyService";
import { logoutPortalSession } from "../../services/sessionManager";
import { parseImageUrl } from "../../utils/imageUtils.js";
import {
  createRecruitment,
  deleteRecruitment,
  listRecruitments,
  toRecruitmentDashboardShape,
  updateRecruitment,
} from "../../services/recruitmentsService";
import {
  DEFAULT_RECRUITMENT_DASHBOARD_DATA,
  RECRUITMENT_DASHBOARD_STORAGE_KEY,
} from "../../Data/recruitmentData";
import {
  listSchools,
  updateSchool,
} from "../../services/schoolsService";
import {
  listBookingRequests,
  approveBookingRequest,
  rejectBookingRequest,
  listFacilityInCharges,
  updateFacilityInCharge,
} from "../../services/bookingService";
import {
  listItcellMembers,
  createItcellMember,
  updateItcellMember,
} from "../../services/itcellService";
import {
  listFacultyRegistrationRequests,
  approveFacultyRegistration,
  rejectFacultyRegistration,
} from "../../services/facultyRegistrationService";
import { facilities } from "../../components/bookingData/facilities";
import UniversityStatsManager from "../../components/admin/UniversityStatsManager";
/* Semester Registration is held back from this release — the modules below are
   not shipped, so the imports stay commented and the tab is hidden. Restore the
   two imports (and drop the stubs) when the feature goes live.
import { fetchAllRegistrations } from "../../services/semesterRegistrationService";
import { parseDriveLink } from "../../Data/semesterRegistrationData";
*/
const fetchAllRegistrations = async () => ({ data: [] });
const parseDriveLink = (url) => parseImageUrl(url);

import AnnouncementManager from "../../components/announcement/AnnouncementManager";
import ClubManager from "../../components/clubs/manage/ClubManager";
import SchoolHomeEditor from "../../components/schoolHome/SchoolHomeEditor";
import VisitorsManager from "../../components/visitors/VisitorsManager";
import CampusClubsManager from "../../components/campusClubs/CampusClubsManager";
import { VISITORS_KEY, VISITORS_SCHOOL_CODE } from "../../components/visitors/visitorsModel";
import ApprovalQueue from "../../components/announcement/ApprovalQueue";
import { listPendingAnnouncements } from "../../services/announcementsAdminService";
import {
  fetchAllTickerNotices,
  createTickerNotice,
  updateTickerNotice,
  deleteTickerNotice,
} from "../../services/tickerNoticesService";
import AnalyticsTab from "../../components/admin/AnalyticsTab";
import SubscribersTab from "../../components/admin/SubscribersTab";

const EMPTY_SCHOOL_DATA = {
  schoolName: "",
  schoolCode: "",
  deanName: "",
  email: "",
  phone: "",
  websiteUrl: "",
  address: "",
  bannerImage: "",
  schoolDescription: "",
  events: [],
  news: [],
  notices: [],
  newsletters: [],
  eventGallery: [],
  tabContent: {}
};

const deepClone = (value) => JSON.parse(JSON.stringify(value));
const ensureArray = (value, fallback) => (Array.isArray(value) ? value : fallback);
const ADMIN_ACTIVITY_LOG_KEY = "gbu_admin_activity_log";
const FACULTY_MAIL_QUEUE_KEY = "gbu_faculty_mail_queue";

const toList = (value) => {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const parseCsvRow = (line) => {
  const result = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (ch === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  result.push(current.trim());
  return result;
};

const toBool = (value, fallback = false) => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const normalized = value.trim().toLowerCase();
    if (normalized === "true" || normalized === "yes" || normalized === "1") return true;
    if (normalized === "false" || normalized === "no" || normalized === "0") return false;
  }
  return fallback;
};

const resolveDepartmentName = (schoolMeta, departmentInput) => {
  const fallback = String(departmentInput || "").trim();
  if (!schoolMeta || !fallback) return fallback;
  const needle = fallback.toLowerCase();
  const match = (schoolMeta.departments || []).find((dept) =>
    [dept.id, dept.shortName, dept.name]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase() === needle),
  );
  return match?.name || fallback;
};

const getApiErrorMessage = (error, fallback) => {
  const baseMessage = error?.response?.data?.message || error?.message || fallback || "Request failed";
  const errors = Array.isArray(error?.response?.data?.errors) ? error.response.data.errors : [];
  const detail = errors
    .map((item) => String(item?.message || "").trim())
    .filter(Boolean)
    .join(" | ");
  return detail ? `${baseMessage} | ${detail}` : baseMessage;
};

const cardClass = "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm";
const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition-all focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20";

const NOTICES_FIELDS = [
  { key: "title", label: "Notice Title", required: true },
  { key: "date", label: "Date", type: "date", required: true },
  { key: "type", label: "Type", type: "select", options: ["General", "Academic", "Examination", "Admission", "Placement", "Tenders", "Important", "Sports", "NSS/NCC", "Research", "Student Corner"], required: true },
  { key: "priority", label: "Priority", type: "select", options: ["medium", "low", "high"], required: true },
  { key: "level", label: "Announcement Level", type: "select", options: ["college", "school"], required: true },
  { key: "pdfUrl", label: "PDF URL", required: true },
  { key: "content", label: "Content", type: "textarea", required: true },
];

const NOTICES_TEMPLATE = {
  title: "",
  date: "",
  type: "General",
  priority: "medium",
  level: "college",
  pdfUrl: "",
  content: "",
};

const EVENTS_FIELDS = [
  { key: "title", label: "Event Title", required: true },
  { key: "date", label: "Date", type: "date", required: true },
  { key: "startsAt", label: "Starts At (e.g. 10:00 AM)" },
  { key: "endDate", label: "End Date", type: "date" },
  { key: "endsAt", label: "Ends At (e.g. 04:00 PM)" },
  { key: "time", label: "Time Description (e.g. 10:00 AM - 04:00 PM)" },
  { key: "venue", label: "Venue (e.g. Seminar Hall)", required: true },
  { key: "location", label: "Location (e.g. ICT Block)" },
  { key: "type", label: "Type", type: "select", options: ["Seminar", "Workshop", "Conference", "Competition", "Sports", "Cultural", "Guest Lecture", "Orientation", "Convocation", "Other"], required: true },
  { key: "mode", label: "Mode", type: "select", options: ["Offline", "Online", "Hybrid"], required: true },
  { key: "organizer", label: "Organizer (e.g. School Office)", required: true },
  { key: "attendees", label: "Expected Attendees", type: "number" },
  { key: "price", label: "Price / Registration Fee" },
  { key: "tags", label: "Tags (comma separated)" },
  { key: "image", label: "Image URL" },
  { key: "imageLink", label: "Image Click Link" },
  { key: "coverImageUrl", label: "Cover Image URL" },
  { key: "images", label: "Gallery Images (comma separated URLs)" },
  { key: "registrationUrl", label: "Registration Link / URL" },
  { key: "level", label: "Announcement Level", type: "select", options: ["college", "school"], required: true },
  { key: "description", label: "Description", type: "textarea", required: true },
];

const EVENTS_TEMPLATE = {
  title: "",
  date: "",
  startsAt: "",
  endDate: "",
  endsAt: "",
  time: "",
  venue: "",
  location: "",
  type: "Seminar",
  mode: "Offline",
  organizer: "",
  attendees: 0,
  price: "Free",
  tags: "",
  image: "",
  imageLink: "",
  coverImageUrl: "",
  images: "",
  registrationUrl: "",
  level: "college",
  description: "",
};

const NEWS_FIELDS = [
  { key: "title", label: "News Title", required: true },
  { key: "date", label: "Date", type: "date", required: true },
  { key: "category", label: "Category", type: "select", options: ["Academic", "Research", "Technology", "Sports", "Environment", "Awards & Recognition", "Cultural", "Other"], required: true },
  { key: "priority", label: "Priority", type: "select", options: ["medium", "low", "high"], required: true },
  { key: "level", label: "Announcement Level", type: "select", options: ["college", "school"], required: true },
  { key: "excerpt", label: "Excerpt (Short Summary)", type: "textarea", required: true },
  { key: "content", label: "Content (Full Details)", type: "textarea", required: true },
  { key: "author", label: "Author" },
  { key: "department", label: "Department" },
  { key: "tags", label: "Tags (comma separated)" },
  { key: "featured", label: "Featured News", type: "boolean" },
  { key: "views", label: "Views Count", type: "number" },
  { key: "likes", label: "Likes Count", type: "number" },
  { key: "image", label: "Image URL" },
  { key: "imageLink", label: "Image Click Link" },
  { key: "coverImageUrl", label: "Cover Image URL" },
  { key: "pdfUrl", label: "PDF URL" },
  { key: "link", label: "External Link" },
  { key: "status", label: "Status", type: "select", options: ["published", "draft"], required: true },
];

const NEWS_TEMPLATE = {
  title: "",
  date: "",
  category: "Academic",
  author: "School Office",
  department: "",
  tags: "",
  priority: "medium",
  featured: false,
  views: 0,
  likes: 0,
  image: "",
  imageLink: "",
  coverImageUrl: "",
  pdfUrl: "",
  link: "",
  excerpt: "",
  content: "",
  level: "college",
  status: "published",
};

const NEWSLETTERS_FIELDS = [
  { key: "title", label: "Title", required: true },
  { key: "date", label: "Date", type: "date", required: true },
  { key: "issueNumber", label: "Issue Number (e.g. Vol. 1, Issue 2)", required: true },
  { key: "category", label: "Category", type: "select", options: ["Monthly Digest", "Special Edition", "Annual Report", "Academic Update", "Student Newsletter", "Other"], required: true },
  { key: "views", label: "Views Count", type: "number" },
  { key: "coverImage", label: "Cover Image URL", required: true },
  { key: "imageLink", label: "Image Click Link" },
  { key: "pdfLink", label: "PDF Link / URL", required: true },
  { key: "excerpt", label: "Excerpt (Short Summary)", type: "textarea", required: true },
  { key: "content", label: "Content (Full Details)", type: "textarea", required: true },
  { key: "isPublished", label: "Published", type: "boolean", required: true },
];

const NEWSLETTERS_TEMPLATE = {
  title: "",
  date: "",
  category: "Monthly Digest",
  issueNumber: "",
  views: 0,
  coverImage: "",
  imageLink: "",
  pdfLink: "",
  excerpt: "",
  content: "",
  isPublished: true,
};

const GALLERY_FIELDS = [
  { key: "title", label: "Gallery Title", required: true },
  { key: "eventDate", label: "Event Date", type: "date", required: true },
  { key: "category", label: "Category", type: "select", options: ["Events", "Research", "Sports", "Cultural", "Infrastructure", "Other"], required: true },
  { key: "imageUrl", label: "Image 1 URL", required: true },
  { key: "imageUrl2", label: "Image 2 URL" },
  { key: "imageUrl3", label: "Image 3 URL" },
  { key: "imageUrl4", label: "Image 4 URL" },
  { key: "imageLink", label: "Image Click Link" },
];

const GALLERY_TEMPLATE = {
  title: "",
  eventDate: "",
  category: "Events",
  imageUrl: "",
  imageUrl2: "",
  imageUrl3: "",
  imageUrl4: "",
  imageLink: "",
};

const FIELDS_CONFIG = {
  notices: NOTICES_FIELDS,
  news: NEWS_FIELDS,
  events: EVENTS_FIELDS,
  newsletters: NEWSLETTERS_FIELDS,
  eventGallery: GALLERY_FIELDS,
};

const tabs = [
  { id: "overview", label: "Overview", icon: Shield },
  { id: "accounts", label: "User & Login Management", icon: KeyRound },
  { id: "faculty", label: "Faculty Management", icon: Users },
  { id: "faculty-requests", label: "Faculty Requests", icon: UserPlus },
  { id: "school", label: "Schools Management", icon: School },
  { id: "announcements", label: "Announcement", icon: Megaphone },
  { id: "nss", label: "NSS Management", icon: Sparkles },
  { id: "ncc", label: "NCC Management", icon: Activity },
  { id: "tenders", label: "Tender Management", icon: FileText },
  { id: "recruitment", label: "Recruitment Management", icon: BriefcaseBusiness },
  { id: "bookings", label: "Booking Management", icon: CalendarDays },
  { id: "itcell", label: "IT Cell Management", icon: Cpu },
  { id: "ticker-notices", label: "Ticker Notices", icon: Zap },
  { id: "visitors", label: "Distinguished Visitors", icon: Award },
  { id: "campus-clubs", label: "Campus Clubs", icon: Users },
  { id: "emailSystem", label: "Email System", icon: Mail },
  { id: "subscribers", label: "Subscribers", icon: Users },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "grievances", label: "Online Maintenance", icon: MessageSquareWarning },
  // { id: "semester-registrations", label: "Semester Registrations", icon: ClipboardList }, // hidden until semester registration ships
];

const schoolContentTabs = [
  { id: "basic", label: "Home Page", icon: School },
  { id: "clubs", label: "Clubs & Societies", icon: Users },
  { id: "events", label: "Events", icon: CalendarDays },
  { id: "news", label: "News", icon: Newspaper },
  { id: "notices", label: "Notices", icon: Bell },
  { id: "newsletters", label: "Newsletters", icon: Newspaper },
  { id: "gallery", label: "Event Gallery", icon: Images },
];

const Field = ({ label, children, required }) => (
  <div>
    <span className="mb-1 block text-sm font-medium text-slate-700">
      {label} {required && <span className="text-red-500 font-bold ml-0.5">*</span>}
    </span>
    {children}
  </div>
);

const FilterBar = ({ searchValue, onSearchChange, searchPlaceholder, children, onClear }) => (
  <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-[220px] flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition-all focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
          type="text"
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
        />
      </div>

      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        <span className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs font-medium text-slate-600">
          <ListFilter className="h-3.5 w-3.5" /> Filters
        </span>
        {children}
        <button
          type="button"
          onClick={onClear}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          Clear
        </button>
      </div>
    </div>
  </div>
);

const getInitialSchoolData = () => {
  try {
    const raw = localStorage.getItem(SCHOOL_DASHBOARD_STORAGE_KEY);
    if (!raw) return deepClone(DEFAULT_SCHOOL_DASHBOARD_DATA);
    const parsed = JSON.parse(raw);
    return {
      ...deepClone(DEFAULT_SCHOOL_DASHBOARD_DATA),
      ...parsed,
      events: ensureArray(parsed.events, deepClone(DEFAULT_SCHOOL_DASHBOARD_DATA.events || [])),
      news: ensureArray(parsed.news, deepClone(DEFAULT_SCHOOL_DASHBOARD_DATA.news || [])),
      newsletters: ensureArray(
        parsed.newsletters,
        deepClone(DEFAULT_SCHOOL_DASHBOARD_DATA.newsletters || []),
      ),
      notices: ensureArray(parsed.notices, deepClone(DEFAULT_SCHOOL_DASHBOARD_DATA.notices || [])),
      eventGallery: ensureArray(
        parsed.eventGallery,
        deepClone(DEFAULT_SCHOOL_DASHBOARD_DATA.eventGallery || []),
      ),
      tabContent: {
        ...deepClone(DEFAULT_SCHOOL_DASHBOARD_DATA.tabContent),
        ...(parsed.tabContent || {}),
      },
    };
  } catch {
    return deepClone(DEFAULT_SCHOOL_DASHBOARD_DATA);
  }
};

const getInitialAccounts = () => {
  try {
    const raw = localStorage.getItem(ADMIN_PORTAL_ACCOUNTS_KEY);
    if (!raw) return deepClone(DEFAULT_ADMIN_PORTAL_ACCOUNTS);
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length
      ? parsed
      : deepClone(DEFAULT_ADMIN_PORTAL_ACCOUNTS);
  } catch {
    return deepClone(DEFAULT_ADMIN_PORTAL_ACCOUNTS);
  }
};

const getInitialTenders = () => {
  try {
    const raw = localStorage.getItem(TENDERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getInitialRecruitmentData = () => {
  try {
    const raw = localStorage.getItem(RECRUITMENT_DASHBOARD_STORAGE_KEY);
    if (!raw) return { categories: [], archived: [] };
    const parsed = JSON.parse(raw);
    return {
      categories: Array.isArray(parsed?.categories)
        ? parsed.categories
        : [],
      archived: Array.isArray(parsed?.archived)
        ? parsed.archived
        : [],
    };
  } catch {
    return { categories: [], archived: [] };
  }
};

const getFacultyProfiles = () => {
  return [];
};

const getInitialActivityLog = () => {
  try {
    const raw = localStorage.getItem(ADMIN_ACTIVITY_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const getInitialMailQueue = () => {
  try {
    const raw = localStorage.getItem(FACULTY_MAIL_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const generateStrongPassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$%!&*";
  let password = "";
  for (let i = 0; i < 12; i += 1) {
    password += chars[Math.floor(Math.random() * chars.length)];
  }
  return password;
};

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem("adminActiveTab") || "overview";
  });

  useEffect(() => {
    localStorage.setItem("adminActiveTab", activeTab);
  }, [activeTab]);
  const [message, setMessage] = useState("");
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, item: null, type: null });
  const [activeSchoolSubTab, setActiveSchoolSubTab] = useState("basic");

  const [schoolData, setSchoolData] = useState(getInitialSchoolData);
  const [schoolsList, setSchoolsList] = useState([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState(null);
  const [isSchoolsLoading, setIsSchoolsLoading] = useState(false);
  const [isSchoolSaving, setIsSchoolSaving] = useState(false);
  const [schoolDeletingKey, setSchoolDeletingKey] = useState("");
  const [schoolApiError, setSchoolApiError] = useState("");
  const [schoolEditor, setSchoolEditor] = useState({ isCreating: false });
  
  // Faculty Requests State
  const [facultyRequests, setFacultyRequests] = useState([]);
  const [facultyRequestsMeta, setFacultyRequestsMeta] = useState({ page: 1, limit: 10, totalPages: 1 });
  const [facultyRequestsFilter, setFacultyRequestsFilter] = useState("pending");
  const [facultyRequestsQuery, setFacultyRequestsQuery] = useState("");
  const [facultyRequestsLoading, setFacultyRequestsLoading] = useState(false);

  // Collection edits (clubs, NSS/NCC content) are staged in schoolData and only
  // persisted by the tab's Save button — flag it so it is not missed.
  // Announcements are exempt: they save per item, straight to their own tables.
  // Badge count for college-level announcements submitted by schools.
  const [pendingApprovalCount, setPendingApprovalCount] = useState(0);
  const [accounts, setAccounts] = useState(getInitialAccounts);
  const [tenders, setTenders] = useState(getInitialTenders);
  const [recruitmentData, setRecruitmentData] = useState(getInitialRecruitmentData);
  const [facultyProfiles, setFacultyProfiles] = useState(getFacultyProfiles);

  // Ticker Notices state
  const [tickerNotices, setTickerNotices] = useState([]);
  const [isTickerLoading, setIsTickerLoading] = useState(false);
  const [isTickerSaving, setIsTickerSaving] = useState(false);
  const [tickerEditor, setTickerEditor] = useState({ isAdding: false, editingId: null, text: "", link: "" });
  
  const [uploadState, setUploadState] = useState({
    isUploading: false,
    progress: 0,
    total: 0,
    successCount: 0,
    failedCount: 0,
    currentName: "",
  });

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (uploadState.isUploading) {
        e.preventDefault();
        e.returnValue = "Upload in progress. Are you sure you want to leave?";
        return e.returnValue;
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [uploadState.isUploading]);

  const [accountEditor, setAccountEditor] = useState({ index: null, form: null });
  const [facultyEditor, setFacultyEditor] = useState({ index: null, form: null });
  const [collectionEditors, setCollectionEditors] = useState({});
  const [tenderEditor, setTenderEditor] = useState({ index: null, form: null });
  const [itcellMembers, setItcellMembers] = useState({ faculty: [], student: [], all: [] });
  const [itcellEditor, setItcellEditor] = useState({ index: null, form: null });
  const [isItcellLoading, setIsItcellLoading] = useState(false);
  const [isItcellSaving, setIsItcellSaving] = useState(false);
  const [itcellDeletingKey, setItcellDeletingKey] = useState("");
  const [itcellApiError, setItcellApiError] = useState("");
  const [itcellReloadToken, setItcellReloadToken] = useState(0);
  const [itcellFilters, setItcellFilters] = useState({ query: "", teamType: "all" });
  const [recruitmentEditor, setRecruitmentEditor] = useState({ mode: null, index: null, form: null });
  const [recruitmentTabMode, setRecruitmentTabMode] = useState("current"); // "current" or "archived"
  const [accountFilters, setAccountFilters] = useState({ query: "", role: "all", status: "all" });
  const [accountPagination, setAccountPagination] = useState({ page: 1, limit: 300, total: 0, totalPages: 1 });
  const [accountsReloadToken, setAccountsReloadToken] = useState(0);
  const [facultyFilters, setFacultyFilters] = useState({ query: "", department: "all" });
  const [facultyPagination, setFacultyPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [tenderFilters, setTenderFilters] = useState({ query: "", status: "all" });
  const [tenderPagination, setTenderPagination] = useState({ page: 1, limit: 10 });
  const [recruitmentCurrentPagination, setRecruitmentCurrentPagination] = useState({ page: 1, limit: 10 });
  const [recruitmentArchivedPagination, setRecruitmentArchivedPagination] = useState({ page: 1, limit: 10 });
  const [recruitmentFilter, setRecruitmentFilter] = useState("");
  const [collectionFilters, setCollectionFilters] = useState({});
  const [collectionPagination, setCollectionPagination] = useState({});
  const [isFacultyLoading, setIsFacultyLoading] = useState(false);
  const [isFacultySaving, setIsFacultySaving] = useState(false);
  const [facultyDeletingKey, setFacultyDeletingKey] = useState("");
  const [facultyApiError, setFacultyApiError] = useState("");
  const [facultyReloadToken, setFacultyReloadToken] = useState(0);
  const [isAccountsLoading, setIsAccountsLoading] = useState(false);
  const [isAccountSaving, setIsAccountSaving] = useState(false);
  const [accountDeletingKey, setAccountDeletingKey] = useState("");
  const [accountApiError, setAccountApiError] = useState("");
  const [auditFilters, setAuditFilters] = useState({ query: "", action: "all" });
  
  const [confirmModal, setConfirmModal] = useState({ isOpen: false, title: "", message: "", onConfirm: null });

  const requestConfirmation = (title, message, onConfirm) => {
    setConfirmModal({
      isOpen: true,
      title,
      message,
      onConfirm: async () => {
        setConfirmModal({ isOpen: false, title: "", message: "", onConfirm: null });
        await onConfirm();
      }
    });
  };
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditPagination, setAuditPagination] = useState({ page: 1, limit: 8, total: 0, totalPages: 1 });
  const [auditReloadToken, setAuditReloadToken] = useState(0);
  const [isAuditLoading, setIsAuditLoading] = useState(false);
  const [auditApiError, setAuditApiError] = useState("");
  const [isTenderLoading, setIsTenderLoading] = useState(false);
  const [isTenderSaving, setIsTenderSaving] = useState(false);
  const [tenderDeletingKey, setTenderDeletingKey] = useState("");
  const [tenderApiError, setTenderApiError] = useState("");
  const [isRecruitmentLoading, setIsRecruitmentLoading] = useState(false);
  const [isRecruitmentSaving, setIsRecruitmentSaving] = useState(false);
  const [recruitmentApiError, setRecruitmentApiError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [activityLog, setActivityLog] = useState(getInitialActivityLog);
  const [mailQueue, setMailQueue] = useState(getInitialMailQueue);
  const [isDispatchingMailQueue, setIsDispatchingMailQueue] = useState(false);
  const backupInputRef = useRef(null);
  const bulkFacultyInputRef = useRef(null);

  /* ── Faculty Registration Requests state ── */
  const [regReloadToken, setRegReloadToken] = useState(0);

  /* ── Booking Management state ── */
  const [bookingRequests, setBookingRequests] = useState([]);
  const [bookingFilters, setBookingFilters] = useState({ status: "all", facilityId: "all", search: "" });
  const [bookingPage, setBookingPage] = useState(1);
  const [bookingPagination, setBookingPagination] = useState({ currentPage: 1, totalPages: 1, totalItems: 0 });
  const [bookingReloadToken, setBookingReloadToken] = useState(0);
  const [isBookingsLoading, setIsBookingsLoading] = useState(false);
  const [bookingSubSection, setBookingSubSection] = useState("requests");
  const [inCharges, setInCharges] = useState([]);

  /* ── NSS / NCC sub-tab state ── */
  const [activeNssSubTab, setActiveNssSubTab] = useState("basic");
  const [activeNccSubTab, setActiveNccSubTab] = useState("basic");

  /* ── Semester Registrations state ── */
  const [regControl, setRegControl] = useState(null);
  const [semRegData, setSemRegData] = useState([]);
  const [semRegLoading, setSemRegLoading] = useState(false);
  const [semRegError, setSemRegError] = useState("");
  const [semRegFilters, setSemRegFilters] = useState({ school: "all", programme: "all", semester: "all", search: "" });
  const [semRegExpanded, setSemRegExpanded] = useState(null);

  const tenderSplit = useMemo(() => splitTendersByStatus(tenders), [tenders]);
  const recruitmentPostCount = useMemo(
    () =>
      (recruitmentData.categories || []).reduce(
        (count, category) => count + (Array.isArray(category.tabs) ? category.tabs.length : 0),
        0,
      ),
    [recruitmentData],
  );

  const pendingMailQueueCount = useMemo(
    () => mailQueue.filter((item) => String(item?.status || "") === "pending-backend").length,
    [mailQueue],
  );

  const summary = useMemo(
    () => [
      { label: "Total Accounts", value: accountPagination.total },
      { label: "Faculty Profiles", value: facultyProfiles.length },
      { label: "School Events", value: schoolData.counts?.events || 0 },
      { label: "Active Tenders", value: tenderSplit.current.length },
      { label: "Recruitment Posts", value: recruitmentPostCount },
    ],
    [
      accountPagination.total,
      facultyProfiles,
      schoolData,
      tenderSplit.current.length,
      recruitmentPostCount,
    ],
  );

  const saveAll = () => {
    localStorage.setItem(SCHOOL_DASHBOARD_STORAGE_KEY, JSON.stringify(schoolData));
    localStorage.setItem(ADMIN_PORTAL_ACCOUNTS_KEY, JSON.stringify(accounts));
    localStorage.setItem(TENDERS_STORAGE_KEY, JSON.stringify(tenders));
    localStorage.setItem(RECRUITMENT_DASHBOARD_STORAGE_KEY, JSON.stringify(recruitmentData));
    setActivityLog((prev) => [
      {
        id: `log-${Date.now()}`,
        action: "Saved all dashboard data",
        time: new Date().toISOString(),
      },
      ...prev,
    ].slice(0, 12));
    setMessage("Admin dashboard saved. School + Faculty + User login system updated.");
    window.dispatchEvent(new Event("tenders-data-updated"));
    window.dispatchEvent(new Event("recruitment-data-updated"));
  };

  const resetAll = () => {
    setSchoolData(deepClone(DEFAULT_SCHOOL_DASHBOARD_DATA));
    setAccounts(deepClone(DEFAULT_ADMIN_PORTAL_ACCOUNTS));
    setTenders([]);
    setRecruitmentData({ categories: [], archived: [] });
    setFacultyProfiles([]);
    localStorage.removeItem(SCHOOL_DASHBOARD_STORAGE_KEY);
    localStorage.removeItem(ADMIN_PORTAL_ACCOUNTS_KEY);
    localStorage.removeItem(TENDERS_STORAGE_KEY);
    localStorage.removeItem(RECRUITMENT_DASHBOARD_STORAGE_KEY);
    setActivityLog((prev) => [
      {
        id: `log-${Date.now()}`,
        action: "Reset dashboard to defaults",
        time: new Date().toISOString(),
      },
      ...prev,
    ].slice(0, 12));
    setMessage("Admin dashboard reset to default data.");
  };

  useEffect(() => {
    localStorage.setItem(ADMIN_ACTIVITY_LOG_KEY, JSON.stringify(activityLog));
  }, [activityLog]);

  /**
   * Re-reads recruitment postings from the database and regroups them into the
   * { categories, archived } shape both this dashboard and the public
   * Recruitments page render. Called on mount and after every save/delete so the
   * two views never drift apart.
   */
  const reloadRecruitments = useCallback(async () => {
    setIsRecruitmentLoading(true);
    setRecruitmentApiError("");
    try {
      const { items } = await listRecruitments({ limit: 200 });
      setRecruitmentData(toRecruitmentDashboardShape(items));
    } catch (error) {
      setRecruitmentApiError(getApiErrorMessage(error, "Unable to fetch recruitments from backend."));
    } finally {
      setIsRecruitmentLoading(false);
    }
  }, []);

  useEffect(() => {
    setRegControl(getFullRegistrationControl());
  }, []);

  useEffect(() => {
    localStorage.setItem(FACULTY_MAIL_QUEUE_KEY, JSON.stringify(mailQueue));
  }, [mailQueue]);

  useEffect(() => {
    localStorage.setItem(TENDERS_STORAGE_KEY, JSON.stringify(tenders));
    window.dispatchEvent(new Event("tenders-data-updated"));
  }, [tenders]);

  useEffect(() => {
    localStorage.setItem(RECRUITMENT_DASHBOARD_STORAGE_KEY, JSON.stringify(recruitmentData));
    window.dispatchEvent(new Event("recruitment-data-updated"));
  }, [recruitmentData]);

  useEffect(() => {
    let isMounted = true;

    const syncAccountsFromServer = async () => {
      setIsAccountsLoading(true);
      setAccountApiError("");
      try {
        /* Admin and school logins are few and always shown pinned above the
           faculty list, so they are fetched in full; only faculty accounts are
           paginated. Paging through faculty used to shuffle them in and out
           because all roles shared one id-ordered page. */
        const selectedRole = accountFilters.role;
        const sharedFilters = { query: accountFilters.query, status: accountFilters.status };
        const pinnedRoles = ["admin", "school"].filter(
          (role) => selectedRole === "all" || selectedRole === role,
        );
        const includeFaculty = selectedRole === "all" || selectedRole === "faculty";

        const [pinnedResponses, facultyResponse] = await Promise.all([
          Promise.all(
            pinnedRoles.map((role) =>
              listAdminAccounts({ ...sharedFilters, role, page: 1, limit: 500 }),
            ),
          ),
          includeFaculty
            ? listAdminAccounts({
                ...sharedFilters,
                role: "faculty",
                page: accountPagination.page,
                limit: accountPagination.limit,
              })
            : Promise.resolve(null),
        ]);
        if (!isMounted) return;

        const pinnedAccounts = pinnedResponses.flatMap((response) =>
          Array.isArray(response?.items) ? response.items : [],
        );
        const facultyPage = Array.isArray(facultyResponse?.items) ? facultyResponse.items : [];
        setAccounts([...pinnedAccounts, ...facultyPage]);
        setAccountPagination((prev) => ({
          ...prev,
          page: facultyResponse?.pagination?.page || 1,
          limit: facultyResponse?.pagination?.limit || prev.limit,
          total: facultyResponse?.pagination?.total || 0,
          totalPages: facultyResponse?.pagination?.totalPages || 1,
        }));
      } catch (error) {
        if (!isMounted) return;
        setAccountApiError(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to fetch user accounts from backend.",
        );
      } finally {
        if (isMounted) setIsAccountsLoading(false);
      }
    };

    syncAccountsFromServer();

    return () => {
      isMounted = false;
    };
  }, [
    accountFilters.query,
    accountFilters.role,
    accountFilters.status,
    accountPagination.page,
    accountPagination.limit,
    accountsReloadToken,
  ]);

  useEffect(() => {
    let isMounted = true;

    const syncFacultyFromServer = async () => {
      setIsFacultyLoading(true);
      setFacultyApiError("");
      try {
        const response = await listFacultyProfiles({
          query: facultyFilters.query,
          department: facultyFilters.department === "all" ? "" : facultyFilters.department,
          page: facultyPagination.page,
          limit: facultyPagination.limit,
        });
        if (!isMounted) return;
        setFacultyProfiles(Array.isArray(response?.items) ? response.items : []);
        if (response?.pagination) {
          setFacultyPagination((prev) => ({
            ...prev,
            total: response.pagination.total || 0,
            totalPages: response.pagination.totalPages || 1,
          }));
        }
      } catch (error) {
        if (!isMounted) return;
        setFacultyApiError(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to fetch faculty profiles from backend.",
        );
      } finally {
        if (isMounted) setIsFacultyLoading(false);
      }
    };

    syncFacultyFromServer();

    return () => {
      isMounted = false;
    };
  }, [
    facultyFilters.query,
    facultyFilters.department,
    facultyPagination.page,
    facultyPagination.limit,
    facultyReloadToken,
  ]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  useEffect(() => {
    let isMounted = true;

    const syncAccountAuditLogs = async () => {
      setIsAuditLoading(true);
      setAuditApiError("");
      try {
        const response = await listAdminAccountAuditLogs({
          query: auditFilters.query,
          action: auditFilters.action,
          page: auditPagination.page,
          limit: auditPagination.limit,
        });
        if (!isMounted) return;
        setAuditLogs(Array.isArray(response?.items) ? response.items : []);
        setAuditPagination((prev) => ({
          ...prev,
          page: response?.pagination?.page || prev.page,
          limit: response?.pagination?.limit || prev.limit,
          total: response?.pagination?.total || 0,
          totalPages: response?.pagination?.totalPages || 1,
        }));
      } catch (error) {
        if (!isMounted) return;
        setAuditApiError(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to fetch account audit logs from backend.",
        );
      } finally {
        if (isMounted) setIsAuditLoading(false);
      }
    };

    syncAccountAuditLogs();

    return () => {
      isMounted = false;
    };
  }, [
    auditFilters.query,
    auditFilters.action,
    auditPagination.page,
    auditPagination.limit,
    auditReloadToken,
  ]);

  useEffect(() => {
    let isMounted = true;

    const syncTendersFromServer = async () => {
      setIsTenderLoading(true);
      setTenderApiError("");
      try {
        const serverTenders = await listTenders();
        if (!isMounted) return;
        setTenders(serverTenders);
      } catch (error) {
        if (!isMounted) return;
        setTenderApiError(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to fetch tenders from backend.",
        );
      } finally {
        if (isMounted) setIsTenderLoading(false);
      }
    };

    const syncRecruitmentsFromServer = async () => {
      if (!isMounted) return;
      await reloadRecruitments();
    };

    const syncSchoolsFromServer = async () => {
      setIsSchoolsLoading(true);
      setSchoolApiError("");
      try {
        const serverSchools = await listSchools();
        if (!isMounted) return;
        setSchoolsList(serverSchools);
      } catch (error) {
        if (!isMounted) return;
        setSchoolApiError(
          error?.response?.data?.message ||
            error?.message ||
            "Unable to fetch schools from backend.",
        );
      } finally {
        if (isMounted) setIsSchoolsLoading(false);
      }
    };

    syncTendersFromServer();
    syncRecruitmentsFromServer();
    syncSchoolsFromServer();

    return () => {
      isMounted = false;
    };
  }, []);

  /* ── Fetch IT Cell team members ── */
  useEffect(() => {
    let isMounted = true;
    const fetchItcellTeam = async () => {
      setIsItcellLoading(true);
      setItcellApiError("");
      try {
        const data = await listItcellMembers();
        if (!isMounted) return;
        setItcellMembers(data);
      } catch (error) {
        if (!isMounted) return;
        setItcellApiError(getApiErrorMessage(error, "Failed to load IT Cell team members."));
      } finally {
        if (isMounted) setIsItcellLoading(false);
      }
    };
    fetchItcellTeam();
    return () => {
      isMounted = false;
    };
  }, [itcellReloadToken]);



  /* ── Fetch booking requests for admin ── */
  useEffect(() => {
    if (activeTab !== "bookings") return;

    let isMounted = true;
    const fetchRequests = async () => {
      setIsBookingsLoading(true);
      try {
        const data = await listBookingRequests({
          status: bookingFilters.status,
          facilityId: bookingFilters.facilityId,
          search: bookingFilters.search,
          page: bookingPage,
          limit: 10,
        });
        if (!isMounted) return;
        if (data) {
          setBookingRequests(data.requests || []);
          setBookingPagination(data.pagination || { currentPage: 1, totalPages: 1, totalItems: 0 });
        }
      } catch (err) {
        console.error("Failed to fetch booking requests:", err);
      } finally {
        if (isMounted) setIsBookingsLoading(false);
      }
    };

    fetchRequests();
    return () => { isMounted = false; };
  }, [activeTab, bookingFilters.status, bookingFilters.facilityId, bookingFilters.search, bookingPage, bookingReloadToken]);

  /* ── Fetch facility in-charges for admin ── */
  useEffect(() => {
    if (activeTab !== "bookings" || bookingSubSection !== "in-charges") return;

    let isMounted = true;
    const fetchInChargesList = async () => {
      try {
        const data = await listFacilityInCharges();
        if (!isMounted) return;
        if (data) setInCharges(data);
      } catch (err) {
        console.error("Failed to fetch in-charges:", err);
      }
    };

    fetchInChargesList();
    return () => { isMounted = false; };
  }, [activeTab, bookingSubSection, bookingReloadToken]);

  /* ── Fetch Semester Registrations when tab is active ── */
  useEffect(() => {
    if (activeTab !== "semester-registrations") return;
    let isMounted = true;
    const loadData = async () => {
      setSemRegLoading(true);
      setSemRegError("");
      try {
        const result = await fetchAllRegistrations({
          school: semRegFilters.school === "all" ? undefined : semRegFilters.school,
          programme: semRegFilters.programme === "all" ? undefined : semRegFilters.programme,
          semester: semRegFilters.semester === "all" ? undefined : semRegFilters.semester,
          search: semRegFilters.search || undefined,
        });
        if (!isMounted) return;
        setSemRegData(result?.data || []);
      } catch (err) {
        if (!isMounted) return;
        setSemRegError(err?.message || "Failed to load registrations");
      } finally {
        if (isMounted) setSemRegLoading(false);
      }
    };
    loadData();
    return () => { isMounted = false; };
  }, [activeTab, semRegFilters]);

  const loadFacultyRequests = async (page = 1) => {
    try {
      setFacultyRequestsLoading(true);
      const res = await listFacultyRegistrationRequests({
        page,
        limit: facultyRequestsMeta.limit,
        status: facultyRequestsFilter,
        query: facultyRequestsQuery,
      });
      setFacultyRequests(res.items || []);
      setFacultyRequestsMeta(res.pagination || { page: 1, limit: 10, totalPages: 1 });
    } catch (error) {
      console.error("[AdminDashboard] loadFacultyRequests failed", error);
      setMessage(error?.response?.data?.message || "Failed to load faculty requests");
    } finally {
      setFacultyRequestsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "faculty-requests") {
      loadFacultyRequests(facultyRequestsMeta.page);
    }
  }, [activeTab, facultyRequestsFilter, facultyRequestsQuery, facultyRequestsMeta.page]);

  /* ── Announcements own their sub-tab; they no longer read schoolData ── */
  useEffect(() => {
    if (activeTab === "announcements") {
      // "basic"/"clubs" belong to the School tab and have no announcements view.
      if (!["notices", "news", "events", "newsletters", "gallery", "approvals"].includes(activeSchoolSubTab)) {
        setActiveSchoolSubTab("notices");
      }
    } else if (activeTab === "school") {
      const gbuSchool = schoolsList.find((s) => s.code === "GBU");
      if (gbuSchool && selectedSchoolId === gbuSchool.id) {
        setSelectedSchoolId(null);
        setSchoolData(deepClone(EMPTY_SCHOOL_DATA));
      }
    }
  }, [activeTab, activeSchoolSubTab, schoolsList, selectedSchoolId]);

  /* ── Approval queue badge ── */
  const handleApproveRequest = async (id) => {
    if (!window.confirm("Approve this faculty registration? They will receive login credentials via email.")) return;
    try {
      await approveFacultyRegistration(id);
      setMessage("Request approved successfully.");
      loadFacultyRequests(facultyRequestsMeta.page);
    } catch (err) {
      console.error(err);
      setMessage(err?.response?.data?.message || "Failed to approve request");
    }
  };

  const handleRejectRequest = async (id, reason) => {
    try {
      await rejectFacultyRegistration(id, reason);
      setMessage("Request rejected.");
      loadFacultyRequests(facultyRequestsMeta.page);
    } catch (err) {
      console.error(err);
      setMessage(err?.response?.data?.message || "Failed to reject request");
    }
  };

  const refreshPendingApprovalCount = useCallback(async () => {
    try {
      const pending = await listPendingAnnouncements();
      setPendingApprovalCount(pending.length);
    } catch {
      // A failed count is not worth surfacing; the queue itself reports errors.
      setPendingApprovalCount(0);
    }
  }, []);

  useEffect(() => {
    refreshPendingApprovalCount();
    // Poll while the admin is on the announcements tab so newly submitted
    // school requests show up without a manual reload.
    if (activeTab !== "announcements") return undefined;
    const intervalId = setInterval(refreshPendingApprovalCount, 60000);
    return () => clearInterval(intervalId);
  }, [activeTab, refreshPendingApprovalCount]);

  const buildUniqueUsername = (seed, existingAccounts) => {
    const sanitized = String(seed || "faculty.user")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]/g, "") || "faculty.user";
    let candidate = sanitized;
    let suffix = 1;
    const existing = new Set(existingAccounts.map((item) => String(item.username || "").toLowerCase()));
    while (existing.has(candidate)) {
      candidate = `${sanitized}${suffix}`;
      suffix += 1;
    }
    return candidate;
  };

  const createFacultyAccount = (faculty, existingAccounts, passwordOverride) => {
    const usernameSeed = faculty.email ? faculty.email.split("@")[0] : faculty.id || faculty.name;
    const username = buildUniqueUsername(usernameSeed, existingAccounts);
    const password = passwordOverride || generateStrongPassword();
    return {
      id: `acc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: faculty.name || username,
      username,
      password,
      role: "faculty",
      status: "active",
      linkedFacultyId: faculty.id || "",
      linkedSchool: faculty.school || schoolData.schoolCode || "",
      linkedDepartment: faculty.department || "",
    };
  };

  const downloadFacultyTemplate = () => {
    const header = [
      "name",
      "designation",
      "department",
      "school",
      "email",
      "phone",
      "createLoginAccount",
      "sendCredentialsEmail",
    ];
    const example = [
      "Dr. New Faculty",
      "Assistant Professor",
      "Computer Science",
      getSchoolByName(schoolData.schoolName)?.code || "SOICT",
      "faculty@gbu.ac.in",
      "+91-9876543210",
      "true",
      "true",
    ];
    const csv = `${header.join(",")}\n${example.join(",")}\n`;
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "faculty_bulk_upload_template.csv";
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Faculty bulk upload template downloaded.");
  };

  const handleBulkFacultyUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const lines = text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        setMessage("CSV is empty. Please use the template and add at least one row.");
        return;
      }

      const headers = parseCsvRow(lines[0]).map((item) => item.trim());
      const requiredHeaders = ["name", "designation", "department", "school", "email", "phone"];
      const missing = requiredHeaders.filter((header) => !headers.includes(header));
      if (missing.length) {
        setMessage(`Missing required CSV columns: ${missing.join(", ")}`);
        return;
      }

      const uploadedFaculty = [];
      const queuedEmails = [];
      const failedFacultyRows = [];
      const failedAccountRows = [];
      let createdAccountCount = 0;
      
      const totalRows = lines.length - 1;
      setUploadState({
        isUploading: true,
        progress: 0,
        total: totalRows,
        successCount: 0,
        failedCount: 0,
        currentName: "Starting...",
      });

      for (let i = 1; i < lines.length; i += 1) {
        const values = parseCsvRow(lines[i]);
        const row = Object.fromEntries(headers.map((header, idx) => [header, values[idx] || ""]));
        if (!row.name) continue;
        
        setUploadState((prev) => ({ ...prev, currentName: row.name }));

        const facultyDraft = {
          name: row.name,
          designation: row.designation,
          department: row.department,
          school: row.school || schoolData.schoolCode || schoolData.schoolName || "",
          email: row.email,
          phone: row.phone,
        };

        let faculty;
        try {
          faculty = await createFacultyProfile(facultyDraft);
          uploadedFaculty.push(faculty);
        } catch (error) {
          let reason = error?.response?.data?.message || error?.message || "Faculty save failed";
          if (error?.response?.data?.errors?.length) {
            reason = error.response.data.errors.map(e => e.message).join(", ");
          }
          failedFacultyRows.push({
            row: i + 1,
            faculty: facultyDraft.name,
            reason,
          });
          continue;
        }

        const shouldCreateLogin = toBool(row.createLoginAccount, true);
        const shouldSendEmail = toBool(row.sendCredentialsEmail, true);

        if (shouldCreateLogin) {
          const generatedPassword = generateStrongPassword();
          const accountDraft = createFacultyAccount(faculty, accounts, generatedPassword);
          try {
            const createdAccount = await createAdminAccount(accountDraft);
            createdAccountCount += 1;

            if (shouldSendEmail && faculty.email) {
              queuedEmails.push({
                id: `mail-${Date.now()}-${i}`,
                to: faculty.email,
                subject: "GBU Faculty Portal Credentials",
                status: "pending-backend",
                payload: {
                  facultyName: faculty.name,
                  username: createdAccount.username,
                  password: generatedPassword,
                  linkedFacultyId: createdAccount.linkedFacultyId,
                },
                createdAt: new Date().toISOString(),
              });
            }
          } catch (error) {
            let reason = error?.response?.data?.message || error?.message || "Account creation failed";
            if (error?.response?.data?.errors?.length) {
              reason = error.response.data.errors.map(e => e.message).join(", ");
            }
            failedAccountRows.push({
              row: i + 1,
              faculty: faculty.name,
              reason,
            });
          }
        }
        
        setUploadState((prev) => ({
          ...prev,
          progress: i,
          successCount: uploadedFaculty.length,
          failedCount: failedFacultyRows.length + failedAccountRows.length,
        }));
      }
      
      setUploadState((prev) => ({ ...prev, isUploading: false }));

      if (!uploadedFaculty.length) {
        if (failedFacultyRows.length) {
          const sample = failedFacultyRows
            .slice(0, 2)
            .map((item) => `Row ${item.row} (${item.faculty}): ${item.reason}`)
            .join(" | ");
          setMessage(`Bulk upload failed for all rows. ${sample}`);
        } else {
          setMessage("No valid rows found in CSV.");
        }
        return;
      }

      setFacultyReloadToken((prev) => prev + 1);
      if (queuedEmails.length) {
        setMailQueue((prev) => [...queuedEmails, ...prev].slice(0, 100));
      }

      setAccountPagination((prev) => ({ ...prev, page: 1 }));
      setAccountsReloadToken((prev) => prev + 1);
      setAuditPagination((prev) => ({ ...prev, page: 1 }));
      setAuditReloadToken((prev) => prev + 1);

      setActivityLog((prev) => [
        {
          id: `log-${Date.now()}`,
          action: `Bulk uploaded ${uploadedFaculty.length} faculty profiles and created ${createdAccountCount} accounts`,
          time: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 12));

      if (failedAccountRows.length) {
        const sample = failedAccountRows
          .slice(0, 2)
          .map((item) => `Row ${item.row} (${item.faculty}): ${item.reason}`)
          .join(" | ");
        setMessage(
          `Bulk upload completed with partial failures: ${uploadedFaculty.length} faculty added, ${createdAccountCount} accounts created, ${failedFacultyRows.length} faculty rows failed, ${failedAccountRows.length} account rows failed. ${sample}`,
        );
      } else {
        const facultyFailureInfo = failedFacultyRows.length
          ? ` ${failedFacultyRows.length} faculty rows failed.`
          : "";
        setMessage(
          `Bulk upload completed: ${uploadedFaculty.length} faculty added, ${createdAccountCount} accounts created, ${queuedEmails.length} credential emails queued.${facultyFailureInfo}`,
        );
      }
    } catch {
      setMessage("Bulk upload failed. Please upload a valid CSV template file.");
      setUploadState((prev) => ({ ...prev, isUploading: false }));
    } finally {
      event.target.value = "";
    }
  };

  const exportBackup = async () => {
    setMessage("Generating full database backup...");
    try {
      const session = JSON.parse(localStorage.getItem("portal_auth_session") || "{}");
      const token = session?.accessToken;
      if (!token) {
        setMessage("Authentication required. Please log in again.");
        return;
      }

      const backendBase = (import.meta.env.VITE_BACKEND_BASE_URL || "").replace(/\/+$/, "");
      const response = await fetch(
        `${backendBase}/api/v1/admin/backup`,
        {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(errText || `Server returned ${response.status}`);
      }

      const backupData = await response.json();
      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `gbu-full-db-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);

      setActivityLog((prev) =>
        [
          {
            id: `log-${Date.now()}`,
            action: "Exported full database backup",
            time: new Date().toISOString(),
          },
          ...prev,
        ].slice(0, 12),
      );
      setMessage(`Full database backup exported successfully! (${backupData.totalTables} tables, ${backupData.totalRows} rows)`);
    } catch (err) {
      console.error("Backup export error:", err);
      setMessage("Backup export failed: " + (err.message || "Unknown error"));
    }
  };

  const importBackup = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== "object") throw new Error("Invalid file format");

      const importedSchoolData = parsed.schoolData
        ? { ...deepClone(DEFAULT_SCHOOL_DASHBOARD_DATA), ...parsed.schoolData }
        : deepClone(DEFAULT_SCHOOL_DASHBOARD_DATA);
      const importedAccounts = Array.isArray(parsed.accounts)
        ? parsed.accounts
        : deepClone(DEFAULT_ADMIN_PORTAL_ACCOUNTS);
      const importedTenders = Array.isArray(parsed.tenders) ? parsed.tenders : deepClone(DEFAULT_TENDERS);
      const importedRecruitmentData = parsed.recruitmentData
        ? {
            categories: Array.isArray(parsed.recruitmentData.categories)
              ? parsed.recruitmentData.categories
              : deepClone(DEFAULT_RECRUITMENT_DASHBOARD_DATA.categories),
            archived: Array.isArray(parsed.recruitmentData.archived)
              ? parsed.recruitmentData.archived
              : deepClone(DEFAULT_RECRUITMENT_DASHBOARD_DATA.archived),
          }
        : deepClone(DEFAULT_RECRUITMENT_DASHBOARD_DATA);
      const importedFaculty = Array.isArray(parsed.facultyProfiles)
        ? parsed.facultyProfiles
        : [deepClone(DUMMY_FACULTY_DETAIL)];

      setSchoolData(importedSchoolData);
      setAccounts(importedAccounts);
      setTenders(importedTenders);
      setRecruitmentData(importedRecruitmentData);
      setFacultyProfiles(importedFaculty);
      localStorage.setItem(SCHOOL_DASHBOARD_STORAGE_KEY, JSON.stringify(importedSchoolData));
      localStorage.setItem(ADMIN_PORTAL_ACCOUNTS_KEY, JSON.stringify(importedAccounts));
      localStorage.setItem(TENDERS_STORAGE_KEY, JSON.stringify(importedTenders));
      localStorage.setItem(RECRUITMENT_DASHBOARD_STORAGE_KEY, JSON.stringify(importedRecruitmentData));
      importedFaculty.forEach((faculty) => {
        if (faculty?.id) {
          localStorage.setItem(`${FACULTY_PROFILE_STORAGE_PREFIX}${faculty.id}`, JSON.stringify(faculty));
        }
      });

      setActivityLog((prev) => [
        {
          id: `log-${Date.now()}`,
          action: "Imported admin backup",
          time: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 12));
      setMessage("Backup imported and applied successfully.");
      window.dispatchEvent(new Event("tenders-data-updated"));
      window.dispatchEvent(new Event("recruitment-data-updated"));
    } catch {
      setMessage("Backup import failed. Please select a valid JSON backup file.");
    } finally {
      event.target.value = "";
    }
  };

  const normalizeFieldInput = (field, value) => {
    if (field.type === "number") return Number(value || 0);
    if (field.type === "boolean") return value === true || value === "true";
    return value;
  };

  const openCollectionAdd = (listKey, template) => {
    setCollectionEditors((prev) => ({
      ...prev,
      [listKey]: { index: null, form: { ...template, id: `${listKey}-${Date.now()}` } },
    }));
  };

  const openCollectionEdit = (listKey, index, item) => {
    if (listKey === "eventGallery") {
      const sourceImages = toList(item.images);
      const baseImages = [item.imageUrl, ...sourceImages].map((image) => String(image || "").trim()).filter(Boolean);
      const uniqueImages = [...new Set(baseImages)].slice(0, 4);
      setCollectionEditors((prev) => ({
        ...prev,
        [listKey]: {
          index,
          form: {
            ...item,
            imageUrl: uniqueImages[0] || "",
            imageUrl2: uniqueImages[1] || "",
            imageUrl3: uniqueImages[2] || "",
            imageUrl4: uniqueImages[3] || "",
          },
        },
      }));
      return;
    }

    setCollectionEditors((prev) => ({
      ...prev,
      [listKey]: { index, form: { ...item } },
    }));
  };

  const updateCollectionFormField = (listKey, field, value) => {
    setCollectionEditors((prev) => ({
      ...prev,
      [listKey]: {
        ...(prev[listKey] || { index: null, form: {} }),
        form: {
          ...((prev[listKey] && prev[listKey].form) || {}),
          [field.key]: normalizeFieldInput(field, value),
        },
      },
    }));
  };
  const saveCollectionForm = (listKey) => {
    const editor = collectionEditors[listKey];
    if (!editor?.form) return;

    let nextForm = { ...editor.form };
    const fieldsToValidate = FIELDS_CONFIG[listKey];
    if (fieldsToValidate) {
      for (const field of fieldsToValidate) {
        if (field.required) {
          const val = nextForm[field.key];
          if (val === undefined || val === null || String(val).trim() === "") {
            alert(`${field.label} is required.`);
            return;
          }
        }
      }
    }

    if (listKey === "eventGallery") {
      const galleryImages = [
        nextForm.imageUrl,
        nextForm.imageUrl2,
        nextForm.imageUrl3,
        nextForm.imageUrl4,
        ...toList(nextForm.images),
      ]
        .map((item) => String(item || "").trim())
        .filter(Boolean);

      const uniqueImages = [...new Set(galleryImages)].slice(0, 4);
      if (galleryImages.length > 4) {
        setMessage("Event Gallery supports maximum 4 images per item.");
      }
      nextForm = {
        ...nextForm,
        imageUrl: uniqueImages[0] || "",
        images: uniqueImages,
      };
      delete nextForm.imageUrl2;
      delete nextForm.imageUrl3;
      delete nextForm.imageUrl4;
    }

    setSchoolData((prev) => {
      const next = [...(prev[listKey] || [])];
      if (editor.index === null || editor.index === undefined) next.push(nextForm);
      else next[editor.index] = nextForm;
      return { ...prev, [listKey]: next };
    });
    setCollectionEditors((prev) => ({ ...prev, [listKey]: { index: null, form: null } }));
  };

  const deleteCollectionItem = (listKey, index) => {
    setSchoolData((prev) => ({
      ...prev,
      [listKey]: (prev[listKey] || []).filter((_, i) => i !== index),
    }));
  };

  const openSchool = (school) => {
    setSelectedSchoolId(school.id);
    const content = school.content || {};
    setSchoolData({
        schoolCode: school.code || "",
        schoolName: school.name || "",
        deanName: content.deanName || "",
        email: content.email || "",
        phone: content.phone || "",
        websiteUrl: content.websiteUrl || "",
        bannerImage: content.bannerImage || "",
        address: content.address || "",
        schoolDescription: school.overview || "",
        events: content.events || [],
        news: content.news || [],
        notices: content.notices || [],
        newsletters: content.newsletters || [],
        eventGallery: content.eventGallery || [],
        clubs: content.clubs || [],
        tabContent: content.tabContent || {}
    });
    setSchoolEditor({ isCreating: false });
    setActiveSchoolSubTab("basic");
  };

  const openNss = (school) => {
    setSelectedSchoolId(school.id);
    const content = school.content || {};
    setSchoolData({
        schoolCode: school.code || "NSS",
        schoolName: school.name || "National Service Scheme (NSS)",
        schoolDescription: school.overview || "",
        email: content.email || "",
        phone: content.phone || "",
        websiteUrl: content.websiteUrl || "",
        bannerImage: content.bannerImage || "",
        address: content.address || "",
        events: content.events || [],
        news: content.news || [],
        notices: content.notices || [],
        newsletters: content.newsletters || [],
        eventGallery: content.eventGallery || [],
        clubs: content.clubs || [],
        tabContent: content.tabContent || {},
        coordinator: content.coordinator || {
          name: "Dr. Gaurav Kumar",
          designation: "NSS Coordinator & Senior Programme Officer",
          department: "Assistant Professor, School of ICT",
          tenure: "2025 - Present",
          email: "gaurav.kumar@gbu.ac.in",
          linkedin: "https://www.linkedin.com/in/gauravjnu/",
          twitter: "https://x.com/gauravkjnu",
          image: "/assets/nss/team/GauravKumar.png",
        },
        coreCouncil: content.coreCouncil || [
          {
            name: "Akanksha Pandey",
            role: "Vice President",
            image: "/assets/nss/uploads/general/1755153072503-84fb0ce1b8cd-a12.webp.webp",
            email: "245dcs025@gbu.ac.in",
            achievements: "NSS Core Team Lead, Community Service Lead",
          },
          {
            name: "Ashwani Kushwaha",
            role: "Vice President & Tech Head",
            image: "/assets/nss/uploads/general/1764310859023-ea2b935030a4-20251124_153222.jpg.jpg",
            email: "235ucs039@gbu.ac.in",
            achievements: "NSS Portal Developer, Digital Outreach Lead",
          },
        ],
        units: content.units || [
          {
            unitNumber: 1,
            programOfficer: { name: "Dr. Gaurav Kumar", department: "School of ICT", image: "/assets/nss/team/GauravKumar.png" },
            facultyMentor: { name: "Dr. Nishta Pareek", department: "School of Humanities", image: "" },
            convenors: "Anjali Yadav, Jaysuvankar Pradhan",
            coConvenors: "Anushka Shakya, Ashish"
          },
          {
            unitNumber: 2,
            programOfficer: { name: "Dr. Bhaswati Banerjee", department: "School of Vocational Studies", image: "" },
            facultyMentor: { name: "Dr. Lalita Mehra", department: "School of Biotechnology", image: "https://faculty.gbu.ac.in/uploads/photos/67c162743188f_2.jpg" },
            convenors: "Bhakti Gupta, Roshan Baburao Ingle",
            coConvenors: "Disha Dalmiya, Harshita Rao"
          },
          {
            unitNumber: 3,
            programOfficer: { name: "Dr. Rahul Kapoor", department: "School of Law", image: "https://faculty.gbu.ac.in/uploads/photos/660f98bf501e0_Screenshot_20240405_115043_Facebook.jpg" },
            facultyMentor: { name: "Dr. Aparna Verma", department: "School of Humanities", image: "" },
            convenors: "Nitish Kumar Pradhan, Prerna",
            coConvenors: "Saumya Singh, Rabi Narayan Patra"
          },
          {
            unitNumber: 4,
            programOfficer: { name: "Dr. Rakesh Kumar", department: "School of ICT", image: "" },
            facultyMentor: { name: "Ms Srijana Jaiswal", department: "School of Engineering", image: "" },
            convenors: "Aryan Kumar Rathore, Prince Kumar Singh",
            coConvenors: "Pari Tyagi, Deepak Kumar"
          },
          {
            unitNumber: 5,
            programOfficer: { name: "Dr. Shrutee Kanwar", department: "School of Management", image: "https://faculty.gbu.ac.in/uploads/photos/675823651da3b_IMG-20241127-WA0005.jpg" },
            facultyMentor: { name: "Dr. Anuj Singh", department: "School of Vocational Studies", image: "" },
            convenors: "Prabhanshi Gupta, Sameeksha Sharma",
            coConvenors: "Abhay Singh, Priyanshi Nautiyal"
          },
          {
            unitNumber: 6,
            programOfficer: { name: "Dr. Indrajeet Singh", department: "School of Engineering", image: "https://faculty.gbu.ac.in/uploads/photos/67c53dfff3fa3_DSC_4677%20(1).jpg" },
            facultyMentor: { name: "Dr. Shobha Devi", department: "School of Buddhist Studies", image: "" },
            convenors: "Vanshika Pal, Priyanshi",
            coConvenors: "Naitik, Abhishek Singh"
          }
        ],
        socialMedia: content.socialMedia || {
          facebook: "",
          twitter: "",
          instagram: "",
          youtube: "",
          linkedin: ""
        }
    });
    setSchoolEditor({ isCreating: false });
    setActiveNssSubTab("basic");
  };

  const openNcc = (school) => {
    setSelectedSchoolId(school.id);
    const content = school.content || {};
    setSchoolData({
        schoolCode: school.code || "NCC",
        schoolName: school.name || "National Cadet Corps (NCC)",
        schoolDescription: school.overview || "",
        email: content.email || "",
        phone: content.phone || "",
        websiteUrl: content.websiteUrl || "",
        bannerImage: content.bannerImage || "",
        address: content.address || "",
        events: content.events || [],
        news: content.news || [],
        notices: content.notices || [],
        newsletters: content.newsletters || [],
        eventGallery: content.eventGallery || [],
        clubs: content.clubs || [],
        tabContent: content.tabContent || {},
        anoDetails: content.anoDetails || {
          name: 'Lt. Col. Rajesh Kumar',
          designation: 'Associate NCC Officer (ANO)',
          email: 'rajesh.kumar@university.edu',
          phone: '+91-9876543210',
          image: '/placeholder.svg',
          serviceRecord: '15 years in Indian Army',
          qualifications: 'B.Tech, M.Tech, Military Leadership Course',
          awards: 'Vishisht Seva Medal, Commendation Card'
        },
        cadetLeaders: content.cadetLeaders || [
          {
            name: 'Cadet Under Officer Vikram Singh',
            rank: 'CUO',
            year: 'Final Year',
            program: 'B.Tech Mechanical',
            email: 'vikram.singh@student.edu',
            image: '/placeholder.svg',
            achievements: 'Best Cadet 2023, RDC Participant, NCC B Certificate'
          },
          {
            name: 'Cadet Sergeant Major Anita Sharma',
            rank: 'CSM',
            year: 'Third Year',
            program: 'B.Sc Physics',
            email: 'anita.sharma@student.edu',
            image: '/placeholder.svg',
            achievements: 'Drill Competition Winner, CATC Participant, NCC A Certificate'
          },
          {
            name: 'Cadet Sergeant Rohit Patel',
            rank: 'SGT',
            year: 'Second Year',
            program: 'B.Com',
            email: 'rohit.patel@student.edu',
            image: '/placeholder.svg',
            achievements: 'Shooting Competition Winner, Adventure Camp Participant'
          }
        ],
        platoons: content.platoons || [
          { name: 'Alpha Platoon', cadets: 35, commander: 'CUO Vikram Singh', focus: 'Drill & Discipline' },
          { name: 'Bravo Platoon', cadets: 32, commander: 'CSM Anita Sharma', focus: 'Adventure Activities' },
          { name: 'Charlie Platoon', cadets: 30, commander: 'SGT Rohit Patel', focus: 'Social Service' },
          { name: 'Delta Platoon', cadets: 28, commander: 'SGT Priya Gupta', focus: 'Cultural Activities' }
        ],
        socialMedia: content.socialMedia || {
          facebook: "",
          twitter: "",
          instagram: "",
          youtube: "",
          linkedin: ""
        }
    });
    setSchoolEditor({ isCreating: false });
    setActiveNccSubTab("basic");
  };

  const selectMainTab = (tabId) => {
    setActiveTab(tabId);
    if (tabId === "nss") {
      const nss = schoolsList.find((s) => s.code === "NSS");
      if (nss) openNss(nss);
    } else if (tabId === "ncc") {
      const ncc = schoolsList.find((s) => s.code === "NCC");
      if (ncc) openNcc(ncc);
    } else if (tabId === "school") {
      setSelectedSchoolId(null);
      setSchoolEditor({ isCreating: false });
      setSchoolData(deepClone(EMPTY_SCHOOL_DATA));
    }
  };

  // Keys held in schoolData that are UI-only and must not be written into content.
  const SCHOOL_META_KEYS = new Set(["schoolCode", "schoolName", "schoolDescription", "name", "overview", "id"]);

  // Resolves to true when the save went through. Called from a click it gets the event, so only
  // a plain options object ({ silent, ...fields to save over schoolData }) is read.
  const handleSaveSchool = async (options) => {
    const extra = options && typeof options === "object" && !("nativeEvent" in options) ? options : {};
    const { silent = false, ...overrides } = extra;
    const source = { ...schoolData, ...overrides };
    /* Every school tab (School, Announcement, NSS, NCC) shares this handler and
       the same schoolData state, but each one only edits a slice of it. Building
       the payload from a fixed key list used to drop everything the current tab
       does not know about — saving NSS wiped its coordinator/units, and saving
       announcements wiped the school's clubs. Start from the stored content and
       overlay whatever is currently in state instead. */
    const storedContent = schoolsList.find((s) => s.id === selectedSchoolId)?.content || {};

    const editedContent = Object.fromEntries(
      Object.entries(source).filter(([key]) => !SCHOOL_META_KEYS.has(key)),
    );

    const payload = {
        name: source.schoolName || source.name || "",
        overview: source.schoolDescription || source.overview || "",
        content: { ...storedContent, ...editedContent },
        is_active: true
    };

    if (!payload.name) {
      setMessage("School Name is required.");
      return false;
    }

    setIsSchoolSaving(true);
    setSchoolApiError("");
    try {
        if (selectedSchoolId) {
            const updated = await updateSchool(selectedSchoolId, payload);
            setSchoolsList(prev => prev.map(s => s.id === selectedSchoolId ? updated : s));
            if (!silent) setMessage("School updated successfully!");
            return true;
        }
        setMessage("Schools are pre-seeded. Select a school to update.");
        return false;
    } catch (error) {
        const status = error?.response?.status;
        let detail;
        if (status === 401) {
          detail = "Your session expired. Please log in again — your edits are still on screen.";
        } else if (status === 413) {
          detail = "This school's content is too large to save in one request. Remove some gallery images or older items and try again.";
        } else {
          detail = getApiErrorMessage(error, "Failed to save school");
        }
        setSchoolApiError(detail);
        setMessage(detail);
        return false;
    } finally {
        setIsSchoolSaving(false);
    }
  };

  /* Club changes are saved straight away (with anything else edited for this school), and
     the list only changes on screen once the save has gone through. */
  const saveSchoolHomePage = async ({ homePage, schoolName }) => {
    const ok = await handleSaveSchool({ homePage, schoolName, silent: true });
    if (ok) {
      setSchoolData((prev) => ({ ...prev, schoolName }));
      setMessage("Home page saved. The school page now shows these changes.");
    }
    return ok;
  };

  /* Distinguished visitors live on the university's own row (code GBU) and save straight away. */
  const saveVisitors = async (list) => {
    const university = schoolsList.find((s) => s.code === VISITORS_SCHOOL_CODE);
    if (!university) {
      setMessage("The university record (GBU) was not found. Reload the page and try again.");
      return false;
    }
    try {
      const updated = await updateSchool(university.id, {
        name: university.name,
        overview: university.overview || "",
        content: { ...(university.content || {}), [VISITORS_KEY]: list },
        is_active: true,
      });
      setSchoolsList((prev) => prev.map((s) => (s.id === university.id ? updated : s)));
      setMessage("Distinguished visitors saved. The home page now shows these changes.");
      return true;
    } catch (error) {
      setMessage(getApiErrorMessage(error, "Failed to save the visitors."));
      return false;
    }
  };

  const saveSchoolClubs = async (nextClubs) => {
    const ok = await handleSaveSchool({ clubs: nextClubs, silent: true });
    if (ok) setSchoolData((prev) => ({ ...prev, clubs: nextClubs }));
    return ok;
  };



  const handleDeleteAccount = (account) => {
    const accountId = Number(account?.id);
    if (!Number.isInteger(accountId) || accountId <= 0) {
      setMessage("Only backend synced accounts can be deleted.");
      return;
    }

    requestConfirmation(
      "Delete Account",
      "Are you sure you want to delete this account? This will revoke their access to the portal.",
      async () => {
        setAccountApiError("");
        setAccountDeletingKey(String(accountId));

        try {
          await deleteAdminAccount(accountId);
          // Only faculty accounts are paginated; step back if the last one on this page went.
          const facultyOnPage = accounts.filter((item) => item.role === "faculty").length;
          const shouldMoveToPreviousPage =
            account.role === "faculty" && facultyOnPage === 1 && accountPagination.page > 1;
          if (shouldMoveToPreviousPage) {
            setAccountPagination((prev) => ({ ...prev, page: prev.page - 1 }));
          }
          setAccountsReloadToken((prev) => prev + 1);
          setAuditReloadToken((prev) => prev + 1);
          setActivityLog((prev) => [
            {
              id: `log-${Date.now()}`,
              action: `Deleted login account: ${account.username || account.name || accountId}`,
              time: new Date().toISOString(),
            },
            ...prev,
          ].slice(0, 12));
          setMessage("Login account deleted from backend.");
        } catch (error) {
          setAccountApiError(
            error?.response?.data?.message || error?.message || "Failed to delete account from backend.",
          );
          setMessage("Account delete failed. Please retry.");
        } finally {
          setAccountDeletingKey("");
        }
      }
    );
  };

  const handleSaveAccount = async () => {
    const form = accountEditor.form;
    if (!form?.username || !form?.role) {
      setMessage("Username and role are required.");
      return;
    }

    if (accountEditor.index === null && !form?.password) {
      setMessage("Password is required for new account creation.");
      return;
    }

    // New admin/school logins need a real email — the login OTP is sent there.
    const needsEmail = accountEditor.index === null && (form.role === "admin" || form.role === "school");
    if (needsEmail) {
      const normalizedEmail = String(form.email || "").trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        setMessage("Please enter a valid email. The login OTP will be sent to this email.");
        return;
      }

      const duplicateEmail = accounts.some(
        (item) => String(item.email || "").toLowerCase() === normalizedEmail,
      );
      if (duplicateEmail) {
        setMessage("This email is already used by another account.");
        return;
      }
    }

    const duplicate = accounts.some(
      (item, idx) =>
        idx !== accountEditor.index &&
        String(item.username || "").toLowerCase() === String(form.username || "").toLowerCase(),
    );

    if (duplicate) {
      setMessage("This username already exists. Please use a unique username.");
      return;
    }

    const normalizedRole = String(form.role || "").toLowerCase();
    const normalizedSchool = String(form.linkedSchool || "").trim().toLowerCase();
    const normalizedFacultyId = String(form.linkedFacultyId || "").trim().toLowerCase();
    const normalizedDepartment = String(form.linkedDepartment || "").trim();

    if (normalizedRole === "school" && !normalizedSchool) {
      setMessage("School account ke liye Linked School required hai.");
      return;
    }

    if (normalizedRole === "school") {
      const duplicateSchool = accounts.some((item, idx) => {
        if (idx === accountEditor.index) return false;
        if (String(item.role || "").toLowerCase() !== "school") return false;
        return String(item.linkedSchool || "").trim().toLowerCase() === normalizedSchool;
      });

      if (duplicateSchool) {
        setMessage("Is school ka account pehle se bana hua hai. Ek school ka sirf ek login allow hai.");
        return;
      }
    }

    if (normalizedRole === "teacher") {
  if (!normalizedFacultyId) {
    setMessage("Linked Faculty ID is required for a faculty account.");
    return;
  }

  if (!normalizedSchool) {
    setMessage("Linked School is required for a faculty account.");
    return;
  }

  if (!normalizedDepartment) {
    setMessage("Linked Department is required for a faculty account.");
    return;
  }

      const duplicateFacultyAccount = accounts.some((item, idx) => {
        if (idx === accountEditor.index) return false;
        if (String(item.role || "").toLowerCase() !== "faculty") return false;
        return String(item.linkedFacultyId || "").trim().toLowerCase() === normalizedFacultyId;
      });

      if (duplicateFacultyAccount) {
        setMessage("Is faculty ke liye login account pehle se exist karta hai.");
        return;
      }

      const linkedFacultyExists = facultyProfiles.some(
        (item) => String(item?.id || "").trim().toLowerCase() === normalizedFacultyId,
      );

      if (!linkedFacultyExists) {
        setMessage("Linked Faculty ID not found. Please select a valid faculty profile.");
        return;
      }
    }

    const resolvedSchoolMeta = resolveSchool(form.linkedSchool) || getSchoolByName(form.linkedSchool);
    const linkedSchoolValue = resolvedSchoolMeta?.code || String(form.linkedSchool || "").trim();
    const linkedDepartmentValue = resolveDepartmentName(resolvedSchoolMeta, form.linkedDepartment);

    const payload = {
      ...form,
      linkedSchool: linkedSchoolValue,
      linkedDepartment: linkedDepartmentValue,
    };

    setIsAccountSaving(true);
    setAccountApiError("");

    try {
      if (accountEditor.index === null) {
        await createAdminAccount(payload);
        setAccountPagination((prev) => ({ ...prev, page: 1 }));
      } else {
        const current = accounts[accountEditor.index];
        const accountId = Number(current?.id);
        if (!Number.isInteger(accountId) || accountId <= 0) {
          setMessage("Unable to update unsynced account. Please refresh and retry.");
          return;
        }
        await updateAdminAccount(accountId, payload);
      }

      setAccountsReloadToken((prev) => prev + 1);
      setAuditReloadToken((prev) => prev + 1);

      setActivityLog((prev) => [
        {
          id: `log-${Date.now()}`,
          action: `Updated login account: ${payload.username}`,
          time: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 12));

      setAccountEditor({ index: null, form: null });
      setMessage("Login account synced with backend successfully.");
    } catch (error) {
      const errorMessage = getApiErrorMessage(error, "Failed to save account to backend.");
      setAccountApiError(errorMessage);
      setMessage(`Account save failed. ${errorMessage}`);
    } finally {
      setIsAccountSaving(false);
    }
  };

  const departmentOptions = useMemo(() => {
    return SCHOOLS_META.flatMap((school) => school.departments)
      .map((dept) => dept.name)
      .filter(Boolean);
  }, []);

  const schoolOptions = useMemo(
    () => SCHOOLS_META.map((school) => ({
      label: school.name,
      value: school.code,
    })),
    []
  );

  const roleAwareDepartmentOptions = useMemo(() => {
    const activeSchool = String(accountEditor?.form?.linkedSchool || "").trim().toLowerCase();
    if (!activeSchool) return departmentOptions;

    const schoolMeta = resolveSchool(activeSchool) || getSchoolByName(activeSchool);
    const scopedDepartments = schoolMeta?.departments?.map((dept) => dept.name) || [];
    return scopedDepartments.length ? scopedDepartments : departmentOptions;
  }, [accountEditor?.form?.linkedSchool, departmentOptions]);

  const filteredFacultyProfiles = useMemo(() => {
    return facultyProfiles.map((faculty, index) => ({ faculty, index }));
  }, [facultyProfiles]);

  const filteredTenders = useMemo(() => {
    const query = tenderFilters.query.trim().toLowerCase();
    return tenders
      .map((tender, index) => ({ tender, index }))
      .filter(({ tender }) => {
        const matchesQuery =
          !query ||
          [tender.title, tender.description, tender.documentUrl, tender.id]
            .filter(Boolean)
            .join(" ")
            .toLowerCase()
            .includes(query);

        const isActive = isTenderActive(tender);
        const matchesStatus =
          tenderFilters.status === "all" ||
          (tenderFilters.status === "active" && isActive) ||
          (tenderFilters.status === "archived" && !isActive);

        return matchesQuery && matchesStatus;
      });
  }, [tenders, tenderFilters]);

  const recruitmentCurrentItems = useMemo(
    () =>
      (recruitmentData.categories || []).flatMap((category, categoryIndex) =>
        (category.tabs || []).map((tab, tabIndex) => ({
          ...tab,
          categoryType: category.type,
          categoryTitle: category.title,
          categoryIndex,
          tabIndex,
        })),
      ),
    [recruitmentData.categories],
  );

  const filteredRecruitmentCurrentItems = useMemo(() => {
    const query = recruitmentFilter.trim().toLowerCase();
    if (!query) return recruitmentCurrentItems;
    return recruitmentCurrentItems.filter((item) =>
      [item.title, item.label, item.ref, item.date, item.categoryTitle]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [recruitmentCurrentItems, recruitmentFilter]);

  const filteredRecruitmentArchivedItems = useMemo(() => {
    const query = recruitmentFilter.trim().toLowerCase();
    const list = recruitmentData.archived || [];
    if (!query) return list;
    return list.filter((item) =>
      [item.title, item.ref, item.date, item.year]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query),
    );
  }, [recruitmentData.archived, recruitmentFilter]);

  const parseRecruitmentDocuments = (value) => {
    return String(value || "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => {
        const [name, description, url] = line.split("|");
        return {
          name: (name || "Document").trim(),
          description: (description || "Official recruitment document").trim(),
          url: (url || "#").trim(),
        };
      });
  };

  const formatRecruitmentDocuments = (docs) => {
    return (Array.isArray(docs) ? docs : [])
      .map(
        (doc) =>
          `${doc.name || "Document"}|${doc.description || "Official recruitment document"}|${doc.url || "#"}`,
      )
      .join("\n");
  };

  /**
   * Persists a recruitment posting to the database.
   *
   * This used to write to local React state (mirrored into localStorage) only,
   * so nothing added here ever appeared on the public Recruitments page, which
   * reads from the API. Saves now go through the backend and the list is
   * re-read, keeping the dashboard and the website in step.
   */
  const saveRecruitmentEditor = async () => {
    const form = recruitmentEditor.form;
    if (!form?.title?.trim() || !form?.ref?.trim() || !form?.date) {
      setMessage("Recruitment title, reference number and date are required.");
      return;
    }

    const payload = {
      ...form,
      label: form.label || form.title,
      year: form.year || String(form.date).slice(0, 4),
      documents: parseRecruitmentDocuments(form.documentsText),
    };

    setIsRecruitmentSaving(true);
    setRecruitmentApiError("");

    try {
      // Only a positive integer id is a real database row. Legacy localStorage
      // entries carry ids like "tab-1699..." and "" coerces to 0, so both must
      // fall through to a create rather than updating row 0.
      const existingId = Number(form.id);
      const isExisting = Number.isInteger(existingId) && existingId > 0;

      if (isExisting) {
        await updateRecruitment(existingId, payload);
      } else {
        await createRecruitment(payload);
      }

      await reloadRecruitments();
      setMessage(
        isExisting ? "Recruitment updated and published." : "Recruitment created and published.",
      );
    } catch (error) {
      const detail = getApiErrorMessage(error, "Failed to save recruitment");
      setRecruitmentApiError(detail);
      setMessage(detail);
      return;
    } finally {
      setIsRecruitmentSaving(false);
    }

    setRecruitmentEditor({ mode: null, index: null, form: null });
  };

  /** Deletes a posting from the database, then refreshes the list. */
  const removeRecruitment = async (item, label) => {
    const id = Number(item?.id);
    if (!Number.isFinite(id)) {
      setMessage("This entry is not saved in the database yet.");
      return;
    }

    setRecruitmentApiError("");
    try {
      await deleteRecruitment(id);
      await reloadRecruitments();
      setMessage(`${label} recruitment post deleted.`);
    } catch (error) {
      const detail = getApiErrorMessage(error, "Failed to delete recruitment");
      setRecruitmentApiError(detail);
      setMessage(detail);
    }
  };

  const deleteRecruitmentCurrent = (item) => removeRecruitment(item, "Current");
  const deleteRecruitmentArchived = (item) => removeRecruitment(item, "Archived");

  const handleSaveFacultyProfile = async () => {
    if (!facultyEditor.form?.name?.trim()) {
      setMessage("Faculty name is required.");
      return;
    }

    const facultyForm = {
      ...facultyEditor.form,
      createLoginAccount: toBool(facultyEditor.form.createLoginAccount, true),
      sendCredentialsEmail: toBool(facultyEditor.form.sendCredentialsEmail, true),
    };

    const isEdit = facultyEditor.index !== null;
    setIsFacultySaving(true);
    setFacultyApiError("");

    let savedFaculty;
    let resultMessage = "Faculty profile synced with backend successfully.";

    try {
      if (isEdit) {
        if (!facultyForm.id) {
          setMessage("Faculty id missing. Please refresh and retry.");
          return;
        }
        savedFaculty = await updateFacultyProfile(facultyForm.id, facultyForm);
      } else {
        const rawResponse = await createFacultyProfile(facultyForm);
        savedFaculty = rawResponse;

        // Backend auto-creates login account and returns credentials
        if (rawResponse?.loginAccount) {
          resultMessage = `Faculty "${savedFaculty.name}" created successfully! Credentials have been sent to their email.`;
          
          // Refresh accounts list since a new account was created
          setAccountPagination((prev) => ({ ...prev, page: 1 }));
          setAccountsReloadToken((prev) => prev + 1);
          setAuditReloadToken((prev) => prev + 1);
        } else if (!isEdit && facultyForm.createLoginAccount) {
          resultMessage = `Faculty "${savedFaculty.name}" created. Login account may already exist or email was missing.`;
        }
      }

      setFacultyProfiles((prev) => {
        const next = [...prev];
        const existingIndex = next.findIndex((item) => item.id === savedFaculty.id);
        if (existingIndex >= 0) next[existingIndex] = savedFaculty;
        else next.unshift(savedFaculty);
        return next;
      });
      setFacultyReloadToken((prev) => prev + 1);

      setActivityLog((prev) => [
        {
          id: `log-${Date.now()}`,
          action: `${isEdit ? "Updated" : "Created"} faculty profile: ${savedFaculty.name}`,
          time: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 12));

      setFacultyEditor({ index: null, form: null });
      setMessage(resultMessage);
    } catch (error) {
      const errorMessage = getApiErrorMessage(error, "Failed to save faculty to backend.");
      setFacultyApiError(errorMessage);
      setMessage(`Faculty save failed. ${errorMessage}`);
    } finally {
      setIsFacultySaving(false);
    }
  };

  const handleDeleteFaculty = (faculty, actualIndex) => {
    requestConfirmation(
      "Delete Faculty Profile",
      `Are you sure you want to delete ${faculty.name || "this faculty"}? This action cannot be undone.`,
      async () => {
        const key = faculty?.id || `faculty-${actualIndex}`;
        const previous = [...facultyProfiles];

    setFacultyApiError("");
    setFacultyDeletingKey(String(key));
    setFacultyProfiles((prev) => prev.filter((_, i) => i !== actualIndex));

    if (!faculty?.id) {
      setMessage("Local faculty entry removed. Backend delete skipped because no ID was found.");
      setFacultyDeletingKey("");
      return;
    }

    try {
      await deleteFacultyProfile(faculty.id);
      setFacultyReloadToken((prev) => prev + 1);
      setActivityLog((prev) => [
        {
          id: `log-${Date.now()}`,
          action: `Deleted faculty profile: ${faculty.name || faculty.id}`,
          time: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 12));
      setMessage("Faculty deleted successfully.");
      } catch (error) {
        setFacultyProfiles(previous);
        setFacultyApiError(
          error?.response?.data?.message || error?.message || "Failed to delete faculty from backend.",
        );
        setMessage("Faculty delete failed. Previous data restored.");
      } finally {
        setFacultyDeletingKey("");
      }
    });
  };

  const handleDeleteTender = async (tender, actualIndex) => {
    const key = tender.localId || tender.id || `tender-${actualIndex}`;
    const previous = [...tenders];

    setTenderApiError("");
    setTenderDeletingKey(String(key));
    setTenders((prev) => prev.filter((_, i) => i !== actualIndex));

    try {
      if (tender.id && !String(tender.id).startsWith("tmp-")) {
        await deleteTender(tender.id);
      }

      setActivityLog((prev) => [
        {
          id: `log-${Date.now()}`,
          action: `Deleted tender: ${tender.title || tender.id || "untitled"}`,
          time: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 12));
      setMessage("Tender deleted successfully.");
    } catch (error) {
      setTenders(previous);
      setTenderApiError(
        error?.response?.data?.message || error?.message || "Failed to delete tender from backend.",
      );
      setMessage("Tender delete failed. Previous data restored.");
    } finally {
      setTenderDeletingKey("");
    }
  };

  /* ── IT Cell Team Management Handlers ── */
  const handleSaveItcellMember = async () => {
    const form = itcellEditor.form;
    if (!form?.name || !form?.role || !form?.department || !form?.designation || !form?.teamType) {
      setMessage("Name, role, department, designation, and team type are required.");
      return;
    }

    setIsItcellSaving(true);
    setItcellApiError("");

    let skillsArray = [];
    if (typeof form.skills === "string") {
      skillsArray = form.skills.split(",").map(s => s.trim()).filter(Boolean);
    } else if (Array.isArray(form.skills)) {
      skillsArray = form.skills;
    }

    const payload = {
      name: String(form.name).trim(),
      role: String(form.role).trim(),
      department: String(form.department).trim(),
      designation: String(form.designation).trim(),
      image: String(form.image || "").trim(),
      email: String(form.email || "").trim(),
      linkedin: String(form.linkedin || "").trim(),
      portfolio: String(form.portfolio || "").trim(),
      bio: String(form.bio || "").trim(),
      skills: skillsArray,
      teamType: String(form.teamType).trim(),
      sortOrder: Number(form.sortOrder || 0),
      isActive: Boolean(form.isActive),
    };

    const isCreate = itcellEditor.index === null;

    try {
      if (isCreate) {
        await createItcellMember(payload);
        setMessage("IT Cell member added successfully.");
      } else {
        await updateItcellMember(form.id, payload);
        setMessage("IT Cell member updated successfully.");
      }
      setItcellEditor({ index: null, form: null });
      setItcellReloadToken((prev) => prev + 1);
    } catch (error) {
      setItcellApiError(
        error?.response?.data?.message || error?.message || "Failed to save IT Cell member."
      );
      setMessage("Failed to save IT Cell member.");
    } finally {
      setIsItcellSaving(false);
    }
  };

  const handleDeleteItcellMember = async (index) => {
    const member = itcellMembers.all[index];
    if (!member) return;

    if (!confirm(`Are you sure you want to delete IT Cell member ${member.name}?`)) {
      return;
    }

    setItcellDeletingKey(String(member.id));
    setItcellApiError("");

    try {
      await deleteItcellMember(member.id);
      setMessage("IT Cell member deleted successfully.");
      setItcellReloadToken((prev) => prev + 1);
    } catch (error) {
      setItcellApiError(
        error?.response?.data?.message || error?.message || "Failed to delete IT Cell member."
      );
      setMessage("Failed to delete IT Cell member.");
    } finally {
      setItcellDeletingKey("");
    }
  };

  const handleItcellReorder = async (actualIndex, direction) => {
    const member = itcellMembers.all[actualIndex];
    if (!member) return;

    const teamMembers = itcellMembers.all.filter(m => m.teamType === member.teamType);
    const subIdx = teamMembers.findIndex(m => m.id === member.id);
    if (subIdx === -1) return;

    let swapWithSubIdx = direction === "up" ? subIdx - 1 : subIdx + 1;
    if (swapWithSubIdx < 0 || swapWithSubIdx >= teamMembers.length) return;

    const otherMember = teamMembers[swapWithSubIdx];
    if (!otherMember) return;

    setIsItcellSaving(true);
    setItcellApiError("");

    try {
      const tempSortOrder = member.sortOrder;
      await updateItcellMember(member.id, { ...member, sortOrder: otherMember.sortOrder });
      await updateItcellMember(otherMember.id, { ...otherMember, sortOrder: tempSortOrder });

      setMessage("Display order updated.");
      setItcellReloadToken((prev) => prev + 1);
    } catch (error) {
      setItcellApiError(
        error?.response?.data?.message || error?.message || "Failed to update display order."
      );
      setMessage("Failed to update display order.");
    } finally {
      setIsItcellSaving(false);
    }
  };

  const handleSaveTender = async () => {
    const form = tenderEditor.form;
    if (!form?.title || !form?.description || !form?.closingDate || !form?.documentUrl) {
      setMessage("Title, description, closing date, and document URL are required.");
      return;
    }

    setIsTenderSaving(true);
    setTenderApiError("");

    const payload = {
      id: form.id || "",
      title: String(form.title).trim(),
      description: String(form.description).trim(),
      closingDate: form.closingDate,
      documentUrl: String(form.documentUrl).trim(),
      localId: form.localId || `tender-${Date.now()}`,
    };

    const isCreate = tenderEditor.index === null;
    const rollbackState = [...tenders];

    if (isCreate) {
      const tempId = `tmp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const optimisticTender = {
        ...payload,
        id: tempId,
        localId: tempId,
      };

      setTenders((prev) => [optimisticTender, ...prev]);
      setTenderEditor({ index: null, form: null });

      try {
        const created = await createTender(payload);
        setTenders((prev) =>
          prev.map((item) => (item.localId === tempId ? { ...item, ...created, localId: created.localId || created.id || tempId } : item)),
        );
        setActivityLog((prev) => [
          {
            id: `log-${Date.now()}`,
            action: `Created tender: ${created.title}`,
            time: new Date().toISOString(),
          },
          ...prev,
        ].slice(0, 12));
        setMessage("Tender created and synced with backend.");
      } catch (error) {
        setTenders(rollbackState);
        setTenderApiError(
          error?.response?.data?.message || error?.message || "Failed to create tender on backend.",
        );
        setMessage("Tender create failed. Previous data restored.");
      } finally {
        setIsTenderSaving(false);
      }
      return;
    }

    const target = tenders[tenderEditor.index];
    const targetKey = target?.localId || target?.id || payload.localId;

    setTenders((prev) =>
      prev.map((item, index) =>
        index === tenderEditor.index || item.localId === targetKey
          ? {
              ...item,
              ...payload,
              localId: item.localId || payload.localId,
            }
          : item,
      ),
    );
    setTenderEditor({ index: null, form: null });

    try {
      if (target?.id && !String(target.id).startsWith("tmp-")) {
        const updated = await updateTender(target.id, payload);
        setTenders((prev) =>
          prev.map((item) =>
            item.localId === targetKey || item.id === target.id
              ? { ...item, ...updated, localId: updated.localId || updated.id || targetKey }
              : item,
          ),
        );
      } else {
        const created = await createTender(payload);
        setTenders((prev) =>
          prev.map((item) =>
            item.localId === targetKey
              ? { ...item, ...created, localId: created.localId || created.id || targetKey }
              : item,
          ),
        );
      }

      setActivityLog((prev) => [
        {
          id: `log-${Date.now()}`,
          action: `Updated tender: ${payload.title}`,
          time: new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 12));
      setMessage("Tender updated and synced with backend.");
    } catch (error) {
      setTenders(rollbackState);
      setTenderApiError(
        error?.response?.data?.message || error?.message || "Failed to update tender on backend.",
      );
      setMessage("Tender update failed. Previous data restored.");
    } finally {
      setIsTenderSaving(false);
    }
  };

  const healthChecks = useMemo(() => {
    const inactiveAccounts = accounts.filter((item) => item.status === "inactive").length;
    const schoolUsersWithoutCode = accounts.filter(
      (item) => item.role === "school" && !String(item.linkedSchool || "").trim(),
    ).length;
    const facultyWithoutEmail = facultyProfiles.filter((item) => !String(item.email || "").trim()).length;
    const sectionsMissingData = [
      { key: "events", value: schoolData.counts?.events || 0, label: "Events" },
      { key: "news", value: schoolData.counts?.news || 0, label: "News" },
      { key: "notices", value: schoolData.counts?.notices || 0, label: "Notices" },
      { key: "newsletters", value: schoolData.counts?.newsletters || 0, label: "Newsletters" },
      { key: "gallery", value: schoolData.eventGallery?.length || 0, label: "Event Gallery" },
    ]
      .filter((item) => item.value === 0)
      .map((item) => item.label);

    return [
      {
        id: "inactive-accounts",
        title: "Inactive Accounts",
        value: inactiveAccounts,
        status: inactiveAccounts > 0 ? "warning" : "good",
      },
      {
        id: "school-code",
        title: "School Users Missing Code",
        value: schoolUsersWithoutCode,
        status: schoolUsersWithoutCode > 0 ? "warning" : "good",
      },
      {
        id: "faculty-email",
        title: "Faculty Missing Email",
        value: facultyWithoutEmail,
        status: facultyWithoutEmail > 0 ? "warning" : "good",
      },
      {
        id: "sections-empty",
        title: "Empty Content Sections",
        value: sectionsMissingData.length,
        detail: sectionsMissingData.join(", "),
        status: sectionsMissingData.length > 0 ? "warning" : "good",
      },
    ];
  }, [accounts, facultyProfiles, schoolData]);

  const renderCollectionEditor = (listKey, title, fields, newItemTemplate) => {
    const pagination = collectionPagination[listKey] || { page: 1, limit: 10 };
    const setPagination = (updateFn) => {
      setCollectionPagination((prev) => {
        const curr = prev[listKey] || { page: 1, limit: 10 };
        const updated = typeof updateFn === "function" ? updateFn(curr) : updateFn;
        return {
          ...prev,
          [listKey]: updated,
        };
      });
    };

    const filteredItems = (schoolData[listKey] || [])
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => {
        const query = (collectionFilters[listKey] || "").trim().toLowerCase();
        if (!query) return true;
        
        const checkValue = (val) => {
          if (val === null || val === undefined) return false;
          if (typeof val === "object") {
            return Object.values(val).some(checkValue);
          }
          return String(val).toLowerCase().includes(query);
        };
        
        return Object.values(item || {}).some(checkValue);
      });

    const total = filteredItems.length;
    const page = pagination.page;
    const limit = pagination.limit;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const startIndex = (page - 1) * limit;
    const paginatedItems = filteredItems.slice(startIndex, startIndex + limit);

    return (
      <div className={cardClass}>
        {/* Tab Header */}
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-semibold text-slate-900">{title} List</h3>
            <p className="text-xs text-slate-500 mt-0.5">Showing list of {title.toLowerCase()} for this school/organization.</p>
          </div>
          <button
            type="button"
            onClick={() => openCollectionAdd(listKey, newItemTemplate)}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-600 transition"
          >
            <Plus className="h-3.5 w-3.5" /> Add New
          </button>
        </div>

        {/* Filter / Search Bar */}
        <div className="w-full">
          <FilterBar
            searchValue={collectionFilters[listKey] || ""}
            onSearchChange={(value) => {
              setCollectionFilters((prev) => ({ ...prev, [listKey]: value }));
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
            searchPlaceholder={`Search ${title.toLowerCase()}...`}
            onClear={() => {
              setCollectionFilters((prev) => ({ ...prev, [listKey]: "" }));
              setPagination((prev) => ({ ...prev, page: 1 }));
            }}
          />

          {/* Paginated Widescreen Table */}
          <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Title / Name</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Category / Type</th>
                  {listKey === "events" && <th className="px-4 py-3">Venue</th>}
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {paginatedItems.length > 0 ? (
                  paginatedItems.map(({ item, index }) => {
                    const primaryValue = item.title || item.name || item.id || `Item ${index + 1}`;
                    const itemDate = item.date || item.eventDate || "";
                    const categoryValue = item.category || item.type || "N/A";

                    return (
                      <tr key={`${listKey}-${item.id || index}`} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 py-3">
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate max-w-xs sm:max-w-md md:max-w-lg">{primaryValue}</p>
                            {item.tagline && <p className="text-xs text-slate-400 mt-0.5">{item.tagline}</p>}
                            {item.excerpt && <p className="text-xs text-slate-400 mt-0.5 truncate max-w-xs">{item.excerpt}</p>}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs font-semibold text-slate-600">
                          {itemDate || "N/A"}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 border border-indigo-100 uppercase tracking-wider">
                            {categoryValue}
                          </span>
                        </td>
                        {listKey === "events" && (
                          <td className="px-4 py-3 text-xs text-slate-600 font-semibold truncate max-w-xs">
                            {item.venue || "N/A"}
                          </td>
                        )}
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openCollectionEdit(listKey, index, item)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
                            >
                              <Pencil className="h-3.5 w-3.5" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteCollectionItem(listKey, index)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition shadow-sm"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="px-4 py-8 text-center text-slate-500 font-normal">
                      No items found in {title.toLowerCase()}. Click "Add New" to create one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Local Pagination Controls */}
          <div className="mt-4 flex flex-col items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 sm:flex-row">
            <div className="flex items-center gap-2">
              <span>Show</span>
              <select
                className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 outline-none"
                value={limit}
                onChange={(e) => {
                  const newLimit = Number(e.target.value);
                  setPagination({ page: 1, limit: newLimit });
                }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span>entries</span>
              <span className="text-slate-400">|</span>
              <span>
                Showing {total ? startIndex + 1 : 0}
                -
                {Math.min(startIndex + limit, total)} of{" "}
                {total}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPagination((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition"
              >
                Previous
              </button>
              <span className="font-semibold text-slate-800">
                Page {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPagination((prev) => ({ ...prev, page: Math.min(totalPages, prev.page + 1) }))}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Modal Overlay for Add/Edit Collection Item */}
        {collectionEditors[listKey]?.form && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl flex flex-col max-h-[90vh] my-8 animate-in fade-in zoom-in-95 duration-150">
              {/* Modal Header */}
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {collectionEditors[listKey].index === null ? `➕ Add ${title}` : `Edit ${title}`}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {collectionEditors[listKey].index === null
                      ? `Create a new entry in ${title.toLowerCase()}`
                      : `Update details for ${collectionEditors[listKey].form.title || collectionEditors[listKey].form.name || "item"}.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCollectionEditors((prev) => ({ ...prev, [listKey]: { index: null, form: null } }))}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-3">
                {fields.map((field) => (
                  <Field key={`${listKey}-${field.key}`} label={field.label} required={field.required}>
                    {field.type === "textarea" ? (
                      <textarea
                        className={`${inputClass} min-h-[90px]`}
                        value={collectionEditors[listKey].form[field.key] || ""}
                        onChange={(e) => updateCollectionFormField(listKey, field, e.target.value)}
                        placeholder={`Enter ${field.label.toLowerCase()}`}
                      />
                    ) : field.type === "boolean" ? (
                      <select
                        className={inputClass}
                        value={String(collectionEditors[listKey].form[field.key] ?? false)}
                        onChange={(e) => updateCollectionFormField(listKey, field, e.target.value)}
                      >
                        <option value="true">true</option>
                        <option value="false">false</option>
                      </select>
                    ) : field.type === "select" ? (
                      <select
                        className={inputClass}
                        value={collectionEditors[listKey].form[field.key] || ""}
                        onChange={(e) => updateCollectionFormField(listKey, field, e.target.value)}
                      >
                        {(field.options || []).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : field.key === "pdfUrl" || field.key === "documentUrl" ? (
                      <FileUploadField
                        label=""
                        value={collectionEditors[listKey].form[field.key] || ""}
                        onChange={(url) => updateCollectionFormField(listKey, field, url)}
                        accept=".pdf"
                        folder={listKey === "notices" ? "nss/notices" : listKey === "nccNotices" ? "ncc/notices" : "documents"}
                      />
                    ) : (
                      <input
                        className={inputClass}
                        type={field.type || "text"}
                        value={collectionEditors[listKey].form[field.key] || ""}
                        onChange={(e) => updateCollectionFormField(listKey, field, e.target.value)}
                      />
                    )}
                  </Field>
                ))}
              </div>

              <button
                type="button"
                onClick={() => saveCollectionForm(listKey)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-sky-600"
              >
                Apply Changes
              </button>
              <p className="mt-2 text-center text-xs text-slate-500">
                Applies to the list below. Click the Save button at the top of the page to store it in the database.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderAccountsTab = () => (
    <div className="space-y-4">
      <div className={cardClass}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">User Login ID & Password Management</h2>
          <button
            type="button"
            onClick={() =>
              setAccountEditor({
                index: null,
                form: {
                  id: `acc-${Date.now()}`,
                  name: "",
                  username: "",
                  email: "",
                  password: "",
                  role: "faculty",
                  status: "active",
                  linkedFacultyId: "",
                  linkedSchool: schoolData.schoolCode || "",
                  linkedDepartment: "",
                },
              })
            }
            className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-600"
          >
            <UserPlus className="h-3.5 w-3.5" /> Create Login
          </button>
        </div>

        {isAccountsLoading ? (
          <div className="mb-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
            Loading login accounts from backend API...
          </div>
        ) : null}

        {accountApiError ? (
          <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            API Error: {accountApiError}
          </div>
        ) : null}

        <div className="w-full">
            <FilterBar
              searchValue={accountFilters.query}
              onSearchChange={(value) => {
                setAccountFilters((prev) => ({ ...prev, query: value }));
                setAccountPagination((prev) => ({ ...prev, page: 1 }));
              }}
              searchPlaceholder="Search by name, username, faculty ID, school code..."
              onClear={() => {
                setAccountFilters({ query: "", role: "all", status: "all" });
                setAccountPagination((prev) => ({ ...prev, page: 1 }));
              }}
            >
              <select
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
                value={accountFilters.role}
                onChange={(e) => {
                  setAccountFilters((prev) => ({ ...prev, role: e.target.value }));
                  setAccountPagination((prev) => ({ ...prev, page: 1 }));
                }}
              >
                <option value="all">All Roles</option>
                <option value="admin">admin</option>
                <option value="school">school</option>
                <option value="faculty">faculty</option>
              </select>
              <select
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
                value={accountFilters.status}
                onChange={(e) => {
                  setAccountFilters((prev) => ({ ...prev, status: e.target.value }));
                  setAccountPagination((prev) => ({ ...prev, page: 1 }));
                }}
              >
                <option value="all">All Status</option>
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </select>
            </FilterBar>

            {/* Filter and group accounts into two categories */}
            {(() => {
              const adminAndSchoolAccounts = accounts.filter(acc => acc.role === "admin" || acc.role === "school");
              const facultyAccounts = accounts.filter(acc => acc.role === "faculty");
              const showFacultySection = accountFilters.role === "all" || accountFilters.role === "faculty";

              return (
                <div className="space-y-6">
                  {/* Category 1: Admins and School Management Accounts — always pinned on top, not paginated */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-blue-500" />
                      Admin & School Portal Accounts ({adminAndSchoolAccounts.length})
                    </h3>
                    {adminAndSchoolAccounts.length > 0 ? (
                      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200">
                            <tr>
                              <th className="px-4 py-2.5">Full Name</th>
                              <th className="px-4 py-2.5">Username</th>
                              <th className="px-4 py-2.5">Role</th>
                              <th className="px-4 py-2.5">Linked School</th>
                              <th className="px-4 py-2.5 text-center">Status</th>
                              <th className="px-4 py-2.5 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium">
                            {adminAndSchoolAccounts.map((acc) => {
                              const isActive = acc.status === "active";
                              const isDeleting = accountDeletingKey === String(acc.id || "");
                              return (
                                <tr key={acc.id} className="hover:bg-slate-50/50">
                                  <td className="px-4 py-2.5 text-slate-900 font-bold">{acc.name || "-"}</td>
                                  <td className="px-4 py-2.5 text-slate-500">@{acc.username}</td>
                                  <td className="px-4 py-2.5">
                                    <span className={`inline-block rounded-full px-2 py-0.5 border text-[10px] font-bold uppercase tracking-wider ${
                                      acc.role === "admin" ? "bg-blue-50 text-blue-800 border-blue-200" : "bg-indigo-50 text-indigo-800 border-indigo-200"
                                    }`}>
                                      {acc.role}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2.5 text-slate-700">{acc.linkedSchool || "-"}</td>
                                  <td className="px-4 py-2.5 text-center">
                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                      isActive ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-slate-100 text-slate-600 border-slate-200"
                                    }`}>
                                      <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-slate-400"}`} />
                                      {acc.status}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2.5 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        type="button"
                                        disabled={isAccountSaving || isDeleting}
                                        onClick={() => setAccountEditor({ index: accounts.indexOf(acc), form: { ...acc } })}
                                        className="rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isAccountSaving || isDeleting}
                                        onClick={() => handleDeleteAccount(acc)}
                                        className="rounded border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 transition"
                                      >
                                        {isDeleting ? "Deleting..." : "Delete"}
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4 text-center text-xs text-slate-500">
                        No admin or school accounts found.
                      </div>
                    )}
                  </div>

                  {/* Category 2: Faculty Portal Accounts — the only paginated list */}
                  {showFacultySection ? (
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500" />
                      Faculty Portal Accounts ({accountPagination.total})
                    </h3>
                    <div className="max-h-[600px] overflow-y-auto pr-1 pb-2">
                    {facultyAccounts.length > 0 ? (
                      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead className="bg-slate-50 text-slate-500 uppercase font-semibold text-[10px] tracking-wider border-b border-slate-200">
                            <tr>
                              <th className="px-4 py-2.5">Full Name</th>
                              <th className="px-4 py-2.5">Username</th>
                              <th className="px-4 py-2.5">Linked Faculty ID</th>
                              <th className="px-4 py-2.5">School / Dept</th>
                              <th className="px-4 py-2.5 text-center">Status</th>
                              <th className="px-4 py-2.5 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 font-medium">
                            {facultyAccounts.map((acc) => {
                              const isActive = acc.status === "active";
                              const isDeleting = accountDeletingKey === String(acc.id || "");
                              return (
                                <tr key={acc.id} className="hover:bg-slate-50/50">
                                  <td className="px-4 py-2.5 text-slate-900 font-bold">{acc.name || "-"}</td>
                                  <td className="px-4 py-2.5 text-slate-500">@{acc.username}</td>
                                  <td className="px-4 py-2.5">
                                    <span className="font-mono bg-slate-50 border border-slate-200 px-1.5 py-0.5 rounded text-[11px] text-slate-700 select-all">
                                      {acc.linkedFacultyId || "-"}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2.5 text-slate-700">
                                    {acc.linkedSchool || acc.linkedDepartment ? (
                                      <span className="truncate max-w-[200px] block" title={`${acc.linkedSchool || ""} - ${acc.linkedDepartment || ""}`}>
                                        {acc.linkedSchool || "-"}{acc.linkedDepartment ? ` / ${acc.linkedDepartment}` : ""}
                                      </span>
                                    ) : (
                                      "-"
                                    )}
                                  </td>
                                  <td className="px-4 py-2.5 text-center">
                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                      isActive ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-slate-100 text-slate-600 border-slate-200"
                                    }`}>
                                      <span className={`h-1.5 w-1.5 rounded-full ${isActive ? "bg-emerald-500" : "bg-slate-400"}`} />
                                      {acc.status}
                                    </span>
                                  </td>
                                  <td className="px-4 py-2.5 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        type="button"
                                        disabled={isAccountSaving || isDeleting}
                                        onClick={() => setAccountEditor({ index: accounts.indexOf(acc), form: { ...acc } })}
                                        className="rounded border border-slate-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        type="button"
                                        disabled={isAccountSaving || isDeleting}
                                        onClick={() => handleDeleteAccount(acc)}
                                        className="rounded border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 transition"
                                      >
                                        {isDeleting ? "Deleting..." : "Delete"}
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-4 text-center text-xs text-slate-500">
                        No faculty accounts found on this page.
                      </div>
                    )}
                    </div>
                  </div>
                  ) : null}
                </div>
              );
            })()}

            {/* Pagination Controls Footer */}
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-700">
              <div className="flex items-center gap-4 flex-wrap">
                <span>
                  Showing {accountPagination.total ? (accountPagination.page - 1) * accountPagination.limit + 1 : 0}
                  -
                  {Math.min(accountPagination.page * accountPagination.limit, accountPagination.total)} of{" "}
                  {accountPagination.total} faculty accounts
                </span>

                <div className="flex items-center gap-1.5">
                  <span className="text-slate-500 font-medium">Show:</span>
                  <select
                    value={accountPagination.limit}
                    onChange={(e) => {
                      const newLimit = parseInt(e.target.value, 10);
                      setAccountPagination((prev) => ({ ...prev, limit: newLimit, page: 1 }));
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 focus:outline-none"
                  >
                    <option value={20}>20 rows</option>
                    <option value={50}>50 rows</option>
                    <option value={100}>100 rows</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isAccountsLoading || accountPagination.page <= 1}
                  onClick={() =>
                    setAccountPagination((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))
                  }
                  className="rounded-md border border-slate-300 bg-white px-2 py-1 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Previous
                </button>
                <span>
                  Page {accountPagination.page} / {accountPagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={
                    isAccountsLoading || accountPagination.page >= accountPagination.totalPages
                  }
                  onClick={() =>
                    setAccountPagination((prev) => ({
                      ...prev,
                      page: Math.min(prev.totalPages, prev.page + 1),
                    }))
                  }
                  className="rounded-md border border-slate-300 bg-white px-2 py-1 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Next
                </button>
            </div>
          </div>
        </div>

          {/* Modal Overlay for Add/Edit Account */}
          {accountEditor.form && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
              <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl flex flex-col max-h-[90vh] my-8 animate-in fade-in zoom-in-95 duration-150">
                {/* Modal Header */}
                <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 text-left">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900">
                      {accountEditor.index === null ? "➕ Create Login Account" : "Edit Login Account"}
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {accountEditor.index === null
                        ? "Create a new portal login account."
                        : `Modify portal login settings for ${accountEditor.form.name}.`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAccountEditor({ index: null, form: null })}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Scrollable Form Body */}
                <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-left">

                  <Field label="Full Name">
                    <input
                      className={inputClass}
                      value={accountEditor.form.name || ""}
                      onChange={(e) =>
                        setAccountEditor((prev) => ({ ...prev, form: { ...prev.form, name: e.target.value } }))
                      }
                    />
                  </Field>
                  <Field label="Username">
                    <input
                      className={inputClass}
                      value={accountEditor.form.username || ""}
                      onChange={(e) =>
                        setAccountEditor((prev) => ({ ...prev, form: { ...prev.form, username: e.target.value } }))
                      }
                    />
                  </Field>
                  {accountEditor.index === null &&
                  (accountEditor.form.role === "admin" || accountEditor.form.role === "school") ? (
                  <Field label="Email">
                    <input
                      className={inputClass}
                      type="email"
                      autoComplete="off"
                      placeholder="name@gbu.ac.in"
                      value={accountEditor.form.email || ""}
                      onChange={(e) =>
                        setAccountEditor((prev) => ({ ...prev, form: { ...prev.form, email: e.target.value } }))
                      }
                    />
                  </Field>
                  ) : null}
                  <Field label="Password">
                    <div className="flex items-center gap-2">
                      <input
                        className={inputClass}
                        type={showPassword ? "text" : "password"}
                        value={accountEditor.form.password || ""}
                        onChange={(e) =>
                          setAccountEditor((prev) => ({ ...prev, form: { ...prev.form, password: e.target.value } }))
                        }
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-slate-600 hover:bg-slate-100"
                        title={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setAccountEditor((prev) => ({
                            ...prev,
                            form: { ...prev.form, password: generateStrongPassword() },
                          }))
                        }
                        className="inline-flex h-10 items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Sparkles className="h-3.5 w-3.5" /> Generate
                      </button>
                    </div>
                  </Field>
                  <Field label="Role">
                    <select
                      className={inputClass}
                      value={accountEditor.form.role || "faculty"}
                      onChange={(e) => {
                        const nextRole = e.target.value;
                        setAccountEditor((prev) => {
                          const current = prev.form || {};
                          if (nextRole === "admin") {
                            return {
                              ...prev,
                              form: {
                                ...current,
                                role: nextRole,
                                linkedFacultyId: "",
                                linkedSchool: "",
                                linkedDepartment: "",
                              },
                            };
                          }

                          if (nextRole === "school") {
                            return {
                              ...prev,
                              form: {
                                ...current,
                                role: nextRole,
                                linkedFacultyId: "",
                                linkedDepartment: "",
                                linkedSchool: current.linkedSchool || schoolData.schoolCode || "",
                              },
                            };
                          }

                          return {
                            ...prev,
                            form: {
                              ...current,
                              role: nextRole,
                              linkedSchool: current.linkedSchool || schoolData.schoolCode || "",
                              linkedDepartment: current.linkedDepartment || "",
                            },
                          };
                        });
                      }}
                    >
                      <option value="admin">admin</option>
                      <option value="school">school</option>
                      <option value="faculty">faculty</option>
                    </select>
                  </Field>
                  <Field label="Status">
                    <select
                      className={inputClass}
                      value={accountEditor.form.status || "active"}
                      onChange={(e) =>
                        setAccountEditor((prev) => ({ ...prev, form: { ...prev.form, status: e.target.value } }))
                      }
                    >
                      <option value="active">active</option>
                      <option value="inactive">inactive</option>
                    </select>
                  </Field>
                  <Field
                    label={
                      accountEditor.form.role === "faculty"
                        ? "Linked Faculty ID (required)"
                        : "Linked Faculty ID"
                    }
                  >
                    <input
                      className={inputClass}
                      value={accountEditor.form.linkedFacultyId || ""}
                      onChange={(e) =>
                        setAccountEditor((prev) => ({
                          ...prev,
                          form: { ...prev.form, linkedFacultyId: e.target.value },
                        }))
                      }
                      list="faculty-id-options"
                      placeholder={
                        accountEditor.form.role === "faculty"
                          ? "Example: SOICT-F0001"
                          : "Optional"
                      }
                      disabled={accountEditor.form.role === "admin" || accountEditor.form.role === "school"}
                    />
                  </Field>
                  <Field
                    label={
                      accountEditor.form.role === "admin"
                        ? "Linked School"
                        : "Linked School (required for school/faculty)"
                    }
                  >
                    <input
                      className={inputClass}
                      value={accountEditor.form.linkedSchool || ""}
                      onChange={(e) =>
                        setAccountEditor((prev) => ({ ...prev, form: { ...prev.form, linkedSchool: e.target.value } }))
                      }
                      list="school-options"
                      placeholder="Example: SOICT"
                      disabled={accountEditor.form.role === "admin"}
                    />
                  </Field>

                  {accountEditor.form.role === "faculty" ? (
                    <Field label="Linked Department (required)">
                      <input
                        className={inputClass}
                        value={accountEditor.form.linkedDepartment || ""}
                        onChange={(e) =>
                          setAccountEditor((prev) => ({
                            ...prev,
                            form: { ...prev.form, linkedDepartment: e.target.value },
                          }))
                        }
                        list="department-options"
                        placeholder="Example: Computer Science"
                      />
                    </Field>
                  ) : null}

                <datalist id="faculty-id-options">
                  {facultyProfiles
                    .filter((item) => item?.id)
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name || item.id}
                      </option>
                    ))}
                </datalist>

                <datalist id="school-options">
                  {schoolOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </datalist>

                <datalist id="department-options">
                  {roleAwareDepartmentOptions.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>

                </div>

                {/* Modal Footer */}
                <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4 text-left">
                  <button
                    type="button"
                    onClick={() => setAccountEditor({ index: null, form: null })}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isAccountSaving}
                    onClick={handleSaveAccount}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-600 transition disabled:opacity-50"
                  >
                    {isAccountSaving ? "Saving..." : "Save Account"}
                  </button>
                </div>
              </div>
            </div>
          )}
      </div>

      <div className={cardClass}>
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Account Audit Logs</h3>
            <p className="text-xs text-slate-500">Create, update and delete actions are tracked from backend.</p>
          </div>
          <button
            type="button"
            onClick={() => setAuditReloadToken((prev) => prev + 1)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Refresh Logs
          </button>
        </div>

        <FilterBar
          searchValue={auditFilters.query}
          onSearchChange={(value) => {
            setAuditFilters((prev) => ({ ...prev, query: value }));
            setAuditPagination((prev) => ({ ...prev, page: 1 }));
          }}
          searchPlaceholder="Search summary, actor email, or entity id..."
          onClear={() => {
            setAuditFilters({ query: "", action: "all" });
            setAuditPagination((prev) => ({ ...prev, page: 1 }));
          }}
        >
          <select
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
            value={auditFilters.action}
            onChange={(e) => {
              setAuditFilters((prev) => ({ ...prev, action: e.target.value }));
              setAuditPagination((prev) => ({ ...prev, page: 1 }));
            }}
          >
            <option value="all">All Actions</option>
            <option value="create-account">create-account</option>
            <option value="update-account">update-account</option>
            <option value="delete-account">delete-account</option>
          </select>
        </FilterBar>

        {isAuditLoading ? (
          <div className="mb-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
            Loading audit logs from backend API...
          </div>
        ) : null}

        {auditApiError ? (
          <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            API Error: {auditApiError}
          </div>
        ) : null}

        <div className="space-y-2">
          {auditLogs.map((log) => (
            <div key={log.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="rounded-md bg-sky-500 px-2 py-1 font-semibold text-white">
                  {log.action}
                </span>
                <span className="text-slate-500">{new Date(log.createdAt).toLocaleString()}</span>
              </div>
              <p className="mt-2 text-sm font-medium text-slate-800">{log.summary}</p>
              <p className="mt-1 text-xs text-slate-600">
                Actor: {log.actor?.name || "System"}
                {log.actor?.email ? ` (${log.actor.email})` : ""}
                {log.actor?.role ? ` • Role: ${log.actor.role}` : ""}
              </p>
            </div>
          ))}

          {!isAuditLoading && !auditLogs.length ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-600">
              No audit logs found for selected filters.
            </div>
          ) : null}
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
          <span>
            Showing {auditPagination.total ? (auditPagination.page - 1) * auditPagination.limit + 1 : 0}
            -
            {Math.min(auditPagination.page * auditPagination.limit, auditPagination.total)} of {auditPagination.total}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isAuditLoading || auditPagination.page <= 1}
              onClick={() => setAuditPagination((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
              className="rounded-md border border-slate-300 bg-white px-2 py-1 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Previous
            </button>
            <span>
              Page {auditPagination.page} / {auditPagination.totalPages}
            </span>
            <button
              type="button"
              disabled={isAuditLoading || auditPagination.page >= auditPagination.totalPages}
              onClick={() =>
                setAuditPagination((prev) => ({
                  ...prev,
                  page: Math.min(prev.totalPages, prev.page + 1),
                }))
              }
              className="rounded-md border border-slate-300 bg-white px-2 py-1 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderFacultyTab = () => {
    const facultySchoolMeta = resolveSchool(facultyEditor.form?.school)
      || getSchoolByName(facultyEditor.form?.school);
    const facultyDepartmentOptions = (facultySchoolMeta?.departments || []).map((dept) => ({
      label: dept.name,
      value: dept.name,
    }));

    return (
      <div className="space-y-4">
        <div className={cardClass}>
          {/* Header */}
          <div className="mb-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Faculty Profiles Management</h2>
              {/* <p className="text-xs text-slate-500">Manage institutional profiles, generate credentials, and upload in bulk.</p> */}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={downloadFacultyTemplate}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Download className="h-3.5 w-3.5" /> Download Template
              </button>
              <button
                type="button"
                onClick={() => bulkFacultyInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Upload className="h-3.5 w-3.5" /> Bulk Upload CSV
              </button>
              <input
                ref={bulkFacultyInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleBulkFacultyUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() =>
                  setFacultyEditor({
                    index: null,
                    form: {
                      id: "",
                      name: "",
                      designation: "",
                      department: "",
                      school: schoolData.schoolCode || schoolData.schoolName || "",
                      email: "",
                      phone: "",
                      createLoginAccount: true,
                      sendCredentialsEmail: true,
                      generatedPassword: generateStrongPassword(),
                      isActive: true,
                    },
                  })
                }
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-3 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-600"
              >
                <Plus className="h-3.5 w-3.5" /> Add Faculty
              </button>
            </div>
          </div>

          {/* Loader and Errors */}
          {isFacultyLoading && (
            <div className="mb-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800 flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading faculty profiles...
            </div>
          )}

          {facultyApiError && (
            <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {facultyApiError}
            </div>
          )}

          {/* Search/Filter Bar */}
          <div className="w-full">
            <FilterBar
              searchValue={facultyFilters.query}
              onSearchChange={(value) => {
                setFacultyFilters((prev) => ({ ...prev, query: value }));
                setFacultyPagination((prev) => ({ ...prev, page: 1 }));
              }}
              searchPlaceholder="Search by name, designation, email, ID..."
              onClear={() => {
                setFacultyFilters({ query: "", department: "all" });
                setFacultyPagination((prev) => ({ ...prev, page: 1 }));
              }}
            >
              <select
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
                value={facultyFilters.department}
                onChange={(e) => {
                  setFacultyFilters((prev) => ({ ...prev, department: e.target.value }));
                  setFacultyPagination((prev) => ({ ...prev, page: 1 }));
                }}
              >
                <option value="all">All Departments</option>
                {departmentOptions.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </FilterBar>

            {/* Profiles Widescreen Table */}
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Faculty Member</th>
                    <th className="px-4 py-3">Designation & Dept</th>
                    <th className="px-4 py-3">School</th>
                    <th className="px-4 py-3">Contact info</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {facultyProfiles.length > 0 ? (
                    facultyProfiles.map((faculty, idx) => (
                      <tr key={faculty.id || idx} className="hover:bg-slate-55/50 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {faculty.image_url ? (
                              <img
                                src={parseImageUrl(faculty.image_url)}
                                alt={faculty.name}
                                className="h-10 w-10 rounded-xl object-cover ring-2 ring-slate-100 flex-shrink-0"
                                onError={(e) => {
                                  e.target.onerror = null;
                                  e.target.src = "";
                                }}
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center ring-2 ring-slate-100 text-slate-400 flex-shrink-0">
                                <User className="h-5 w-5" />
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate">{faculty.name}</p>
                              <p className="text-[10px] text-slate-400 font-mono select-all mt-0.5">{faculty.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-slate-800 font-semibold">{faculty.designation || "No Designation"}</p>
                          <p className="text-xs text-slate-400 mt-0.5">{faculty.department || "No Department"}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700 border border-indigo-100">
                            {faculty.school || "N/A"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <p className="text-xs text-slate-600 truncate">{faculty.email || "No Email"}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">{faculty.phone || "No Phone"}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            faculty.isActive 
                              ? "bg-emerald-105 bg-emerald-100 text-emerald-700" 
                              : "bg-rose-105 bg-rose-100 text-rose-700"
                          }`}>
                            {faculty.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setFacultyEditor({ index: faculty.id, form: { ...faculty } })}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
                            >
                              <Pencil className="h-3 w-3" /> Edit
                            </button>
                            <button
                              type="button"
                              disabled={facultyDeletingKey === String(faculty.id)}
                              onClick={() => handleDeleteFaculty(faculty, idx)}
                              className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition shadow-sm"
                            >
                              <Trash2 className="h-3 w-3" />
                              {facultyDeletingKey === String(faculty.id) ? "Deleting" : "Delete"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="px-4 py-8 text-center text-slate-500 font-normal">
                        No faculty profiles found. Click "Add Faculty" to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="mt-4 flex flex-col items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 sm:flex-row">
              <div className="flex items-center gap-2">
                <span>Show</span>
                <select
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 outline-none"
                  value={facultyPagination.limit}
                  onChange={(e) => {
                    const newLimit = Number(e.target.value);
                    setFacultyPagination((prev) => ({ ...prev, limit: newLimit, page: 1 }));
                  }}
                >
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                <span>entries</span>
                <span className="text-slate-400">|</span>
                <span>
                  Showing {facultyPagination.total ? (facultyPagination.page - 1) * facultyPagination.limit + 1 : 0}
                  -
                  {Math.min(facultyPagination.page * facultyPagination.limit, facultyPagination.total)} of{" "}
                  {facultyPagination.total}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isFacultyLoading || facultyPagination.page <= 1}
                  onClick={() => setFacultyPagination((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition"
                >
                  Previous
                </button>
                <span className="font-semibold text-slate-800">
                  Page {facultyPagination.page} / {facultyPagination.totalPages}
                </span>
                <button
                  type="button"
                  disabled={isFacultyLoading || facultyPagination.page >= facultyPagination.totalPages}
                  onClick={() => setFacultyPagination((prev) => ({ ...prev, page: Math.min(prev.totalPages, prev.page + 1) }))}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Overlay for Add/Edit Faculty Profile */}
        {facultyEditor.form && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl flex flex-col max-h-[90vh] my-8 animate-in fade-in zoom-in-95 duration-150">
              {/* Modal Header */}
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {facultyEditor.index === null ? "➕ Add Faculty Profile" : "Edit Faculty Profile"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {facultyEditor.index === null
                      ? "Create a new institutional profile and optionally generate login credentials."
                      : `Update profile information for ${facultyEditor.form.name}.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setFacultyEditor({ index: null, form: null })}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-3">
                <Field label="Full Name">
                  <input
                    className={inputClass}
                    value={facultyEditor.form.name || ""}
                    placeholder="Enter full name"
                    onChange={(e) => setFacultyEditor((prev) => ({ ...prev, form: { ...prev.form, name: e.target.value } }))}
                  />
                </Field>
                <Field label="Designation">
                  <input
                    className={inputClass}
                    value={facultyEditor.form.designation || ""}
                    placeholder="e.g. Associate Professor"
                    onChange={(e) => setFacultyEditor((prev) => ({ ...prev, form: { ...prev.form, designation: e.target.value } }))}
                  />
                </Field>
                <Field label="School">
                  <select
                    className={inputClass}
                    value={getSchoolByName(facultyEditor.form.school)?.code || facultyEditor.form.school || ""}
                    onChange={(e) =>
                      setFacultyEditor((prev) => ({
                        ...prev,
                        form: {
                          ...prev.form,
                          school: e.target.value,
                          department: "",
                        },
                      }))
                    }
                  >
                    <option value="">Select school</option>
                    {schoolOptions.map((school) => (
                      <option key={school.value} value={school.value}>
                        {school.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Department">
                  <select
                    className={inputClass}
                    value={facultyEditor.form.department || ""}
                    onChange={(e) =>
                      setFacultyEditor((prev) => ({
                        ...prev,
                        form: { ...prev.form, department: e.target.value },
                      }))
                    }
                    disabled={!facultyDepartmentOptions.length}
                  >
                    <option value="">
                      {facultyDepartmentOptions.length ? "Select department" : "Select school first"}
                    </option>
                    {facultyDepartmentOptions.map((dept) => (
                      <option key={dept.value} value={dept.value}>
                        {dept.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Email Address">
                  <input
                    className={inputClass}
                    type="email"
                    value={facultyEditor.form.email || ""}
                    placeholder="e.g. email@gbu.ac.in"
                    onChange={(e) => setFacultyEditor((prev) => ({ ...prev, form: { ...prev.form, email: e.target.value } }))}
                  />
                </Field>
                <Field label="Phone Number">
                  <input
                    className={inputClass}
                    value={facultyEditor.form.phone || ""}
                    placeholder="Enter phone number"
                    onChange={(e) => setFacultyEditor((prev) => ({ ...prev, form: { ...prev.form, phone: e.target.value } }))}
                  />
                </Field>

                <Field label="Status">
                  <select
                    className={inputClass}
                    value={String(facultyEditor.form.isActive ?? true)}
                    onChange={(e) =>
                      setFacultyEditor((prev) => ({
                        ...prev,
                        form: { ...prev.form, isActive: e.target.value === "true" },
                      }))
                    }
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </Field>

                {facultyEditor.index === null && (
                  <>
                    <div className="my-4 border-t border-dashed border-slate-200 pt-4">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Portal Login Account</h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">Configure automatic account creation on submission.</p>
                    </div>

                    <Field label="Create Login Account">
                      <select
                        className={inputClass}
                        value={String(facultyEditor.form.createLoginAccount ?? true)}
                        onChange={(e) =>
                          setFacultyEditor((prev) => ({
                            ...prev,
                            form: { ...prev.form, createLoginAccount: e.target.value === "true" },
                          }))
                        }
                      >
                        <option value="true">Yes</option>
                        <option value="false">No</option>
                      </select>
                    </Field>
                  </>
                )}
              </div>

              {/* Modal Footer Actions */}
              <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4 text-right">
                <button
                  type="button"
                  onClick={() => setFacultyEditor({ index: null, form: null })}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isFacultySaving}
                  onClick={handleSaveFacultyProfile}
                  className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition"
                >
                  {isFacultySaving ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderFacultyRequestsTab = () => {
    return (
      <div className="space-y-4">
        <div className={cardClass}>
          {/* Header */}
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Faculty Registration Requests</h2>
              <p className="text-xs text-slate-500">Manage incoming faculty registration requests</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={facultyRequestsFilter}
                onChange={(e) => {
                  setFacultyRequestsFilter(e.target.value);
                  setFacultyRequestsMeta(p => ({ ...p, page: 1 }));
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
              <input
                type="text"
                placeholder="Search requests..."
                value={facultyRequestsQuery}
                onChange={(e) => {
                  setFacultyRequestsQuery(e.target.value);
                  setFacultyRequestsMeta(p => ({ ...p, page: 1 }));
                }}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
              />
            </div>
          </div>

          {/* List */}
          <div className="overflow-x-auto rounded-lg border border-slate-200">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Name / Email</th>
                  <th className="px-4 py-3 font-semibold">School / Dept</th>
                  <th className="px-4 py-3 font-semibold">Designation</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Date</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {facultyRequestsLoading ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-8 text-center text-slate-400">Loading requests...</td>
                  </tr>
                ) : facultyRequests.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-4 py-8 text-center text-slate-400">No registration requests found.</td>
                  </tr>
                ) : (
                  facultyRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900">{req.name}</div>
                        <div className="text-xs text-slate-500">{req.email}</div>
                        <div className="text-xs text-slate-400">{req.mobile}</div>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <div className="font-medium text-slate-700">{req.school_code}</div>
                        <div className="text-slate-500">{req.department}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-700">{req.designation}</td>
                      <td className="px-4 py-3 text-xs">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full font-medium border ${
                          req.status === 'approved' ? 'bg-green-50 text-green-700 border-green-200' :
                          req.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                          'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {req.status}
                        </span>
                        {req.status === 'rejected' && req.rejection_reason && (
                          <div className="mt-1 text-[10px] text-red-500" title={req.rejection_reason}>
                            {req.rejection_reason.length > 20 ? req.rejection_reason.substring(0, 20) + '...' : req.rejection_reason}
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                        {new Date(req.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {req.status === 'pending' && (
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => handleApproveRequest(req.id)}
                              className="rounded bg-green-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-700 transition"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => {
                                const reason = prompt("Enter rejection reason (optional):");
                                if (reason !== null) handleRejectRequest(req.id, reason);
                              }}
                              className="rounded bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 transition"
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm text-slate-500">
            <span>
              Page {facultyRequestsMeta.page} of {facultyRequestsMeta.totalPages} ({facultyRequestsMeta.total || 0} total)
            </span>
            <div className="flex items-center gap-1">
              <button
                disabled={facultyRequestsMeta.page <= 1}
                onClick={() => loadFacultyRequests(facultyRequestsMeta.page - 1)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 transition"
              >
                Prev
              </button>
              <button
                disabled={facultyRequestsMeta.page >= facultyRequestsMeta.totalPages}
                onClick={() => loadFacultyRequests(facultyRequestsMeta.page + 1)}
                className="rounded-md border border-slate-300 bg-white px-3 py-1 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 transition"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderTendersTab = () => {
    const totalTenders = filteredTenders.length;
    const tenderPage = tenderPagination.page;
    const tenderLimit = tenderPagination.limit;
    const tenderTotalPages = Math.max(1, Math.ceil(totalTenders / tenderLimit));
    const tenderStartIndex = (tenderPage - 1) * tenderLimit;
    const paginatedTenders = filteredTenders.slice(tenderStartIndex, tenderStartIndex + tenderLimit);

    return (
      <div className="space-y-4">
            {/* Tender Snapshot */}
        <div className={cardClass}>
          <h3 className="mb-3 text-base font-semibold text-slate-900">Tender Snapshot</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs uppercase tracking-wide text-slate-500 font-bold">Active Tenders</p>
              <p className="mt-1 text-2xl font-bold text-slate-955">{tenderSplit.current.length}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs uppercase tracking-wide text-slate-500 font-bold">Archived Tenders</p>
              <p className="mt-1 text-2xl font-bold text-slate-955">{tenderSplit.archived.length}</p>
            </div>
          </div>
        </div>
        <div className={cardClass}>
          {/* Header */}
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Tender Management</h2>
              <p className="text-xs text-slate-500 mt-0.5">Manage active and archived university procurement tenders.</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setTenderEditor({
                  index: null,
                  form: {
                    id: "",
                    title: "",
                    description: "",
                    closingDate: "",
                    documentUrl: "",
                    localId: `tender-${Date.now()}`,
                  },
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-600 transition"
            >
              <Plus className="h-3.5 w-3.5" /> Add Tender
            </button>
          </div>

          {/* Loader and Errors */}
          {isTenderLoading && (
            <div className="mb-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800 flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading tenders...
            </div>
          )}

          {tenderApiError && (
            <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              {tenderApiError}
            </div>
          )}

          {/* Search/Filter Bar */}
          <div className="w-full">
            <FilterBar
              searchValue={tenderFilters.query}
              onSearchChange={(value) => {
                setTenderFilters((prev) => ({ ...prev, query: value }));
                setTenderPagination((prev) => ({ ...prev, page: 1 }));
              }}
              searchPlaceholder="Search by title, description, document url..."
              onClear={() => {
                setTenderFilters({ query: "", status: "all" });
                setTenderPagination((prev) => ({ ...prev, page: 1 }));
              }}
            >
              <select
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 outline-none"
                value={tenderFilters.status}
                onChange={(e) => {
                  setTenderFilters((prev) => ({ ...prev, status: e.target.value }));
                  setTenderPagination((prev) => ({ ...prev, page: 1 }));
                }}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </FilterBar>

            {/* Tenders Table */}
            <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Tender Title & Description</th>
                    <th className="px-4 py-3">Closing Date</th>
                    <th className="px-4 py-3">Auto-Hide Date</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {paginatedTenders.length > 0 ? (
                    paginatedTenders.map(({ tender, index: actualIndex }) => {
                      const autoHideDate = getTenderAutoHideDate(tender.closingDate);
                      const isActive = isTenderActive(tender);
                      return (
                        <tr key={tender.localId || tender.id || actualIndex} className="hover:bg-slate-55/50 transition-colors">
                          <td className="px-4 py-3">
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate max-w-xs sm:max-w-md md:max-w-lg">{tender.title || "Untitled Tender"}</p>
                              {tender.description && <p className="text-xs text-slate-400 mt-0.5 truncate max-w-xs">{tender.description}</p>}
                              {tender.id && <p className="text-[10px] text-slate-400 font-mono mt-0.5 select-all">{tender.id}</p>}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600 font-semibold">
                            {tender.closingDate || "N/A"}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-400 font-semibold">
                            {autoHideDate ? autoHideDate.toISOString().slice(0, 10) : "N/A"}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              isActive 
                                ? "bg-emerald-100 text-emerald-700 border border-emerald-250" 
                                : "bg-rose-100 text-rose-700 border border-rose-250"
                            }`}>
                              {isActive ? "Active" : "Archived"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                disabled={isTenderSaving || tenderDeletingKey === String(tender.localId || tender.id || actualIndex)}
                                onClick={() =>
                                  setTenderEditor({
                                    index: actualIndex,
                                    form: {
                                      id: tender.id || "",
                                      title: tender.title || "",
                                      description: tender.description || "",
                                      closingDate: tender.closingDate || "",
                                      documentUrl: tender.documentUrl || "",
                                      localId: tender.localId || `tender-${Date.now()}`,
                                    },
                                  })
                                }
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
                              >
                                <Pencil className="h-3 w-3" /> Edit
                              </button>
                              <button
                                type="button"
                                disabled={isTenderSaving || tenderDeletingKey === String(tender.localId || tender.id || actualIndex)}
                                onClick={() => handleDeleteTender(tender, actualIndex)}
                                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition shadow-sm"
                              >
                                <Trash2 className="h-3 w-3" />
                                {tenderDeletingKey === String(tender.localId || tender.id || actualIndex) ? "Deleting" : "Delete"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-4 py-8 text-center text-slate-500 font-normal">
                        No tenders found. Click "Add Tender" to create one.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="mt-4 flex flex-col items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 sm:flex-row">
              <div className="flex items-center gap-2">
                <span>Show</span>
                <select
                  className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 outline-none"
                  value={tenderLimit}
                  onChange={(e) => {
                    const newLimit = Number(e.target.value);
                    setTenderPagination((prev) => ({ ...prev, limit: newLimit, page: 1 }));
                  }}
                >
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
                <span>entries</span>
                <span className="text-slate-400">|</span>
                <span>
                  Showing {totalTenders ? tenderStartIndex + 1 : 0}
                  -
                  {Math.min(tenderStartIndex + tenderLimit, totalTenders)} of{" "}
                  {totalTenders}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={tenderPage <= 1}
                  onClick={() => setTenderPagination((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition"
                >
                  Previous
                </button>
                <span className="font-semibold text-slate-800">
                  Page {tenderPage} / {tenderTotalPages}
                </span>
                <button
                  type="button"
                  disabled={tenderPage >= tenderTotalPages}
                  onClick={() => setTenderPagination((prev) => ({ ...prev, page: Math.min(tenderTotalPages, prev.page + 1) }))}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 transition"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>

    

        {/* Modal Overlay for Add/Edit Tender */}
        {tenderEditor.form && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl flex flex-col max-h-[90vh] my-8 animate-in fade-in zoom-in-95 duration-150">
              {/* Modal Header */}
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {tenderEditor.index === null ? "➕ Add New Tender" : "Edit Tender"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tenderEditor.index === null
                      ? "Publish a new procurement tender notice on the smart campus portal."
                      : `Update procurement details for tender: ${tenderEditor.form.title}.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setTenderEditor({ index: null, form: null })}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto pr-1 space-y-3">
                <Field label="Tender ID (Backend Generated)">
                  <input className={`${inputClass} bg-slate-100 cursor-not-allowed`} value={tenderEditor.form.id || "Auto-generated by backend"} disabled />
                </Field>
                <Field label="Title">
                  <input
                    className={inputClass}
                    value={tenderEditor.form.title || ""}
                    placeholder="Enter tender title"
                    onChange={(e) =>
                      setTenderEditor((prev) => ({ ...prev, form: { ...prev.form, title: e.target.value } }))
                    }
                  />
                </Field>
                <Field label="Description">
                  <textarea
                    className={`${inputClass} min-h-24`}
                    value={tenderEditor.form.description || ""}
                    placeholder="Provide a detailed description of the tender"
                    onChange={(e) =>
                      setTenderEditor((prev) => ({ ...prev, form: { ...prev.form, description: e.target.value } }))
                    }
                  />
                </Field>
                <Field label="Closing Date">
                  <input
                    className={inputClass}
                    type="date"
                    value={tenderEditor.form.closingDate || ""}
                    onChange={(e) =>
                      setTenderEditor((prev) => ({ ...prev, form: { ...prev.form, closingDate: e.target.value } }))
                    }
                  />
                </Field>
                <Field label="Tender Document">
                  <FileUploadField
                    label=""
                    value={tenderEditor.form.documentUrl || ""}
                    onChange={(url) =>
                      setTenderEditor((prev) => ({ ...prev, form: { ...prev.form, documentUrl: url } }))
                    }
                    accept=".pdf,.doc,.docx"
                    folder="tenders"
                  />
                </Field>
              </div>

              {/* Modal Footer Actions */}
              <div className="mt-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4 text-right">
                <button
                  type="button"
                  onClick={() => setTenderEditor({ index: null, form: null })}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isTenderSaving}
                  onClick={handleSaveTender}
                  className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition disabled:opacity-50"
                >
                  {isTenderSaving ? "Saving..." : "Save Tender"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };


  const renderBookingsTab = () => {
    const handleApprove = async (id) => {
      try {
        await approveBookingRequest(id);
        setMessage("Booking request approved successfully.");
        setBookingReloadToken((t) => t + 1);
      } catch (err) {
        setMessage("Failed to approve booking request.");
      }
    };

    const handleReject = async (id) => {
      const reason = prompt("Rejection reason (optional):");
      try {
        await rejectBookingRequest(id, reason || "");
        setMessage("Booking request rejected.");
        setBookingReloadToken((t) => t + 1);
      } catch (err) {
        setMessage("Failed to reject booking request.");
      }
    };

    const handleUpdateInCharge = async (facilityId, email, name, phone) => {
      try {
        await updateFacilityInCharge(facilityId, { email, name, phone });
        setMessage("In-charge updated successfully.");
        setBookingReloadToken((t) => t + 1);
      } catch (err) {
        setMessage("Failed to update in-charge.");
      }
    };

    const statusBadge = (status) => {
      const map = {
        pending: "bg-amber-50 text-amber-700 border-amber-200",
        approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
        rejected: "bg-rose-50 text-rose-700 border-rose-200",
      };
      return (
        <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${map[status] || "bg-slate-50 text-slate-600 border-slate-200"}`}>
          {status}
        </span>
      );
    };

    return (
      <div className="space-y-4">
        <div className={cardClass}>
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Booking Management</h2>
              {/* <p className="text-xs text-slate-500 mt-0.5">Review and manage facility booking requests.</p> */}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setBookingSubSection("requests")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${bookingSubSection === "requests" ? "bg-sky-500 text-white shadow-sm" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                Requests
              </button>
              <button
                type="button"
                onClick={() => setBookingSubSection("in-charges")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${bookingSubSection === "in-charges" ? "bg-sky-500 text-white shadow-sm" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
              >
                In-Charges
              </button>
            </div>
          </div>

          {bookingSubSection === "requests" && (
            <>
              {/* Filters */}
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <select
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
                  value={bookingFilters.status}
                  onChange={(e) => { setBookingFilters((p) => ({ ...p, status: e.target.value })); setBookingPage(1); }}
                >
                  <option value="all">All Statuses</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>

                <select
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
                  value={bookingFilters.facilityId}
                  onChange={(e) => { setBookingFilters((p) => ({ ...p, facilityId: e.target.value })); setBookingPage(1); }}
                >
                  <option value="all">All Facilities</option>
                  {facilities.map((f) => (
                    <option key={f.id} value={f.id}>{f.name}</option>
                  ))}
                </select>

                <input
                  type="text"
                  placeholder="Search by name, email, token..."
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 w-56"
                  value={bookingFilters.search}
                  onChange={(e) => { setBookingFilters((p) => ({ ...p, search: e.target.value })); setBookingPage(1); }}
                />
              </div>

              {isBookingsLoading ? (
                <div className="py-8 text-center text-sm text-slate-500 flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> Loading booking requests...
                </div>
              ) : bookingRequests.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-xs text-slate-400">
                  No booking requests found for the selected filters.
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                      <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="px-4 py-3">Token & Info</th>
                          <th className="px-4 py-3">User Details</th>
                          <th className="px-4 py-3">Dates & Time</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                        {bookingRequests.map((req) => (
                          <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="px-4 py-3">
                              <div className="font-bold text-slate-900 font-mono text-xs mb-1">{req.token}</div>
                              <div className="text-[11px] text-slate-500 max-w-[150px] truncate" title={req.facility_name}>{req.facility_name}</div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="font-bold text-slate-900 text-xs">{req.user_name}</div>
                              <div className="text-[11px] text-slate-500">{req.user_email}</div>
                              <div className="text-[11px] text-slate-500">{req.user_phone_primary}</div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-xs">{new Date(req.start_time).toLocaleDateString()}</div>
                              <div className="text-[10px] text-slate-500">
                                {new Date(req.start_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} -
                                {new Date(req.end_time).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                              </div>
                            </td>
                            <td className="px-4 py-3">{statusBadge(req.status)}</td>
                            <td className="px-4 py-3 text-right">
                              {req.status === "pending" && (
                                <div className="flex justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() => handleApprove(req.id)}
                                    className="rounded-lg bg-emerald-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-emerald-700 transition"
                                  >
                                    Approve
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleReject(req.id)}
                                    className="rounded-lg bg-rose-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-rose-700 transition"
                                  >
                                    Reject
                                  </button>
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination */}
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
                    <span>Page {bookingPagination.currentPage} of {bookingPagination.totalPages} ({bookingPagination.totalItems} total)</span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={bookingPage <= 1}
                        onClick={() => setBookingPage((p) => Math.max(1, p - 1))}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold hover:bg-slate-50 disabled:opacity-50 transition"
                      >
                        Previous
                      </button>
                      <button
                        type="button"
                        disabled={bookingPage >= bookingPagination.totalPages}
                        onClick={() => setBookingPage((p) => p + 1)}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold hover:bg-slate-50 disabled:opacity-50 transition"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                </>
              )}
            </>
          )}

          {bookingSubSection === "in-charges" && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500">Assign an in-charge for each facility. They will receive email notifications when new bookings are submitted.</p>
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                  <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Facility</th>
                      <th className="px-4 py-3">In-Charge Name</th>
                      <th className="px-4 py-3">In-Charge Email</th>
                      <th className="px-4 py-3">Phone</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {facilities.map((facility) => {
                      const ic = inCharges.find((c) => c.facility_id === facility.id) || {};
                      return (
                        <tr key={facility.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-4 py-3 text-xs font-bold text-slate-900">{facility.name}</td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              defaultValue={ic.name || ""}
                              id={`ic-name-${facility.id}`}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 w-44"
                              placeholder="Name"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="email"
                              defaultValue={ic.email || ""}
                              id={`ic-email-${facility.id}`}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 w-52"
                              placeholder="email@gbu.ac.in"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              defaultValue={ic.phone || ""}
                              id={`ic-phone-${facility.id}`}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700 w-32"
                              placeholder="Phone"
                            />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={() => {
                                const name = document.getElementById(`ic-name-${facility.id}`)?.value || "";
                                const email = document.getElementById(`ic-email-${facility.id}`)?.value || "";
                                const phone = document.getElementById(`ic-phone-${facility.id}`)?.value || "";
                                handleUpdateInCharge(facility.id, email, name, phone);
                              }}
                              className="rounded-xl bg-sky-500 px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-sky-600 transition"
                            >
                              Save
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderItcellTab = () => {
    const filtered = itcellMembers.all.filter((member) => {
      const query = itcellFilters.query.toLowerCase();
      const matchesSearch = 
        member.name.toLowerCase().includes(query) ||
        member.role.toLowerCase().includes(query) ||
        member.designation.toLowerCase().includes(query) ||
        member.department.toLowerCase().includes(query);
      
      const matchesType = itcellFilters.teamType === "all" || member.teamType === itcellFilters.teamType;
      
      return matchesSearch && matchesType;
    });

    const filteredFaculty = filtered.filter((m) => m.teamType === "faculty");
    const filteredStudent = filtered.filter((m) => m.teamType === "student");

    const renderMemberCard = (member) => {
      const actualIndex = itcellMembers.all.findIndex((m) => m.id === member.id);
      
      // Filter same-team members to enable conditional arrows
      const teamMembers = itcellMembers.all.filter(m => m.teamType === member.teamType);
      const subIndex = teamMembers.findIndex(m => m.id === member.id);
      const isFirst = subIndex === 0;
      const isLast = subIndex === teamMembers.length - 1;

      return (
        <div
          key={member.id || member.localId}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between"
        >
          <div className="flex items-start gap-3 min-w-0">
            {member.image ? (
              <img
                src={parseImageUrl(member.image)}
                alt={member.name}
                className="h-14 w-14 rounded-2xl object-cover ring-2 ring-slate-100 flex-shrink-0"
              />
            ) : (
              <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center ring-2 ring-slate-100 text-slate-400 flex-shrink-0">
                <User className="h-7 w-7" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <p className="font-bold text-slate-900 truncate text-sm">{member.name}</p>
                <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${
                  member.teamType === "faculty" 
                    ? "bg-indigo-100 text-indigo-700" 
                    : "bg-emerald-100 text-emerald-700"
                }`}>
                  {member.teamType}
                </span>
                {!member.isActive ? (
                  <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[9px] font-semibold text-rose-700">
                    Inactive
                  </span>
                ) : null}
              </div>
              <p className="text-xs font-semibold text-blue-700 mt-0.5">{member.role}</p>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">{member.designation} • {member.department}</p>
              <p className="text-[10px] font-medium text-slate-400 mt-1.5 bg-slate-50 border border-slate-100 rounded px-1.5 py-0.5 inline-block">Position Index: {member.sortOrder}</p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 gap-2">
            {/* Reordering Controls */}
            <div className="flex gap-1">
              <button
                type="button"
                disabled={isFirst || isItcellSaving}
                onClick={() => handleItcellReorder(actualIndex, "up")}
                className="p-1.5 rounded bg-slate-50 hover:bg-slate-100 text-slate-600 disabled:opacity-30 disabled:hover:bg-slate-50 transition border border-slate-200"
                title="Move Up"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={isLast || isItcellSaving}
                onClick={() => handleItcellReorder(actualIndex, "down")}
                className="p-1.5 rounded bg-slate-50 hover:bg-slate-100 text-slate-600 disabled:opacity-30 disabled:hover:bg-slate-50 transition border border-slate-200"
                title="Move Down"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
            </div>
            
            {/* Actions */}
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setItcellEditor({
                    index: actualIndex,
                    form: {
                      id: member.id,
                      name: member.name,
                      role: member.role,
                      department: member.department,
                      designation: member.designation,
                      image: member.image,
                      email: member.email,
                      linkedin: member.linkedin,
                      portfolio: member.portfolio,
                      bio: member.bio,
                      skills: Array.isArray(member.skills) ? member.skills.join(", ") : member.skills,
                      teamType: member.teamType,
                      sortOrder: member.sortOrder,
                      isActive: member.isActive,
                    },
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
              >
                <Pencil className="h-3 w-3" /> Edit
              </button>
              <button
                type="button"
                disabled={isItcellSaving || itcellDeletingKey === String(member.id)}
                onClick={() => handleDeleteItcellMember(actualIndex)}
                className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition shadow-sm"
              >
                <Trash2 className="h-3 w-3" />
                {itcellDeletingKey === String(member.id) ? "..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      );
    };

    return (
      <div className="space-y-4">
        <div className={cardClass}>
          <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">IT Cell Team</h2>
              {/* <p className="text-xs text-slate-500 mt-1">Manage faculty advisors, student developers, and their display order on the main IT Cell page.</p> */}
            </div>
            <button
              type="button"
              onClick={() =>
                setItcellEditor({
                  index: null,
                  form: {
                    name: "",
                    role: "",
                    department: "",
                    designation: "",
                    image: "",
                    email: "",
                    linkedin: "",
                    portfolio: "",
                    bio: "",
                    skills: "",
                    teamType: "student",
                    sortOrder: "",
                    isActive: true,
                  },
                })
              }
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-sky-600 transition self-start sm:self-auto"
            >
              <Plus className="h-4 w-4" /> Add Team Member
            </button>
          </div>

          {isItcellLoading ? (
            <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800 flex items-center gap-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading team members...
            </div>
          ) : null}

          {itcellApiError ? (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
              API Error: {itcellApiError}
            </div>
          ) : null}

          <div className="space-y-4">
            <FilterBar
              searchValue={itcellFilters.query}
              onSearchChange={(value) => setItcellFilters((prev) => ({ ...prev, query: value }))}
              searchPlaceholder="Search by name, role, department..."
              onClear={() => setItcellFilters({ query: "", teamType: "all" })}
            >
              <select
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700"
                value={itcellFilters.teamType}
                onChange={(e) => setItcellFilters((prev) => ({ ...prev, teamType: e.target.value }))}
              >
                <option value="all">All Teams</option>
                <option value="faculty">Faculty Team</option>
                <option value="student">Student Team</option>
              </select>
            </FilterBar>

            <div className="space-y-6 max-h-[650px] overflow-y-auto pr-1 py-1">
              {/* Faculty Team Section */}
              {(itcellFilters.teamType === "all" || itcellFilters.teamType === "faculty") && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                    <h3 className="text-xs font-bold text-indigo-700 uppercase tracking-wider">Faculty Advisors / Mentors</h3>
                    <span className="rounded-full bg-indigo-50 border border-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                      {filteredFaculty.length}
                    </span>
                  </div>
                  {filteredFaculty.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-xs text-slate-400">
                      No faculty members found matching search filters.
                    </div>
                  ) : (
                    <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                      {filteredFaculty.map(renderMemberCard)}
                    </div>
                  )}
                </div>
              )}

              {/* Student Team Section */}
              {(itcellFilters.teamType === "all" || itcellFilters.teamType === "student") && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
                    <h3 className="text-xs font-bold text-emerald-700 uppercase tracking-wider">Student Developers / Builders</h3>
                    <span className="rounded-full bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                      {filteredStudent.length}
                    </span>
                  </div>
                  {filteredStudent.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center text-xs text-slate-400">
                      No student members found matching search filters.
                    </div>
                  ) : (
                    <div className="grid gap-4 grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
                      {filteredStudent.map(renderMemberCard)}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Overlay for Add/Edit Member */}
        {itcellEditor.form && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
            <div className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl flex flex-col max-h-[90vh] my-8 animate-in fade-in zoom-in-95 duration-150">
              {/* Modal Header */}
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {itcellEditor.index === null ? "➕ Add IT Cell Member" : "Edit IT Cell Member"}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {itcellEditor.index === null 
                      ? "Create a new IT Cell member profile." 
                      : `Modify details for ${itcellEditor.form.name}.`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setItcellEditor({ index: null, form: null })}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Scrollable Form Body */}
              <div className="flex-1 overflow-y-auto space-y-4 pr-1 text-left">
                {itcellApiError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                    {itcellApiError}
                  </div>
                )}

                <Field label="Name">
                  <input
                    className={inputClass}
                    value={itcellEditor.form.name || ""}
                    onChange={(e) =>
                      setItcellEditor((prev) => ({ ...prev, form: { ...prev.form, name: e.target.value } }))
                    }
                    placeholder="e.g. Ashwani Kushwaha"
                  />
                </Field>

                <div className="grid gap-3 grid-cols-2">
                  <Field label="Team Type">
                    <select
                      className={inputClass}
                      value={itcellEditor.form.teamType || "student"}
                      onChange={(e) =>
                        setItcellEditor((prev) => ({ ...prev, form: { ...prev.form, teamType: e.target.value } }))
                      }
                    >
                      <option value="student">Student Team</option>
                      <option value="faculty">Faculty Team</option>
                    </select>
                  </Field>

                  <Field label="Sort Order / Position (Blank = Bottom)">
                    <input
                      className={inputClass}
                      type="number"
                      value={itcellEditor.form.sortOrder ?? ""}
                      onChange={(e) =>
                        setItcellEditor((prev) => ({ ...prev, form: { ...prev.form, sortOrder: e.target.value } }))
                      }
                      placeholder="e.g. 0 for top, 1 for second"
                    />
                  </Field>
                </div>

                <Field label="Role">
                  <input
                    className={inputClass}
                    value={itcellEditor.form.role || ""}
                    onChange={(e) =>
                      setItcellEditor((prev) => ({ ...prev, form: { ...prev.form, role: e.target.value } }))
                    }
                    placeholder="e.g. Lead Full-Stack Developer or Chief Patron"
                  />
                </Field>

                <div className="grid gap-3 grid-cols-2">
                  <Field label="Designation">
                    <input
                      className={inputClass}
                      value={itcellEditor.form.designation || ""}
                      onChange={(e) =>
                        setItcellEditor((prev) => ({ ...prev, form: { ...prev.form, designation: e.target.value } }))
                      }
                      placeholder="e.g. Student Lead or Vice Chancellor"
                    />
                  </Field>

                  <Field label="Department">
                    <input
                      className={inputClass}
                      value={itcellEditor.form.department || ""}
                      onChange={(e) =>
                        setItcellEditor((prev) => ({ ...prev, form: { ...prev.form, department: e.target.value } }))
                      }
                      placeholder="e.g. B.Tech CSE or School of ICT"
                    />
                  </Field>
                </div>

                <Field label="Image URL">
                  <input
                    className={inputClass}
                    value={itcellEditor.form.image || ""}
                    onChange={(e) =>
                      setItcellEditor((prev) => ({ ...prev, form: { ...prev.form, image: e.target.value } }))
                    }
                    placeholder="https://..."
                  />
                </Field>

                <Field label="Email Address">
                  <input
                    className={inputClass}
                    type="email"
                    value={itcellEditor.form.email || ""}
                    onChange={(e) =>
                      setItcellEditor((prev) => ({ ...prev, form: { ...prev.form, email: e.target.value } }))
                    }
                    placeholder="e.g. example@gbu.ac.in"
                  />
                </Field>

                <div className="grid gap-3 grid-cols-2">
                  <Field label="LinkedIn Profile URL">
                    <input
                      className={inputClass}
                      value={itcellEditor.form.linkedin || ""}
                      onChange={(e) =>
                        setItcellEditor((prev) => ({ ...prev, form: { ...prev.form, linkedin: e.target.value } }))
                      }
                      placeholder="https://linkedin.com/in/..."
                    />
                  </Field>

                  <Field label="Portfolio / Website URL">
                    <input
                      className={inputClass}
                      value={itcellEditor.form.portfolio || ""}
                      onChange={(e) =>
                        setItcellEditor((prev) => ({ ...prev, form: { ...prev.form, portfolio: e.target.value } }))
                      }
                      placeholder="https://github.com/..."
                    />
                  </Field>
                </div>

                {itcellEditor.form.teamType === "student" && (
                  <>
                    <Field label="Short Bio">
                      <textarea
                        className={`${inputClass} min-h-[80px]`}
                        value={itcellEditor.form.bio || ""}
                        onChange={(e) =>
                          setItcellEditor((prev) => ({ ...prev, form: { ...prev.form, bio: e.target.value } }))
                        }
                        placeholder="Briefly describe key contributions..."
                      />
                    </Field>

                    <Field label="Skills (Comma-separated)">
                      <input
                        className={inputClass}
                        value={itcellEditor.form.skills || ""}
                        onChange={(e) =>
                          setItcellEditor((prev) => ({ ...prev, form: { ...prev.form, skills: e.target.value } }))
                        }
                        placeholder="React, Node.js, PostgreSQL"
                      />
                    </Field>
                  </>
                )}

                <div className="flex items-center gap-2 py-1">
                  <input
                    type="checkbox"
                    id="itcellIsActive"
                    checked={itcellEditor.form.isActive}
                    onChange={(e) =>
                      setItcellEditor((prev) => ({ ...prev, form: { ...prev.form, isActive: e.target.checked } }))
                    }
                    className="rounded border-slate-300 text-slate-900 focus:ring-slate-700 h-4 w-4"
                  />
                  <label htmlFor="itcellIsActive" className="text-xs font-semibold text-slate-700 cursor-pointer">
                    Is Active Member
                  </label>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setItcellEditor({ index: null, form: null })}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isItcellSaving}
                  onClick={handleSaveItcellMember}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-sky-600 transition disabled:opacity-50"
                >
                  {isItcellSaving ? "Saving..." : "Save Member"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderSchoolTab = () => {
    if (selectedSchoolId === null && !schoolEditor.isCreating) {
      return (
        <div className="space-y-4">
          <div className={cardClass}>
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-slate-900">Schools & Organizations Management</h2>
              {/* <p className="text-sm text-slate-500">Select a school to view and manage its content, events, news, notices, and clubs.</p> */}
            </div>

            {schoolApiError && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {schoolApiError}
              </div>
            )}

            {isSchoolsLoading ? (
              <div className="py-8 text-center text-sm text-slate-500">Loading schools...</div>
            ) : schoolsList.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500 border-2 border-dashed border-slate-200 rounded-xl">
                No schools found. Backend may not be running.
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {schoolsList.filter((s) => s.code !== "NSS" && s.code !== "NCC" && s.code !== "GBU").map((school) => {
                  const c = school.content || {};
                  const counts = [
                    { label: "Events", n: school.counts?.events || 0, bg: "bg-indigo-50 text-indigo-700 border-indigo-100" },
                    { label: "News", n: school.counts?.news || 0, bg: "bg-emerald-50 text-emerald-700 border-emerald-100" },
                    { label: "Notices", n: school.counts?.notices || 0, bg: "bg-sky-50 text-sky-700 border-sky-100" },
                  ];
                  return (
                    <div
                      key={school.id}
                      onClick={() => openSchool(school)}
                      className="group cursor-pointer rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-350 hover:shadow-lg flex flex-col justify-between min-h-[170px]"
                    >
                      <div>
                        <div className="mb-3 flex items-center justify-between">
                          <span className="rounded-lg bg-sky-500 px-3 py-1 text-xs font-bold text-white tracking-wider uppercase shadow-sm">{school.code}</span>
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-250">Active</span>
                        </div>
                        <h3 className="text-base font-bold text-slate-800 leading-snug line-clamp-2 group-hover:text-slate-950 transition-colors">{school.name}</h3>
                      </div>
                      
                      <div className="mt-4">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold">
                          {counts.map((cnt) => (
                            <span key={cnt.label} className={`rounded-md border px-2 py-0.5 ${cnt.bg}`}>
                              {cnt.n} {cnt.label}
                            </span>
                          ))}
                        </div>
                        <p className="mt-3.5 text-xs font-bold text-slate-800 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                          Configure Content &rarr;
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:gap-4 sm:p-5">
          {/* A labelled back button, so it reads as "go back" and not as refresh/undo */}
          <button
            type="button"
            onClick={() => {
              setSelectedSchoolId(null);
              setSchoolEditor({ isCreating: false });
              setSchoolData(deepClone(EMPTY_SCHOOL_DATA));
            }}
            className="group inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-sky-200 hover:bg-sky-50 hover:text-sky-700 sm:self-center"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            All Schools
          </button>
          <span className="hidden h-10 w-px shrink-0 bg-slate-200 sm:block" aria-hidden="true" />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-bold tracking-tight text-slate-900">{schoolData.schoolName || "School"}</h2>
              <span className="rounded-lg bg-sky-600 px-2 py-0.5 text-xs font-bold text-white">{schoolData.schoolCode}</span>
            </div>
            <p className="text-sm text-slate-500">Home page, clubs and announcements of this school. Each part saves on its own.</p>
          </div>
        </div>

      {/* Same home page editor as the School dashboard's Home tab; only the admin can rename the school. */}
      {activeSchoolSubTab === "basic" && (
        <SchoolHomeEditor
          key={selectedSchoolId}
          schoolCode={schoolData.schoolCode}
          schoolName={schoolData.schoolName}
          storedContent={schoolsList.find((s) => s.id === selectedSchoolId)?.content || {}}
          canEditName
          onSave={saveSchoolHomePage}
        />
      )}

      {/* A school's announcements live in the announcement tables, shared with
          the public site — not in this school's content blob. */}
      {["events", "news", "notices", "newsletters", "gallery"].includes(activeSchoolSubTab) && (
        <AnnouncementManager
          key={`${schoolData.schoolCode}-${activeSchoolSubTab}`}
          kind={activeSchoolSubTab === "gallery" ? "gallery" : activeSchoolSubTab}
          actorRole="admin"
          schoolCode={schoolData.schoolCode}
          onMessage={(text, isError) => {
            setMessage(text);
            setSchoolApiError(isError ? text : "");
          }}
        />
      )}

      {/* Same club manager as the School dashboard; every change is saved straight away. */}
      {activeSchoolSubTab === "clubs" && schoolData.schoolCode !== "NSS" && schoolData.schoolCode !== "NCC" && (
        <ClubManager
          key={schoolData.schoolCode}
          clubs={schoolData.clubs || []}
          schoolCode={schoolData.schoolCode}
          onSaveClubs={saveSchoolClubs}
          onMessage={(text, isError) => {
            setMessage(text);
            setSchoolApiError(isError ? text : "");
          }}
        />
      )}
    </div>
  );
};

  /*
   * Announcements are read from and written to their own database tables via
   * /admin/announcements/:kind. They used to be stored in the schools.content
   * JSONB blob, which the public pages never read — so nothing entered here ever
   * appeared on the website.
   */
  const renderAnnouncementsTab = () => {
    // The sub-tab ids in the sidebar map onto the API's announcement kinds.
    const subTabToKind = {
      notices: "notices",
      news: "news",
      events: "events",
      newsletters: "newsletters",
      gallery: "gallery",
    };
    const activeKind = subTabToKind[activeSchoolSubTab];

    return (
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-slate-900">University Announcements Management</h2>
              <span className="rounded-lg bg-sky-500 px-2 py-0.5 text-xs font-bold text-white shadow-sm">GBU</span>
            </div>
            {/* <p className="text-sm text-slate-500">
              Notices, news, events, newsletters and gallery albums shown on the public Announcements
              pages.
            </p> */}
          </div>
          <button
            type="button"
            onClick={() => setActiveSchoolSubTab("approvals")}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100 sm:self-auto"
          >
            <Clock className="h-4 w-4" />
            Approval Queue
            {pendingApprovalCount > 0 && (
              <span className="rounded-full bg-amber-600 px-1.5 py-0.5 text-xs font-bold text-white">
                {pendingApprovalCount}
              </span>
            )}
          </button>
        </div>

        {activeSchoolSubTab === "approvals" ? (
          <ApprovalQueue
            onMessage={(text, isError) => {
              setMessage(text);
              setSchoolApiError(isError ? text : "");
              refreshPendingApprovalCount();
            }}
          />
        ) : activeKind ? (
          <AnnouncementManager
            key={activeKind}
            kind={activeKind}
            actorRole="admin"
            onMessage={(text, isError) => {
              setMessage(text);
              setSchoolApiError(isError ? text : "");
            }}
          />
        ) : (
          <div className={cardClass}>
            <p className="text-sm text-slate-500">Select a section from the sidebar.</p>
          </div>
        )}
      </div>
    );
  };

  const renderNssTab = () => {
    return (
      <div className="space-y-4">
        {/* Header Panel */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-sky-500 px-2.5 py-1 text-xs font-bold text-white">NSS</span>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">National Service Scheme (NSS) Management</h2>
              {/* <p className="text-sm text-slate-500">Configure overview text, coordinator details, core council list, and program units.</p> */}
            </div>
          </div>
          <button
            onClick={handleSaveSchool}
            disabled={isSchoolSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-600 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {isSchoolSaving ? "Saving..." : "Save NSS Settings"}
          </button>
        </div>

        {/* Dynamic sub-tab rendering */}
        {activeNssSubTab === "basic" && (
          <div className="space-y-4">
            {/* Overview & Basic Info Card */}
            <div className={cardClass}>
              <h3 className="mb-4 text-base font-semibold text-slate-900">NSS Overview & Basic Settings</h3>
              <div className="space-y-4">
                <Field label="NSS Name">
                  <input
                    className={inputClass}
                    value={schoolData.schoolName || ""}
                    onChange={(e) => setSchoolData((prev) => ({ ...prev, schoolName: e.target.value }))}
                  />
                </Field>
                <Field label="NSS Description / Mission Statement">
                  <textarea
                    className={`${inputClass} min-h-28`}
                    value={schoolData.schoolDescription || ""}
                    onChange={(e) => setSchoolData((prev) => ({ ...prev, schoolDescription: e.target.value }))}
                  />
                </Field>
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Official Website Link">
                    <input
                      className={inputClass}
                      value={schoolData.websiteUrl || ""}
                      onChange={(e) => setSchoolData((prev) => ({ ...prev, websiteUrl: e.target.value }))}
                    />
                  </Field>
                  <Field label="Volunteer Registration Link">
                    <input
                      className={inputClass}
                      value={schoolData.email || ""}
                      onChange={(e) => setSchoolData((prev) => ({ ...prev, email: e.target.value }))}
                    />
                  </Field>
                </div>
              </div>
            </div>

            {/* Coordinator Details Card */}
            <div className={cardClass}>
              <h3 className="mb-4 text-base font-semibold text-slate-900">NSS Coordinator Details</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Coordinator Name">
                  <input
                    className={inputClass}
                    value={schoolData.coordinator?.name || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        coordinator: { ...prev.coordinator, name: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Designation">
                  <input
                    className={inputClass}
                    value={schoolData.coordinator?.designation || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        coordinator: { ...prev.coordinator, designation: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Department">
                  <input
                    className={inputClass}
                    value={schoolData.coordinator?.department || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        coordinator: { ...prev.coordinator, department: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Tenure (e.g. 2025 - Present)">
                  <input
                    className={inputClass}
                    value={schoolData.coordinator?.tenure || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        coordinator: { ...prev.coordinator, tenure: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Email Address">
                  <input
                    className={inputClass}
                    value={schoolData.coordinator?.email || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        coordinator: { ...prev.coordinator, email: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Image URL">
                  <input
                    className={inputClass}
                    value={schoolData.coordinator?.image || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        coordinator: { ...prev.coordinator, image: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="LinkedIn Profile">
                  <input
                    className={inputClass}
                    value={schoolData.coordinator?.linkedin || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        coordinator: { ...prev.coordinator, linkedin: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Twitter Profile">
                  <input
                    className={inputClass}
                    value={schoolData.coordinator?.twitter || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        coordinator: { ...prev.coordinator, twitter: e.target.value }
                      }))
                    }
                  />
                </Field>
              </div>
            </div>

            {/* Social Media Links Card */}
            <div className={cardClass}>
              <h3 className="mb-4 text-base font-semibold text-slate-900">Social Media Links</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Field label="Facebook Profile URL">
                  <input
                    className={inputClass}
                    value={schoolData.socialMedia?.facebook || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        socialMedia: { ...prev.socialMedia, facebook: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Twitter / X Profile URL">
                  <input
                    className={inputClass}
                    value={schoolData.socialMedia?.twitter || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        socialMedia: { ...prev.socialMedia, twitter: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Instagram Profile URL">
                  <input
                    className={inputClass}
                    value={schoolData.socialMedia?.instagram || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        socialMedia: { ...prev.socialMedia, instagram: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="YouTube Channel URL">
                  <input
                    className={inputClass}
                    value={schoolData.socialMedia?.youtube || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        socialMedia: { ...prev.socialMedia, youtube: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="LinkedIn Page URL">
                  <input
                    className={inputClass}
                    value={schoolData.socialMedia?.linkedin || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        socialMedia: { ...prev.socialMedia, linkedin: e.target.value }
                      }))
                    }
                  />
                </Field>
              </div>
            </div>
          </div>
        )}

        {activeNssSubTab === "council" && (
          <div className={cardClass}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">NSS Core Council Members</h3>
                <p className="text-xs text-slate-500">Add, edit, or remove members in the NSS Core Council.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const name = prompt("Enter Member Name:");
                  if (!name) return;
                  const role = prompt("Enter Role (e.g. Vice President):");
                  const email = prompt("Enter Email:");
                  const image = prompt("Enter Image URL:");
                  const achievements = prompt("Enter Achievements (comma separated):");
                  const newMember = { name, role, email, image, achievements };
                  setSchoolData((prev) => ({
                    ...prev,
                    coreCouncil: [...(prev.coreCouncil || []), newMember]
                  }));
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-600"
              >
                <Plus className="h-3.5 w-3.5" /> Add Member
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm text-slate-600">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-700">
                    <th className="px-4 py-3">Photo</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Achievements</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(schoolData.coreCouncil || []).map((member, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3">
                        <img src={parseImageUrl(member.image) || "/placeholder.svg"} className="h-10 w-10 rounded-full object-cover border border-slate-200" alt="" />
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">{member.name}</td>
                      <td className="px-4 py-3">{member.role}</td>
                      <td className="px-4 py-3">{member.email}</td>
                      <td className="px-4 py-3 max-w-[200px] truncate">{member.achievements}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const name = prompt("Enter Member Name:", member.name) || member.name;
                              const role = prompt("Enter Role:", member.role) || member.role;
                              const email = prompt("Enter Email:", member.email) || member.email;
                              const image = prompt("Enter Image URL:", member.image) || member.image;
                              const achievements = prompt("Enter Achievements:", member.achievements) || member.achievements;
                              const updated = { name, role, email, image, achievements };
                              setSchoolData((prev) => {
                                const list = [...prev.coreCouncil];
                                list[idx] = updated;
                                return { ...prev, coreCouncil: list };
                              });
                            }}
                            className="text-slate-500 hover:text-slate-900"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Remove ${member.name}?`)) {
                                setSchoolData((prev) => ({
                                  ...prev,
                                  coreCouncil: prev.coreCouncil.filter((_, i) => i !== idx)
                                }));
                              }
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(schoolData.coreCouncil || []).length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">No members configured in the council list.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeNssSubTab === "units" && (
          <div className={cardClass}>
            <h3 className="mb-4 text-base font-semibold text-slate-900">NSS Units (Units 1 to 6)</h3>
            <div className="space-y-6">
              {(schoolData.units || []).map((unit, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4">
                  <div className="mb-4 border-b border-slate-200 pb-2">
                    <span className="text-sm font-bold text-slate-800">Unit {unit.unitNumber || idx + 1}</span>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
                      <span className="text-xs font-semibold text-indigo-600">Programme Officer</span>
                      <Field label="Officer Name">
                        <input
                          className={inputClass}
                          value={unit.programOfficer?.name || ""}
                          onChange={(e) => {
                            const units = [...schoolData.units];
                            units[idx] = {
                              ...units[idx],
                              programOfficer: { ...units[idx].programOfficer, name: e.target.value }
                            };
                            setSchoolData(prev => ({ ...prev, units }));
                          }}
                        />
                      </Field>
                      <Field label="Officer Department">
                        <input
                          className={inputClass}
                          value={unit.programOfficer?.department || ""}
                          onChange={(e) => {
                            const units = [...schoolData.units];
                            units[idx] = {
                              ...units[idx],
                              programOfficer: { ...units[idx].programOfficer, department: e.target.value }
                            };
                            setSchoolData(prev => ({ ...prev, units }));
                          }}
                        />
                      </Field>
                      <Field label="Officer Image URL">
                        <input
                          className={inputClass}
                          value={unit.programOfficer?.image || ""}
                          onChange={(e) => {
                            const units = [...schoolData.units];
                            units[idx] = {
                              ...units[idx],
                              programOfficer: { ...units[idx].programOfficer, image: e.target.value }
                            };
                            setSchoolData(prev => ({ ...prev, units }));
                          }}
                        />
                      </Field>
                    </div>

                    <div className="space-y-3 rounded-lg border border-slate-200 bg-white p-3">
                      <span className="text-xs font-semibold text-indigo-600">Faculty Mentor</span>
                      <Field label="Mentor Name">
                        <input
                          className={inputClass}
                          value={unit.facultyMentor?.name || ""}
                          onChange={(e) => {
                            const units = [...schoolData.units];
                            units[idx] = {
                              ...units[idx],
                              facultyMentor: { ...units[idx].facultyMentor, name: e.target.value }
                            };
                            setSchoolData(prev => ({ ...prev, units }));
                          }}
                        />
                      </Field>
                      <Field label="Mentor Department">
                        <input
                          className={inputClass}
                          value={unit.facultyMentor?.department || ""}
                          onChange={(e) => {
                            const units = [...schoolData.units];
                            units[idx] = {
                              ...units[idx],
                              facultyMentor: { ...units[idx].facultyMentor, department: e.target.value }
                            };
                            setSchoolData(prev => ({ ...prev, units }));
                          }}
                        />
                      </Field>
                      <Field label="Mentor Image URL">
                        <input
                          className={inputClass}
                          value={unit.facultyMentor?.image || ""}
                          onChange={(e) => {
                            const units = [...schoolData.units];
                            units[idx] = {
                              ...units[idx],
                              facultyMentor: { ...units[idx].facultyMentor, image: e.target.value }
                            };
                            setSchoolData(prev => ({ ...prev, units }));
                          }}
                        />
                      </Field>
                    </div>

                    <div className="md:col-span-2 grid gap-4 sm:grid-cols-2">
                      <Field label="Convenors (comma separated names)">
                        <input
                          className={inputClass}
                          value={unit.convenors || ""}
                          onChange={(e) => {
                            const units = [...schoolData.units];
                            units[idx] = { ...units[idx], convenors: e.target.value };
                            setSchoolData(prev => ({ ...prev, units }));
                          }}
                        />
                      </Field>
                      <Field label="Co-Convenors (comma separated names)">
                        <input
                          className={inputClass}
                          value={unit.coConvenors || ""}
                          onChange={(e) => {
                            const units = [...schoolData.units];
                            units[idx] = { ...units[idx], coConvenors: e.target.value };
                            setSchoolData(prev => ({ ...prev, units }));
                          }}
                        />
                      </Field>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeNssSubTab === "events" &&
          renderCollectionEditor(
            "events",
            "NSS Events",
            [
              { key: "title", label: "Event Title" },
              { key: "date", label: "Date", type: "date" },
              { key: "venue", label: "Venue" },
              { key: "organizer", label: "Organizer" },
              { key: "image", label: "Image URL" },
              { key: "description", label: "Description", type: "textarea" },
            ],
            {
              title: "",
              date: "",
              venue: "",
              organizer: "NSS Unit",
              image: "",
              description: "",
            }
          )}

        {activeNssSubTab === "notices" &&
          renderCollectionEditor(
            "notices",
            "NSS Notices",
            [
              { key: "title", label: "Notice Title" },
              { key: "date", label: "Date", type: "date" },
              { key: "priority", label: "Priority" },
              { key: "pdfUrl", label: "PDF Document URL" },
              { key: "content", label: "Content", type: "textarea" },
            ],
            {
              title: "",
              date: "",
              priority: "medium",
              pdfUrl: "",
              content: "",
            }
          )}

        {activeNssSubTab === "gallery" &&
          renderCollectionEditor(
            "eventGallery",
            "NSS Event Gallery",
            [
              { key: "title", label: "Gallery Title" },
              { key: "eventDate", label: "Event Date", type: "date" },
              { key: "imageUrl", label: "Image URL" },
            ],
            {
              title: "",
              eventDate: "",
              imageUrl: "",
            }
          )}
      </div>
    );
  };

  const renderNccTab = () => {
    return (
      <div className="space-y-4">
        {/* Header Panel */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-sky-500 px-2.5 py-1 text-xs font-bold text-white">NCC</span>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">National Cadet Corps (NCC) Management</h2>
              {/* <p className="text-sm text-slate-500">Configure overview text, ANO details, cadet leadership, and platoons.</p> */}
            </div>
          </div>
          <button
            onClick={handleSaveSchool}
            disabled={isSchoolSaving}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-600 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            {isSchoolSaving ? "Saving..." : "Save NCC Settings"}
          </button>
        </div>

        {/* Dynamic sub-tab rendering */}
        {activeNccSubTab === "basic" && (
          <div className="space-y-4">
            {/* Overview & Basic Info Card */}
            <div className={cardClass}>
              <h3 className="mb-4 text-base font-semibold text-slate-900">NCC Overview & Basic Settings</h3>
              <div className="space-y-4">
                <Field label="NCC Name">
                  <input
                    className={inputClass}
                    value={schoolData.schoolName || ""}
                    onChange={(e) => setSchoolData((prev) => ({ ...prev, schoolName: e.target.value }))}
                  />
                </Field>
                <Field label="NCC Description / Mission Statement">
                  <textarea
                    className={`${inputClass} min-h-28`}
                    value={schoolData.schoolDescription || ""}
                    onChange={(e) => setSchoolData((prev) => ({ ...prev, schoolDescription: e.target.value }))}
                  />
                </Field>
                <div className="grid gap-4 md:grid-cols-2">
                  <Field label="Official Website Link">
                    <input
                      className={inputClass}
                      value={schoolData.websiteUrl || ""}
                      onChange={(e) => setSchoolData((prev) => ({ ...prev, websiteUrl: e.target.value }))}
                    />
                  </Field>
                  <Field label="Registration Link">
                    <input
                      className={inputClass}
                      value={schoolData.email || ""}
                      onChange={(e) => setSchoolData((prev) => ({ ...prev, email: e.target.value }))}
                    />
                  </Field>
                </div>
              </div>
            </div>

            {/* Associate NCC Officer (ANO) Details */}
            <div className={cardClass}>
              <h3 className="mb-4 text-base font-semibold text-slate-900">Associate NCC Officer (ANO) Details</h3>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="ANO Name">
                  <input
                    className={inputClass}
                    value={schoolData.anoDetails?.name || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        anoDetails: { ...prev.anoDetails, name: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Designation">
                  <input
                    className={inputClass}
                    value={schoolData.anoDetails?.designation || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        anoDetails: { ...prev.anoDetails, designation: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Email Address">
                  <input
                    className={inputClass}
                    value={schoolData.anoDetails?.email || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        anoDetails: { ...prev.anoDetails, email: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Phone Number">
                  <input
                    className={inputClass}
                    value={schoolData.anoDetails?.phone || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        anoDetails: { ...prev.anoDetails, phone: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Service Record (e.g. 15 years in Army)">
                  <input
                    className={inputClass}
                    value={schoolData.anoDetails?.serviceRecord || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        anoDetails: { ...prev.anoDetails, serviceRecord: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Image URL">
                  <input
                    className={inputClass}
                    value={schoolData.anoDetails?.image || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        anoDetails: { ...prev.anoDetails, image: e.target.value }
                      }))
                    }
                  />
                </Field>
                <div className="md:col-span-2 grid gap-4 sm:grid-cols-2">
                  <Field label="Qualifications (comma separated)">
                    <input
                      className={inputClass}
                      value={schoolData.anoDetails?.qualifications || ""}
                      onChange={(e) =>
                        setSchoolData((prev) => ({
                          ...prev,
                          anoDetails: { ...prev.anoDetails, qualifications: e.target.value }
                        }))
                      }
                    />
                  </Field>
                  <Field label="Awards & Commendations (comma separated)">
                    <input
                      className={inputClass}
                      value={schoolData.anoDetails?.awards || ""}
                      onChange={(e) =>
                        setSchoolData((prev) => ({
                          ...prev,
                          anoDetails: { ...prev.anoDetails, awards: e.target.value }
                        }))
                      }
                    />
                  </Field>
                </div>
              </div>
            </div>

            {/* Social Media Links Card */}
            <div className={cardClass}>
              <h3 className="mb-4 text-base font-semibold text-slate-900">Social Media Links</h3>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Field label="Facebook Profile URL">
                  <input
                    className={inputClass}
                    value={schoolData.socialMedia?.facebook || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        socialMedia: { ...prev.socialMedia, facebook: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Twitter / X Profile URL">
                  <input
                    className={inputClass}
                    value={schoolData.socialMedia?.twitter || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        socialMedia: { ...prev.socialMedia, twitter: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="Instagram Profile URL">
                  <input
                    className={inputClass}
                    value={schoolData.socialMedia?.instagram || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        socialMedia: { ...prev.socialMedia, instagram: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="YouTube Channel URL">
                  <input
                    className={inputClass}
                    value={schoolData.socialMedia?.youtube || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        socialMedia: { ...prev.socialMedia, youtube: e.target.value }
                      }))
                    }
                  />
                </Field>
                <Field label="LinkedIn Page URL">
                  <input
                    className={inputClass}
                    value={schoolData.socialMedia?.linkedin || ""}
                    onChange={(e) =>
                      setSchoolData((prev) => ({
                        ...prev,
                        socialMedia: { ...prev.socialMedia, linkedin: e.target.value }
                      }))
                    }
                  />
                </Field>
              </div>
            </div>
          </div>
        )}

        {activeNccSubTab === "leaders" && (
          <div className={cardClass}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">NCC Cadet Leadership</h3>
                <p className="text-xs text-slate-500">Configure the cadet leadership hierarchy.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const name = prompt("Enter Cadet Name:");
                  if (!name) return;
                  const rank = prompt("Enter Rank (e.g. CUO, CSM):");
                  const year = prompt("Enter Academic Year:");
                  const program = prompt("Enter Study Program:");
                  const email = prompt("Enter Email:");
                  const image = prompt("Enter Image URL:");
                  const achievements = prompt("Enter Achievements (comma separated):");
                  const newLeader = { name, rank, year, program, email, image, achievements };
                  setSchoolData((prev) => ({
                    ...prev,
                    cadetLeaders: [...(prev.cadetLeaders || []), newLeader]
                  }));
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-600"
              >
                <Plus className="h-3.5 w-3.5" /> Add Cadet Leader
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm text-slate-600">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-700">
                    <th className="px-4 py-3">Photo</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Details</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Achievements</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(schoolData.cadetLeaders || []).map((leader, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3">
                        <img src={parseImageUrl(leader.image) || "/placeholder.svg"} className="h-10 w-10 rounded-full object-cover border border-slate-200" alt="" />
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900">{leader.name}</td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-800">{leader.rank}</span>
                      </td>
                      <td className="px-4 py-3">{leader.year} • {leader.program}</td>
                      <td className="px-4 py-3">{leader.email}</td>
                      <td className="px-4 py-3 max-w-[200px] truncate">{leader.achievements}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const name = prompt("Enter Name:", leader.name) || leader.name;
                              const rank = prompt("Enter Rank:", leader.rank) || leader.rank;
                              const year = prompt("Enter Year:", leader.year) || leader.year;
                              const program = prompt("Enter Program:", leader.program) || leader.program;
                              const email = prompt("Enter Email:", leader.email) || leader.email;
                              const image = prompt("Enter Image URL:", leader.image) || leader.image;
                              const achievements = prompt("Enter Achievements:", leader.achievements) || leader.achievements;
                              const updated = { name, rank, year, program, email, image, achievements };
                              setSchoolData((prev) => {
                                const list = [...prev.cadetLeaders];
                                list[idx] = updated;
                                return { ...prev, cadetLeaders: list };
                              });
                            }}
                            className="text-slate-500 hover:text-slate-900"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Remove ${leader.name}?`)) {
                                setSchoolData((prev) => ({
                                  ...prev,
                                  cadetLeaders: prev.cadetLeaders.filter((_, i) => i !== idx)
                                }));
                              }
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(schoolData.cadetLeaders || []).length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-400">No cadet leaders configured.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeNccSubTab === "platoons" && (
          <div className={cardClass}>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">NCC Platoon Structure</h3>
                <p className="text-xs text-slate-500">Configure platoon strengths, commanders, and focus areas.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const name = prompt("Enter Platoon Name (e.g. Alpha Platoon):");
                  if (!name) return;
                  const cadets = Number(prompt("Enter Number of Cadets:")) || 0;
                  const commander = prompt("Enter Commander Name:");
                  const focus = prompt("Enter Focus Area:");
                  const newPlatoon = { name, cadets, commander, focus };
                  setSchoolData((prev) => ({
                    ...prev,
                    platoons: [...(prev.platoons || []), newPlatoon]
                  }));
                }}
                className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-600"
              >
                <Plus className="h-3.5 w-3.5" /> Add Platoon
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm text-slate-600">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-700">
                    <th className="px-4 py-3">Platoon Name</th>
                    <th className="px-4 py-3">Cadets Count</th>
                    <th className="px-4 py-3">Commander</th>
                    <th className="px-4 py-3">Focus Area</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(schoolData.platoons || []).map((platoon, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50">
                      <td className="px-4 py-3 font-semibold text-slate-800">{platoon.name}</td>
                      <td className="px-4 py-3 font-medium text-slate-900">{platoon.cadets}</td>
                      <td className="px-4 py-3">{platoon.commander}</td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-orange-50 px-2.5 py-1 text-xs font-semibold text-orange-700">{platoon.focus}</span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const name = prompt("Enter Platoon Name:", platoon.name) || platoon.name;
                              const cadets = Number(prompt("Enter Cadets Count:", platoon.cadets)) || platoon.cadets;
                              const commander = prompt("Enter Commander Name:", platoon.commander) || platoon.commander;
                              const focus = prompt("Enter Focus:", platoon.focus) || platoon.focus;
                              const updated = { name, cadets, commander, focus };
                              setSchoolData((prev) => {
                                const list = [...prev.platoons];
                                list[idx] = updated;
                                return { ...prev, platoons: list };
                              });
                            }}
                            className="text-slate-500 hover:text-slate-900"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (confirm(`Remove Platoon ${platoon.name}?`)) {
                                setSchoolData((prev) => ({
                                  ...prev,
                                  platoons: prev.platoons.filter((_, i) => i !== idx)
                                }));
                              }
                            }}
                            className="text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {(schoolData.platoons || []).length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">No platoons configured.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeNccSubTab === "events" &&
          renderCollectionEditor(
            "events",
            "NCC Events",
            [
              { key: "title", label: "Event Title" },
              { key: "date", label: "Date", type: "date" },
              { key: "venue", label: "Venue" },
              { key: "organizer", label: "Organizer" },
              { key: "image", label: "Image URL" },
              { key: "description", label: "Description", type: "textarea" },
            ],
            {
              title: "",
              date: "",
              venue: "",
              organizer: "NCC Platoon",
              image: "",
              description: "",
            }
          )}

        {activeNccSubTab === "notices" &&
          renderCollectionEditor(
            "notices",
            "NCC Notices",
            [
              { key: "title", label: "Notice Title" },
              { key: "date", label: "Date", type: "date" },
              { key: "priority", label: "Priority" },
              { key: "pdfUrl", label: "PDF Document URL" },
              { key: "content", label: "Content", type: "textarea" },
            ],
            {
              title: "",
              date: "",
              priority: "medium",
              pdfUrl: "",
              content: "",
            }
          )}

        {activeNccSubTab === "gallery" &&
          renderCollectionEditor(
            "eventGallery",
            "NCC Event Gallery",
            [
              { key: "title", label: "Gallery Title" },
              { key: "eventDate", label: "Event Date", type: "date" },
              { key: "imageUrl", label: "Image URL" },
            ],
            {
              title: "",
              eventDate: "",
              imageUrl: "",
            }
          )}
      </div>
    );
  };

  const renderRecruitmentTab = () => {
    const defaultDocumentsText =
      "Extension Notice|Official extension notification|#\nDetailed Advertisement|Complete vacancy details|#";

    const activeRecruitmentCount = (recruitmentData?.categories || []).reduce(
      (sum, cat) => sum + (cat?.tabs || []).length,
      0
    );
    const archivedRecruitmentCount = (recruitmentData?.archived || []).reduce(
      (sum, arch) => sum + (arch?.items || []).length,
      0
    );

    return (
      <div className="space-y-4">
        {/* Recruitment Snapshot */}
        <div className={cardClass}>
          <h3 className="mb-3 text-base font-semibold text-slate-900">Recruitment Snapshot</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs uppercase tracking-wide text-slate-500 font-bold">Active Vacancies</p>
              <p className="mt-1 text-2xl font-bold text-slate-955">{activeRecruitmentCount}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs uppercase tracking-wide text-slate-500 font-bold">Archived Vacancies</p>
              <p className="mt-1 text-2xl font-bold text-slate-955">{archivedRecruitmentCount}</p>
            </div>
          </div>
        </div>

        <div className={cardClass}>
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-950">Recruitment Management</h2>
              <p className="text-xs text-slate-500 mt-1">Manage active vacancies, career advertisements, and archives.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() =>
                  setRecruitmentEditor({
                    mode: "current",
                    index: null,
                    form: {
                      id: "",
                      categoryType: (recruitmentData.categories || [])[0]?.type || "teaching",
                      label: "",
                      title: "",
                      ref: "",
                      date: "",
                      status: "active",
                      documentsText: defaultDocumentsText,
                    },
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-600 shadow-sm transition"
              >
                <Plus className="h-4 w-4" /> Add Current
              </button>
              <button
                type="button"
                onClick={() =>
                  setRecruitmentEditor({
                    mode: "archived",
                    index: null,
                    form: {
                      id: "",
                      year: "",
                      title: "",
                      ref: "",
                      date: "",
                      status: "archived",
                      documentsText: "Archived Advertisement|Official archived recruitment notice|#",
                    },
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 shadow-sm transition"
              >
                <Plus className="h-4 w-4" /> Add Archived
              </button>
            </div>
          </div>

          {isRecruitmentLoading ? (
            <div className="mb-4 rounded-2xl border border-blue-100 bg-blue-50/50 p-4 text-xs text-blue-800 flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
              Loading recruitments from database...
            </div>
          ) : null}

          {recruitmentApiError ? (
            <div className="mb-4 rounded-2xl border border-rose-100 bg-rose-50/50 p-4 text-xs text-rose-700">
              API Error: {recruitmentApiError}
            </div>
          ) : null}

          {/* Subtab selection */}
          <div className="mb-4 flex gap-1 rounded-2xl bg-slate-100 p-1.5 max-w-sm">
            <button
              type="button"
              onClick={() => setRecruitmentTabMode("current")}
              className={`flex-1 rounded-xl py-2 text-center text-xs font-bold transition-all duration-200 ${
                recruitmentTabMode === "current"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Current Recruitment
            </button>
            <button
              type="button"
              onClick={() => setRecruitmentTabMode("archived")}
              className={`flex-1 rounded-xl py-2 text-center text-xs font-bold transition-all duration-200 ${
                recruitmentTabMode === "archived"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Archived Recruitment
            </button>
          </div>

          <FilterBar
            searchValue={recruitmentFilter}
            onSearchChange={setRecruitmentFilter}
            searchPlaceholder={recruitmentTabMode === "current" ? "Search active recruitment title, ref..." : "Search archived recruitment title, ref, year..."}
            onClear={() => setRecruitmentFilter("")}
          />

          <div className="mt-4">
            {recruitmentTabMode === "current" ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <h3 className="mb-3 text-sm font-bold text-slate-900">Current Recruitment Listings</h3>
                <div className="max-h-[500px] space-y-2 overflow-y-auto pr-1">
                  {filteredRecruitmentCurrentItems.map((item) => (
                    <div key={`${item.categoryType}-${item.id}`} className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 hover:bg-slate-50 transition">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-950">{item.title}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            <span className="rounded bg-blue-50 px-2 py-0.5 font-bold text-blue-700 uppercase mr-2 text-[10px]">{item.categoryTitle}</span>
                            Ref: {item.ref} • Published: {item.date}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setRecruitmentEditor({
                                mode: "current",
                                index: null,
                                form: {
                                  id: item.id,
                                  categoryType: item.categoryType,
                                  label: item.label || "",
                                  title: item.title || "",
                                  ref: item.ref || "",
                                  date: item.date || "",
                                  status: item.status || "active",
                                  documentsText: formatRecruitmentDocuments(item.documents),
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
                          >
                            <Pencil className="h-3 w-3 text-slate-500" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteRecruitmentCurrent(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition shadow-sm"
                          >
                            <Trash2 className="h-3 w-3 text-rose-500" /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {filteredRecruitmentCurrentItems.length === 0 && (
                    <p className="py-8 text-center text-xs text-slate-400">No active recruitment entries found.</p>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <h3 className="mb-3 text-sm font-bold text-slate-900">Archived Recruitment Listings</h3>
                <div className="max-h-[500px] space-y-2 overflow-y-auto pr-1">
                  {filteredRecruitmentArchivedItems.map((item) => (
                    <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 hover:bg-slate-50 transition">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-950">{item.title}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            <span className="rounded bg-amber-50 px-2 py-0.5 font-bold text-amber-700 uppercase mr-2 text-[10px]">Year {item.year}</span>
                            Ref: {item.ref} • Published: {item.date}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 flex-shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setRecruitmentEditor({
                                mode: "archived",
                                index: null,
                                form: {
                                  id: item.id,
                                  year: item.year || "",
                                  title: item.title || "",
                                  ref: item.ref || "",
                                  date: item.date || "",
                                  status: "archived",
                                  documentsText: formatRecruitmentDocuments(item.documents),
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-sm"
                          >
                            <Pencil className="h-3 w-3 text-slate-500" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteRecruitmentArchived(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 transition shadow-sm"
                          >
                            <Trash2 className="h-3 w-3 text-rose-500" /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                  {filteredRecruitmentArchivedItems.length === 0 && (
                    <p className="py-8 text-center text-xs text-slate-400">No archived recruitment entries found.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Editor Dialog for Recruitment */}
        {recruitmentEditor.form && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm animate-fade-in">
            <div className="w-full max-w-2xl transform rounded-2xl border border-slate-100 bg-white p-6 shadow-2xl transition-all animate-scale-in">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-950">
                  {recruitmentEditor.form.id ? "Edit Recruitment Details" : "Add New Recruitment Entry"}
                </h3>
                <button
                  type="button"
                  onClick={() => setRecruitmentEditor({ mode: null, index: null, form: null })}
                  className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid gap-4 md:grid-cols-2 max-h-[60vh] overflow-y-auto pr-1 py-1">
                {recruitmentEditor.mode === "current" ? (
                  <Field label="Category Type" required>
                    <select
                      className={inputClass}
                      value={recruitmentEditor.form.categoryType || "teaching"}
                      onChange={(e) =>
                        setRecruitmentEditor((prev) => ({
                          ...prev,
                          form: { ...prev.form, categoryType: e.target.value },
                        }))
                      }
                    >
                      {(recruitmentData.categories || []).map((category) => (
                        <option key={category.type} value={category.type}>
                          {category.title}
                        </option>
                      ))}
                    </select>
                  </Field>
                ) : (
                  <Field label="Year" required>
                    <input
                      className={inputClass}
                      value={recruitmentEditor.form.year || ""}
                      onChange={(e) =>
                        setRecruitmentEditor((prev) => ({ ...prev, form: { ...prev.form, year: e.target.value } }))
                      }
                      placeholder="e.g. 2026"
                    />
                  </Field>
                )}

                {recruitmentEditor.mode === "current" && (
                  <Field label="Tab Label">
                    <input
                      className={inputClass}
                      value={recruitmentEditor.form.label || ""}
                      onChange={(e) =>
                        setRecruitmentEditor((prev) => ({ ...prev, form: { ...prev.form, label: e.target.value } }))
                      }
                      placeholder="Example: Assistant Professor's"
                    />
                  </Field>
                )}

                <Field label="Title" required>
                  <input
                    className={inputClass}
                    value={recruitmentEditor.form.title || ""}
                    onChange={(e) =>
                      setRecruitmentEditor((prev) => ({ ...prev, form: { ...prev.form, title: e.target.value } }))
                    }
                    placeholder="e.g. Recruitment Advertisement for Teaching Posts"
                  />
                </Field>

                <Field label="Reference Number" required>
                  <input
                    className={inputClass}
                    value={recruitmentEditor.form.ref || ""}
                    onChange={(e) =>
                      setRecruitmentEditor((prev) => ({ ...prev, form: { ...prev.form, ref: e.target.value } }))
                    }
                    placeholder="e.g. GBU/Admin/2026/02"
                  />
                </Field>

                <Field label="Published Date" required>
                  <input
                    className={inputClass}
                    type="date"
                    value={recruitmentEditor.form.date || ""}
                    onChange={(e) =>
                      setRecruitmentEditor((prev) => ({ ...prev, form: { ...prev.form, date: e.target.value } }))
                    }
                  />
                </Field>

                <div className="md:col-span-2">
                  <Field label="Documents (one per line format: Name|Description|URL)" required>
                    <textarea
                      className={`${inputClass} min-h-32 font-mono text-xs`}
                      value={recruitmentEditor.form.documentsText || ""}
                      onChange={(e) =>
                        setRecruitmentEditor((prev) => ({
                          ...prev,
                          form: { ...prev.form, documentsText: e.target.value },
                        }))
                      }
                      placeholder="Extension Notice|Official extension notification|#&#10;Detailed Advertisement|Complete vacancy details|#"
                    />
                  </Field>
                </div>
              </div>

              {/* Modal Action Buttons */}
              <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setRecruitmentEditor({ mode: null, index: null, form: null })}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={saveRecruitmentEditor}
                  disabled={isRecruitmentSaving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-sky-500 hover:bg-sky-600 text-white px-5 py-2 text-xs font-semibold transition disabled:opacity-50"
                >
                  {isRecruitmentSaving ? "Saving..." : "Save Recruitment Data"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ═══════════════════════════════════════════
  // TICKER NOTICES TAB
  // ═══════════════════════════════════════════
  const loadTickerNotices = async (showSpinner = true) => {
    if (showSpinner) setIsTickerLoading(true);
    try {
      const data = await fetchAllTickerNotices();
      setTickerNotices(data);
    } catch (err) {
      setMessage("Failed to load ticker notices.");
    } finally {
      if (showSpinner) setIsTickerLoading(false);
    }
  };

  const handleTickerSave = async () => {
    if (isTickerSaving) return;
    setIsTickerSaving(true);
    try {
      if (tickerEditor.editingId) {
        await updateTickerNotice(tickerEditor.editingId, { text: tickerEditor.text, link: tickerEditor.link });
        setMessage("Ticker notice updated successfully.");
      } else {
        await createTickerNotice({ text: tickerEditor.text, link: tickerEditor.link });
        setMessage("Ticker notice created successfully.");
      }
      // Close form first, then silently reload list
      setTickerEditor({ isAdding: false, editingId: null, text: "", link: "" });
      setIsTickerSaving(false);
      await loadTickerNotices(false); // silent reload — no loading spinner
    } catch (err) {
      setMessage("Failed to save ticker notice.");
      setIsTickerSaving(false);
    }
  };

  const initiateTickerDelete = (id) => {
    setConfirmDialog({
      isOpen: true,
      type: "ticker",
      item: { id }
    });
  };

  const executeTickerDelete = async () => {
    const id = confirmDialog.item?.id;
    if (!id) return;
    setConfirmDialog({ isOpen: false, item: null, type: null });
    try {
      await deleteTickerNotice(id);
      setMessage("Ticker notice deleted.");
      await loadTickerNotices(false); // silent reload
    } catch (err) {
      setMessage("Failed to delete ticker notice.");
    }
  };

  const handleTickerToggle = async (notice) => {
    const newActiveState = !notice.is_active;
    setTickerNotices(prev =>
      prev.map(n => n.id === notice.id ? { ...n, is_active: newActiveState } : n)
    );
    try {
      await updateTickerNotice(notice.id, { is_active: newActiveState });
      setMessage(`Notice ${newActiveState ? "shown on" : "hidden from"} website.`);
    } catch (err) {
      setTickerNotices(prev =>
        prev.map(n => n.id === notice.id ? { ...n, is_active: notice.is_active } : n)
      );
      setMessage("Failed to toggle notice.");
    }
  };

  // Auto-load when tab is activated
  useEffect(() => {
    if (activeTab === "ticker-notices") {
      loadTickerNotices(true); // with spinner on first load
    }
  }, [activeTab]);

  const renderTickerNoticesTab = () => {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Homepage Ticker Notices</h2>
            {/* <p className="text-sm text-slate-500 mt-1">Manage the scrolling ticker bar shown on the homepage. Maximum 3 notices recommended.</p> */}
          </div>
          {!tickerEditor.isAdding && !tickerEditor.editingId && (
            <button
              onClick={() => setTickerEditor({ isAdding: true, editingId: null, text: "", link: "" })}
              className="flex items-center gap-2 px-4 py-2.5 bg-sky-500 text-white font-semibold rounded-xl hover:bg-sky-600 transition shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add Notice
            </button>
          )}
        </div>

        {/* Add / Edit Form */}
        {(tickerEditor.isAdding || tickerEditor.editingId) && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 space-y-4 animate-in fade-in duration-200">
            <h3 className="font-semibold text-blue-900">
              {tickerEditor.editingId ? "Edit Ticker Notice" : "Add New Ticker Notice"}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notice Text *</label>
                <input
                  type="text"
                  disabled={isTickerSaving}
                  value={tickerEditor.text}
                  onChange={(e) => setTickerEditor(prev => ({ ...prev, text: e.target.value }))}
                  placeholder="e.g. Admission Open 2026-27 — Apply Now!"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition bg-white disabled:opacity-50 disabled:bg-slate-100"
                  maxLength={500}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Link (where to navigate on click)</label>
                <input
                  type="text"
                  disabled={isTickerSaving}
                  value={tickerEditor.link}
                  onChange={(e) => setTickerEditor(prev => ({ ...prev, link: e.target.value }))}
                  placeholder="e.g. /announcements/news or https://..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 transition bg-white disabled:opacity-50 disabled:bg-slate-100"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleTickerSave}
                disabled={!tickerEditor.text.trim() || isTickerSaving}
                className="flex items-center gap-2 px-5 py-2 bg-sky-500 text-white font-semibold rounded-xl hover:bg-sky-600 transition disabled:opacity-50"
              >
                {isTickerSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {isTickerSaving ? "Saving..." : (tickerEditor.editingId ? "Update" : "Save")}
              </button>
              <button
                onClick={() => setTickerEditor({ isAdding: false, editingId: null, text: "", link: "" })}
                disabled={isTickerSaving}
                className="px-5 py-2 border border-slate-300 text-slate-700 font-semibold rounded-xl hover:bg-slate-50 transition disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Notices List */}
        {isTickerLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="ml-3 text-slate-500">Loading ticker notices...</span>
          </div>
        ) : tickerNotices.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <Zap className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="text-lg font-bold text-slate-700">No Ticker Notices</h3>
            <p className="text-slate-500 text-sm mt-1">Add your first scrolling notice for the homepage.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tickerNotices.map((notice, idx) => (
              <div
                key={notice.id}
                className={`flex items-center gap-4 p-4 rounded-2xl border transition ${
                  notice.is_active
                    ? "bg-white border-slate-200 shadow-sm"
                    : "bg-slate-50 border-slate-100 opacity-60"
                }`}
              >
                {/* Order badge */}
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm shrink-0">
                  {idx + 1}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900 truncate">{notice.text}</p>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    Link: <span className="text-blue-600">{notice.link || "#"}</span>
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-3 shrink-0">
                  {/* Toggle switch */}
                  <button
                    onClick={() => handleTickerToggle(notice)}
                    title={notice.is_active ? "Hide from website" : "Show on website"}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none ${
                      notice.is_active ? "bg-green-500" : "bg-slate-300"
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-md transition-transform duration-300 ${
                        notice.is_active ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                  <span className={`text-xs font-semibold min-w-[24px] ${notice.is_active ? "text-green-600" : "text-slate-400"}`}>
                    {notice.is_active ? "ON" : "OFF"}
                  </span>

                  {/* Edit */}
                  <button
                    onClick={() => setTickerEditor({ isAdding: false, editingId: notice.id, text: notice.text, link: notice.link || "" })}
                    className="p-2 rounded-lg text-blue-600 bg-blue-50 hover:bg-blue-100 transition"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => initiateTickerDelete(notice.id)}
                    className="p-2 rounded-lg text-red-600 bg-red-50 hover:bg-red-100 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderSemesterRegistrationsTab = () => {
    const totalRegs = semRegData.length;
    const uniqueSchools = new Set(semRegData.map(r => r.school)).size;
    const uniqueProgrammes = new Set(semRegData.map(r => r.programme)).size;
    
    // last 7 days
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentRegs = semRegData.filter(r => new Date(r.registrationDate) >= sevenDaysAgo).length;

    const programmes = ['B.Tech', 'M.Tech', 'Ph.D', 'B.Sc', 'M.Sc', 'BA', 'MA', 'BBA', 'MBA', 'BA LLB', 'LLM'];
    const semesters = Array.from({ length: 10 }, (_, i) => i + 1);

    return (
      <div className="space-y-6 animate-fade-in">
        {/* Registration Control Panel */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Registration Control</h3>
              <p className="text-sm text-slate-500">Manage semester registration access for all schools</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`text-sm font-semibold ${regControl?.global?.active !== false ? 'text-green-600' : 'text-red-600'}`}>
                {regControl?.global?.active !== false ? '● Active' : '● Inactive'}
              </span>
              <button
                onClick={() => {
                  if (regControl?.global?.active !== false) {
                    const reason = prompt('Select reason:\\n1. Registration Closed\\n2. Not Started Yet\\n3. Under Maintenance\\n4. Other', '1');
                    const reasonMap = { '1': 'closed', '2': 'not_started', '3': 'maintenance', '4': 'other' };
                    const selectedReason = reasonMap[reason] || 'closed';
                    let customMsg = '';
                    if (selectedReason === 'other') {
                      customMsg = prompt('Enter custom message (max 100 chars):', '') || '';
                    }
                    setGlobalRegistration(false, selectedReason, customMsg);
                  } else {
                    setGlobalRegistration(true);
                  }
                  setRegControl(getFullRegistrationControl());
                }}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  regControl?.global?.active !== false
                    ? 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
                    : 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                }`}
              >
                {regControl?.global?.active !== false ? 'Turn Off All' : 'Turn On All'}
              </button>
            </div>
          </div>

          {/* Per-School Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {SCHOOLS_META.map(school => {
              const schoolState = regControl?.schools?.[school.code];
              const isActive = schoolState?.active !== false;
              return (
                <div key={school.code} className={`rounded-xl border p-3 flex items-center justify-between ${isActive ? 'border-green-200 bg-green-50/50' : 'border-red-200 bg-red-50/50'}`}>
                  <div>
                    <p className="text-sm font-bold text-slate-800">{school.shortName}</p>
                    <p className={`text-xs ${isActive ? 'text-green-600' : 'text-red-600'}`}>
                      {isActive ? 'Open' : (schoolState?.reason === 'other' ? schoolState?.customMessage?.slice(0, 20) + '...' : (REASON_OPTIONS?.find(r => r.value === schoolState?.reason)?.label || 'Closed'))}
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      if (isActive) {
                        const reason = prompt('Reason: 1=Closed 2=Not Started 3=Maintenance 4=Other', '1');
                        const reasonMap = { '1': 'closed', '2': 'not_started', '3': 'maintenance', '4': 'other' };
                        const selectedReason = reasonMap[reason] || 'closed';
                        let customMsg = '';
                        if (selectedReason === 'other') customMsg = prompt('Custom message (max 100 chars):', '') || '';
                        setSchoolRegistration(school.code, false, selectedReason, customMsg);
                      } else {
                        setSchoolRegistration(school.code, true);
                      }
                      setRegControl(getFullRegistrationControl());
                    }}
                    className={`w-10 h-6 rounded-full relative transition-colors ${isActive ? 'bg-green-500' : 'bg-slate-300'}`}
                  >
                    <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${isActive ? 'left-[18px]' : 'left-0.5'}`}></span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Semester Registrations</h2>
            <p className="text-sm text-slate-500">Manage and view student semester registrations.</p>
          </div>
          <button
            onClick={() => setSemRegFilters({ ...semRegFilters })}
            className="flex items-center gap-2 rounded-xl bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 transition"
          >
            <RotateCcw className={`h-4 w-4 ${semRegLoading ? "animate-spin" : ""}`} />
            Refresh Data
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Registrations", value: totalRegs, icon: ClipboardList, color: "text-blue-600", bg: "bg-blue-50" },
            { label: "Recent (7 Days)", value: recentRegs, icon: Activity, color: "text-emerald-600", bg: "bg-emerald-50" },
            { label: "Schools Involved", value: uniqueSchools, icon: School, color: "text-purple-600", bg: "bg-purple-50" },
            { label: "Programmes", value: uniqueProgrammes, icon: FileText, color: "text-amber-600", bg: "bg-amber-50" }
          ].map((stat, idx) => {
            const StatIcon = stat.icon;
            return (
              <div key={idx} className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${stat.bg} ${stat.color}`}>
                  <StatIcon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-slate-800">{stat.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <FilterBar
          searchValue={semRegFilters.search}
          onSearchChange={(val) => setSemRegFilters(prev => ({ ...prev, search: val }))}
          searchPlaceholder="Search by name, roll no, or email..."
          onClear={() => setSemRegFilters({ school: "all", programme: "all", semester: "all", search: "" })}
        >
          <select
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
            value={semRegFilters.school}
            onChange={(e) => setSemRegFilters(prev => ({ ...prev, school: e.target.value }))}
          >
            <option value="all">All Schools</option>
            {SCHOOLS_META.map(school => (
              <option key={school.code} value={school.code}>{school.name}</option>
            ))}
          </select>
          <select
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
            value={semRegFilters.programme}
            onChange={(e) => setSemRegFilters(prev => ({ ...prev, programme: e.target.value }))}
          >
            <option value="all">All Programmes</option>
            {programmes.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-700"
            value={semRegFilters.semester}
            onChange={(e) => setSemRegFilters(prev => ({ ...prev, semester: e.target.value }))}
          >
            <option value="all">All Semesters</option>
            {semesters.map(s => <option key={s} value={s}>Semester {s}</option>)}
          </select>
        </FilterBar>

        {/* Content */}
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          {semRegLoading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <p className="text-sm font-medium text-slate-500">Loading registrations...</p>
              </div>
            </div>
          ) : semRegError ? (
            <div className="flex h-64 items-center justify-center p-6 text-center">
              <div className="rounded-xl bg-rose-50 p-4 text-rose-600">
                <AlertTriangle className="mx-auto mb-2 h-6 w-6" />
                <p className="font-semibold">{semRegError}</p>
              </div>
            </div>
          ) : semRegData.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center p-6 text-center text-slate-500">
              <ClipboardList className="mb-4 h-12 w-12 text-slate-300" />
              <p className="text-lg font-medium text-slate-600">No Registrations Found</p>
              <p className="text-sm">Adjust your filters or try a different search query.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Student</th>
                    <th className="px-6 py-4 font-semibold">Program & Sem</th>
                    <th className="px-6 py-4 font-semibold">School</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {semRegData.map((reg) => (
                    <React.Fragment key={reg.id}>
                      <tr 
                        className={`hover:bg-slate-50 transition-colors cursor-pointer ${semRegExpanded === reg.id ? 'bg-blue-50/50' : ''}`}
                        onClick={() => setSemRegExpanded(semRegExpanded === reg.id ? null : reg.id)}
                      >
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-900">{reg.studentName}</div>
                          <div className="text-xs text-slate-500">{reg.rollNumber}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-800">{reg.programme} - {reg.specialisation}</div>
                          <div className="text-xs text-slate-500">Semester {reg.semester} (Year {reg.year})</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-slate-800 max-w-[200px] truncate" title={reg.schoolName || reg.school}>
                            {reg.school}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-slate-500">
                          {new Date(reg.registrationDate).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
                            reg.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                            reg.status === 'rejected' ? 'bg-rose-100 text-rose-700' :
                            'bg-amber-100 text-amber-700'
                          }`}>
                            {reg.status || 'Pending'}
                          </span>
                        </td>
                      </tr>
                      {semRegExpanded === reg.id && (
                        <tr>
                          <td colSpan={5} className="bg-slate-50/80 px-6 py-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                              <div className="space-y-2">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200 pb-1">Contact Info</h4>
                                <p className="text-sm"><span className="font-medium text-slate-700">Email:</span> {reg.email}</p>
                                <p className="text-sm"><span className="font-medium text-slate-700">Mobile:</span> {reg.mobile}</p>
                              </div>
                              <div className="space-y-2">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200 pb-1">Personal Details</h4>
                                <p className="text-sm"><span className="font-medium text-slate-700">Gender:</span> {reg.gender}</p>
                                <p className="text-sm"><span className="font-medium text-slate-700">Category:</span> {reg.category}</p>
                                <p className="text-sm"><span className="font-medium text-slate-700">Aadhar:</span> {reg.aadharNumber}</p>
                              </div>
                              <div className="space-y-2 lg:col-span-1 md:col-span-2">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-200 pb-1">Documents</h4>
                                <div className="flex gap-4 mt-2">
                                  {reg.photoUrl ? (
                                    <a 
                                      href={parseDriveLink(reg.photoUrl)} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="flex flex-col items-center gap-1 p-2 border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
                                      onClick={e => e.stopPropagation()}
                                    >
                                      <Images className="w-6 h-6 text-slate-400" />
                                      <span className="text-xs font-medium text-slate-600">View Photo</span>
                                    </a>
                                  ) : (
                                    <span className="text-xs text-slate-400 italic">No Photo</span>
                                  )}
                                  {reg.signatureUrl ? (
                                    <a 
                                      href={parseDriveLink(reg.signatureUrl)} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="flex flex-col items-center gap-1 p-2 border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
                                      onClick={e => e.stopPropagation()}
                                    >
                                      <FileText className="w-6 h-6 text-slate-400" />
                                      <span className="text-xs font-medium text-slate-600">View Signature</span>
                                    </a>
                                  ) : (
                                    <span className="text-xs text-slate-400 italic">No Signature</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ── Email System Tab ──
  const handleDispatchAllPending = async () => {
    const pending = mailQueue.filter((item) => item.status === "pending-backend");
    if (!pending.length) {
      setMessage("No pending emails to dispatch.");
      return;
    }

    setIsDispatchingMailQueue(true);
    setMessage(`Dispatching ${pending.length} email(s)... This may take a moment.`);

    try {
      const result = await dispatchCredentialEmails(
        pending.map((item) => ({
          id: item.id,
          to: item.to,
          subject: item.subject || "GBU Faculty Portal Credentials",
          payload: item.payload || {},
        }))
      );

      // Update queue items with results
      const resultMap = {};
      (result.items || []).forEach((r) => {
        resultMap[r.id] = r;
      });

      setMailQueue((prev) =>
        prev.map((item) => {
          const res = resultMap[item.id];
          if (res) {
            return {
              ...item,
              status: res.status === "sent" ? "sent" : res.status === "not-configured" ? "not-configured" : "failed",
              messageId: res.messageId || "",
              error: res.error || "",
              dispatchedAt: new Date().toISOString(),
            };
          }
          return item;
        })
      );

      const { sent = 0, failed = 0, notConfigured = 0 } = result.summary || {};
      if (notConfigured > 0) {
        setMessage(`SMTP not configured. ${notConfigured} email(s) could not be sent. Configure SMTP settings on the server.`);
      } else if (failed > 0) {
        setMessage(`Dispatched: ${sent} sent, ${failed} failed. Check the queue for details.`);
      } else {
        setMessage(`All ${sent} email(s) dispatched successfully!`);
      }
    } catch (error) {
      setMessage(`Dispatch failed: ${error.message || "Unknown error"}`);
    } finally {
      setIsDispatchingMailQueue(false);
    }
  };

  const handleClearMailQueue = (filter) => {
    if (filter === "all") {
      setMailQueue([]);
      setMessage("Mail queue cleared.");
    } else if (filter === "sent") {
      setMailQueue((prev) => prev.filter((item) => item.status !== "sent"));
      setMessage("Sent emails cleared from queue.");
    } else if (filter === "failed") {
      setMailQueue((prev) => prev.filter((item) => item.status !== "failed"));
      setMessage("Failed emails cleared from queue.");
    }
  };

  const handleRetryFailed = async () => {
    // Reset failed items to pending so they can be dispatched again
    setMailQueue((prev) =>
      prev.map((item) =>
        item.status === "failed" ? { ...item, status: "pending-backend", error: "", dispatchedAt: "" } : item
      )
    );
    setMessage("Failed emails reset to pending. Click 'Dispatch All' to retry.");
  };

  const renderEmailSystemTab = () => {
    const pending = mailQueue.filter((item) => item.status === "pending-backend");
    const sent = mailQueue.filter((item) => item.status === "sent");
    const failed = mailQueue.filter((item) => item.status === "failed");
    const notConfigured = mailQueue.filter((item) => item.status === "not-configured");

    const stats = [
      { label: "Total in Queue", value: mailQueue.length, icon: Mail, color: "text-slate-600", bg: "bg-slate-100" },
      { label: "Pending", value: pending.length, icon: Clock3, color: "text-amber-600", bg: "bg-amber-100" },
      { label: "Sent", value: sent.length, icon: CheckCircle, color: "text-emerald-600", bg: "bg-emerald-100" },
      { label: "Failed", value: failed.length, icon: XCircle, color: "text-red-600", bg: "bg-red-100" },
    ];

    return (
      <section className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Email System</h2>
            {/* <p className="text-xs text-slate-500 mt-1">
              Manage credential email dispatch queue. Emails are queued when faculty accounts are created.
            </p> */}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {failed.length > 0 && (
              <button
                onClick={handleRetryFailed}
                disabled={isDispatchingMailQueue}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-700 bg-amber-100 hover:bg-amber-200 rounded-xl transition-colors disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Retry Failed ({failed.length})
              </button>
            )}
            <button
              onClick={handleDispatchAllPending}
              disabled={isDispatchingMailQueue || pending.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-sky-500 hover:bg-sky-600 rounded-xl transition-colors disabled:opacity-50 shadow-sm"
            >
              {isDispatchingMailQueue ? (
                <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Dispatching...</>
              ) : (
                <><Send className="w-3.5 h-3.5" /> Dispatch All ({pending.length})</>
              )}
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${stat.bg}`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                  <p className="text-[11px] text-slate-500 font-medium">{stat.label}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* SMTP Status */}
        {notConfigured.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-800">SMTP Not Configured</p>
              <p className="text-xs text-amber-700 mt-1">
                {notConfigured.length} email(s) could not be sent because SMTP is not configured on the server.
                Set <code className="bg-amber-100 px-1 rounded text-[11px]">SMTP_HOST</code>,{" "}
                <code className="bg-amber-100 px-1 rounded text-[11px]">SMTP_USER</code>, and{" "}
                <code className="bg-amber-100 px-1 rounded text-[11px]">SMTP_PASS</code> environment variables.
              </p>
            </div>
          </div>
        )}

        {/* Clear Actions */}
        {mailQueue.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-slate-500 font-medium">Clear:</span>
            {sent.length > 0 && (
              <button
                onClick={() => handleClearMailQueue("sent")}
                className="text-xs text-emerald-600 hover:text-emerald-700 font-semibold hover:underline"
              >
                Sent ({sent.length})
              </button>
            )}
            {failed.length > 0 && (
              <button
                onClick={() => handleClearMailQueue("failed")}
                className="text-xs text-red-600 hover:text-red-700 font-semibold hover:underline"
              >
                Failed ({failed.length})
              </button>
            )}
            <button
              onClick={() => handleClearMailQueue("all")}
              className="text-xs text-slate-600 hover:text-slate-700 font-semibold hover:underline"
            >
              All ({mailQueue.length})
            </button>
          </div>
        )}

        {/* Queue Table */}
        {mailQueue.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
            <Mail className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-800">No Emails in Queue</h3>
            <p className="text-sm text-slate-500 mt-1">
              Emails are automatically queued when faculty accounts are created via bulk upload or individual creation.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-50 text-slate-600 font-bold uppercase tracking-wider sticky top-0">
                  <tr>
                    <th className="px-4 py-3 w-10">#</th>
                    <th className="px-4 py-3">Recipient</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {mailQueue.map((item, idx) => {
                    const statusConfig = {
                      "pending-backend": { label: "Pending", icon: Clock3, color: "text-amber-600 bg-amber-100" },
                      "sent": { label: "Sent", icon: CheckCircle, color: "text-emerald-600 bg-emerald-100" },
                      "failed": { label: "Failed", icon: XCircle, color: "text-red-600 bg-red-100" },
                      "not-configured": { label: "No SMTP", icon: AlertCircle, color: "text-amber-600 bg-amber-100" },
                    };
                    const sc = statusConfig[item.status] || statusConfig["pending-backend"];
                    const StatusIcon = sc.icon;

                    return (
                      <tr key={item.id || idx} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-4 py-3 text-slate-400 font-mono">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-slate-800">{item.to || "—"}</span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 truncate max-w-[200px]">
                          {item.subject || "GBU Faculty Portal Credentials"}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-bold ${sc.color}`}>
                            <StatusIcon className="w-3 h-3" />
                            {sc.label}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-500 truncate max-w-[200px]">
                          {item.error || item.messageId || (item.dispatchedAt ? `Dispatched ${new Date(item.dispatchedAt).toLocaleString()}` : "Queued")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    );
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-slate-50 p-2 md:p-4">
      <div className="flex h-full w-full flex-col gap-6 lg:flex-row">
        <aside className="lg:h-full lg:w-72 min-w-[280px] lg:shrink-0 lg:self-start">
          <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Admin Navigation</h2>

            <div className="mt-3 flex-1 space-y-2 overflow-y-auto px-1 py-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <div key={tab.id} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition-all ${
                        isActive ? "bg-sky-50 text-sky-700 font-semibold shadow-sm ring-1 ring-sky-500/50" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <Icon className={`h-4 w-4 ${isActive ? "text-sky-600" : "text-slate-400"}`} />
                      {tab.label}
                    </button>

                    {tab.id === "school" && isActive && selectedSchoolId && (
                      <div className="relative ml-2 mt-2 space-y-2 pl-5">
                        <div className="pointer-events-none absolute bottom-2 left-1 top-2 w-1 rounded-full bg-gradient-to-b from-blue-200 via-indigo-200 to-sky-200" />
                        {schoolContentTabs.map((subTab) => {
                          const SubIcon = subTab.icon;
                          const isSubActive = activeSchoolSubTab === subTab.id;
                          return (
                            <button
                              key={subTab.id}
                              type="button"
                              onClick={() => setActiveSchoolSubTab(subTab.id)}
                              className={`group relative flex w-full items-center gap-2 rounded-2xl border px-3 py-2.5 text-left text-xs font-semibold transition-all duration-200 ${
                                isSubActive
                                  ? "border-blue-400 bg-blue-50 text-slate-900 shadow-sm"
                                  : "border-transparent bg-slate-50/70 text-slate-600 hover:border-slate-200 hover:bg-white hover:text-slate-900"
                              }`}
                            >
                              <span
                                className={`absolute -left-[18px] h-2.5 w-2.5 rounded-full ring-4 ring-white transition ${
                                  isSubActive ? "bg-blue-500" : "bg-slate-300 group-hover:bg-slate-400"
                                }`}
                              />
                              <SubIcon className={`h-3.5 w-3.5 ${isSubActive ? "text-blue-600" : "text-slate-500"}`} />
                              {subTab.label}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {tab.id === "announcements" && isActive && (
                      <div className="relative ml-2 mt-2 space-y-2 pl-5">
                        <div className="pointer-events-none absolute bottom-2 left-1 top-2 w-1 rounded-full bg-gradient-to-b from-blue-200 via-indigo-200 to-sky-200" />
                        {[
                          { id: "notices", label: "Notices", icon: Bell },
                          { id: "news", label: "News", icon: Newspaper },
                          { id: "events", label: "Events", icon: CalendarDays },
                          { id: "newsletters", label: "Newsletters", icon: Newspaper },
                          { id: "gallery", label: "Event Gallery", icon: Images },
                          { id: "approvals", label: "Approval Queue", icon: Clock, badge: pendingApprovalCount },
                        ].map((subTab) => {
                          const SubIcon = subTab.icon;
                          const isSubActive = activeSchoolSubTab === subTab.id;
                          return (
                            <button
                              key={subTab.id}
                              type="button"
                              onClick={() => setActiveSchoolSubTab(subTab.id)}
                              className={`group relative flex w-full items-center gap-2 rounded-2xl border px-3 py-2.5 text-left text-xs font-semibold transition-all duration-200 ${
                                isSubActive
                                  ? "border-blue-400 bg-blue-50 text-slate-900 shadow-sm"
                                  : "border-transparent bg-slate-50/70 text-slate-600 hover:border-slate-200 hover:bg-white hover:text-slate-900"
                              }`}
                            >
                              <span
                                className={`absolute -left-[18px] h-2.5 w-2.5 rounded-full ring-4 ring-white transition ${
                                  isSubActive ? "bg-blue-500" : "bg-slate-300 group-hover:bg-slate-400"
                                }`}
                              />
                              <SubIcon className={`h-3.5 w-3.5 ${isSubActive ? "text-blue-600" : "text-slate-500"}`} />
                              {subTab.label}
                              {subTab.badge > 0 && (
                                <span className="ml-auto rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                  {subTab.badge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="mt-2 space-y-2">
                <button
                  onClick={exportBackup}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition-all hover:bg-slate-50 hover:border-slate-300"
                >
                  <Download className="h-4 w-4 text-slate-500" /> Export DB Backup
                </button>
                {/* <button
                  onClick={() => backupInputRef.current?.click()}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <Upload className="h-4 w-4" /> Import Backup
                </button> */}
                <input
                  ref={backupInputRef}
                  type="file"
                  accept="application/json"
                  onChange={importBackup}
                  className="hidden"
                />
                <button
                  onClick={saveAll}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 px-3 py-2.5 text-sm font-semibold text-white shadow-md shadow-sky-500/20 transition-all hover:from-sky-400 hover:to-sky-500 hover:shadow-sky-500/30 hover:-translate-y-0.5"
                >
                  <Save className="h-4 w-4" /> Save All
                </button>
                {/* <button
                  onClick={resetAll}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <RotateCcw className="h-4 w-4" /> Reset
                </button> */}
                <button
                  onClick={() => {
                    logoutPortalSession();
                    navigate("/login", { replace: true });
                  }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100"
                >
                  <LogOut className="h-4 w-4" /> Logout
                </button>
              </div>
            </div>
          </div>
        </aside>

        <main className="flex-1 min-w-0 space-y-6 lg:w-[80%] lg:h-full lg:overflow-y-auto custom-scrollbar lg:pr-4 lg:pb-8">
          {activeTab === "overview" && (
            <section className="space-y-6">
              <section className={cardClass}>
                <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">Admin Dashboard</h1>
                {/* <p className="mt-1 text-sm text-slate-600">
                  Manage your school data, faculty profiles, and user accounts all in one place.
                </p> */}
              </section>

              <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {summary.map((item) => (
                  <div key={item.label} className={cardClass}>
                    <p className="text-xs uppercase tracking-wide text-slate-500">{item.label}</p>
                    <p className="mt-2 text-2xl font-bold text-slate-900">{item.value}</p>
                  </div>
                ))}
              </section>

              <div className={cardClass}>
                <h2 className="mb-4 text-lg font-semibold text-slate-900">What You Can Control</h2>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="mb-2 inline-flex rounded-lg bg-blue-100 p-2 text-blue-700"><KeyRound className="h-4 w-4" /></div>
                    <p className="font-semibold text-slate-900">User Management</p>
                    <p className="mt-1 text-sm text-slate-600">Generate login IDs/passwords for admin, school, and faculty users.</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="mb-2 inline-flex rounded-lg bg-green-100 p-2 text-green-700"><Users className="h-4 w-4" /></div>
                    <p className="font-semibold text-slate-900">Faculty Management</p>
                    <p className="mt-1 text-sm text-slate-600">Create and update faculty profiles directly from admin panel.</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="mb-2 inline-flex rounded-lg bg-indigo-100 p-2 text-indigo-700"><School className="h-4 w-4" /></div>
                    <p className="font-semibold text-slate-900">School Content</p>
                    <p className="mt-1 text-sm text-slate-600">Manage events, news, notices, newsletters, and gallery data.</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="mb-2 inline-flex rounded-lg bg-orange-100 p-2 text-orange-700"><FileText className="h-4 w-4" /></div>
                    <p className="font-semibold text-slate-900">Tender Management</p>
                    <p className="mt-1 text-sm text-slate-600">Create tenders with full fields and auto archive after closing date + 1 day.</p>
                  </div>
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="mb-2 inline-flex rounded-lg bg-violet-100 p-2 text-violet-700"><BriefcaseBusiness className="h-4 w-4" /></div>
                    <p className="font-semibold text-slate-900">Recruitment Management</p>
                    <p className="mt-1 text-sm text-slate-600">Update recruitment categories, tabs, archived years, and documents for the public page.</p>
                  </div>
                </div>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div className={cardClass}>
                  <div className="mb-3 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                    <h3 className="text-base font-semibold text-slate-900">System Health Checks</h3>
                  </div>
                  <div className="space-y-2">
                    {healthChecks.map((item) => (
                      <div key={item.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-medium text-slate-800">{item.title}</p>
                          <span
                            className={`rounded-full px-2 py-1 text-xs font-semibold ${
                              item.status === "warning"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {item.value}
                          </span>
                        </div>
                        {item.detail ? <p className="mt-1 text-xs text-slate-500">{item.detail}</p> : null}
                      </div>
                    ))}
                  </div>
                </div>

                <div className={cardClass}>
                  <div className="mb-3 flex items-center gap-2">
                    <Activity className="h-4 w-4 text-blue-600" />
                    <h3 className="text-base font-semibold text-slate-900">Recent Activity</h3>
                  </div>
                  {activityLog.length ? (
                    <div className="max-h-[260px] space-y-2 overflow-y-auto pr-1">
                      {activityLog.map((log) => (
                        <div key={log.id} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                          <p className="text-sm font-medium text-slate-800">{log.action}</p>
                          <p className="mt-1 text-xs text-slate-500">{new Date(log.time).toLocaleString()}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
                      No recent activity yet. Actions will appear here.
                    </p>
                  )}
                </div>
              </div>

              {/* Single source of truth for the figures shown across the
                  homepage, About, Admissions and Campus Life pages. */}
              <UniversityStatsManager onMessage={setMessage} />
            </section>
          )}

          {activeTab === "accounts" && renderAccountsTab()}
          {activeTab === "faculty" && renderFacultyTab()}
          {activeTab === "faculty-requests" && renderFacultyRequestsTab()}
          {activeTab === "school" && renderSchoolTab()}
          {activeTab === "announcements" && renderAnnouncementsTab()}
          {activeTab === "nss" && renderNssTab()}
          {activeTab === "ncc" && renderNccTab()}
          {activeTab === "tenders" && renderTendersTab()}
          {activeTab === "recruitment" && renderRecruitmentTab()}
          {activeTab === "bookings" && renderBookingsTab()}
          {activeTab === "itcell" && renderItcellTab()}
          {activeTab === "ticker-notices" && renderTickerNoticesTab()}
          {activeTab === "visitors" &&
            (schoolsList.some((s) => s.code === VISITORS_SCHOOL_CODE) ? (
              <VisitorsManager content={schoolsList.find((s) => s.code === VISITORS_SCHOOL_CODE)?.content || {}} onSave={saveVisitors} />
            ) : (
              <div className={`${cardClass} py-12 text-center text-sm text-slate-500`}>
                {isSchoolsLoading ? "Loading..." : "The university record (GBU) was not found. Reload the page to try again."}
              </div>
            ))}
          {activeTab === "campus-clubs" && <CampusClubsManager onMessage={setMessage} />}
          {activeTab === "emailSystem" && renderEmailSystemTab()}
          {activeTab === "subscribers" && <SubscribersTab />}
          {activeTab === "analytics" && <AnalyticsTab />}
          {activeTab === "grievances" && (
            <GrievanceAdminTab />
          )}
          {/* {activeTab === "semester-registrations" && renderSemesterRegistrationsTab()} */}
        </main>
      </div>

      {/* Bulk Upload Progress Overlay */}
      {uploadState.isUploading && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 transition-opacity duration-300">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col transform transition-all duration-300 scale-100">
            <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-6 text-white text-center relative overflow-hidden">
              <div className="absolute inset-0 bg-white/10 opacity-20 transform -skew-x-12 -translate-x-full animate-[pulse_2s_infinite]"></div>
              <Loader2 className="w-12 h-12 mx-auto animate-spin mb-4 text-white/90" />
              <h2 className="text-2xl font-bold tracking-tight">Uploading Faculty Data</h2>
              <p className="text-indigo-100 text-sm mt-1.5 font-medium tracking-wide">Please do not refresh or close this page</p>
            </div>
            
            <div className="p-7">
              <div className="mb-3 flex justify-between items-end">
                <span className="text-sm font-bold text-slate-700 uppercase tracking-wider">Progress</span>
                <span className="text-lg font-black text-indigo-600">
                  {Math.round((uploadState.progress / Math.max(1, uploadState.total)) * 100)}%
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-4 mb-6 overflow-hidden relative shadow-inner">
                <div 
                  className="bg-indigo-600 h-4 rounded-full transition-all duration-500 ease-out relative" 
                  style={{ width: `${Math.round((uploadState.progress / Math.max(1, uploadState.total)) * 100)}%` }}
                >
                  <div className="absolute top-0 bottom-0 left-0 right-0 overflow-hidden rounded-full">
                    <div className="absolute top-0 bottom-0 w-[50%] bg-gradient-to-r from-transparent via-white/30 to-transparent -translate-x-full animate-[pulse_1.5s_ease-in-out_infinite]" />
                  </div>
                </div>
              </div>
              
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500 font-medium">Processing:</span>
                  <span className="font-bold text-slate-800 truncate max-w-[200px]" title={uploadState.currentName}>
                    {uploadState.currentName || "Starting..."}
                  </span>
                </div>
                <div className="h-px bg-slate-200/60 w-full" />
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500 font-medium">Rows Completed:</span>
                  <span className="font-bold text-slate-700 bg-slate-200/50 px-2.5 py-0.5 rounded-md">{uploadState.progress} / {uploadState.total}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-500 font-medium">Successful:</span>
                  <span className="font-bold text-emerald-600 bg-emerald-50 px-2.5 py-0.5 rounded-md">{uploadState.successCount}</span>
                </div>
                {uploadState.failedCount > 0 && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-slate-500 font-medium">Failed:</span>
                    <span className="font-bold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-md">{uploadState.failedCount}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmModal.isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 transition-opacity duration-300">
          <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col p-7 border border-slate-100 transform transition-all duration-300 scale-100">
            <div className="flex items-center gap-4 mb-5 text-rose-600">
              <div className="p-3 bg-rose-50 rounded-2xl">
                <AlertTriangle className="h-7 w-7" />
              </div>
              <h2 className="text-xl font-bold text-slate-900 leading-tight">{confirmModal.title}</h2>
            </div>
            <p className="text-slate-600 font-medium mb-8 leading-relaxed">
              {confirmModal.message}
            </p>
            <div className="flex justify-end gap-3 mt-auto">
              <button
                type="button"
                onClick={() => setConfirmModal({ isOpen: false, title: "", message: "", onConfirm: null })}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmModal.onConfirm}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-lg shadow-rose-200/50 transition-colors"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {message && (() => {
        const isError = String(message).toLowerCase().includes("fail") || 
                        String(message).toLowerCase().includes("error") || 
                        String(message).toLowerCase().includes("decline") ||
                        String(message).toLowerCase().includes("invalid");
        return (
          <div className={`fixed top-4 right-4 z-[9999] max-w-sm w-full bg-white/95 backdrop-blur-md border ${isError ? "border-rose-200 bg-rose-50/90" : "border-emerald-200 bg-emerald-50/90"} shadow-2xl rounded-2xl p-4 flex items-start gap-3 animate-toast-in`}>
            <div className={`rounded-full p-1.5 flex-shrink-0 ${isError ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
              {isError ? <AlertTriangle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-900">{isError ? "Operation Failed" : "Success"}</p>
              <p className="text-xs font-medium text-slate-600 mt-0.5 leading-relaxed">{message}</p>
            </div>
            <button
              type="button"
              onClick={() => setMessage("")}
              className="text-slate-400 hover:text-slate-600 rounded-lg p-1 transition flex-shrink-0"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })()}

      <ConfirmModal
        isOpen={confirmDialog.isOpen}
        title={confirmDialog.type === "ticker" ? "Delete Ticker Notice" : "Confirm Action"}
        message="Are you sure you want to delete this notice? This action cannot be undone."
        onConfirm={executeTickerDelete}
        onCancel={() => setConfirmDialog({ isOpen: false, item: null, type: null })}
      />
    </div>
  );
};

export default AdminDashboard;

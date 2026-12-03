import { parseImageUrl } from "../../utils/imageUtils";
import { SCHOOLS_META } from "../../Data/schoolsMeta";
import { isClubVisible } from "../clubs/clubModel";

/* Helpers for the Clubs & Societies page (/campus-life/clubs-societies). */

// Filter buttons always shown on the page; other categories in use are added after these.
export const FILTER_CATEGORIES = ["Cultural", "Technical", "Literary", "Environmental", "Wellness", "Sports", "Social", "Media"];

export const DEFAULT_CLUB_BANNER = "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800";

// Site assets (/assets/...) load as they are; uploads and Drive links go through parseImageUrl.
export const clubBannerSrc = (url, width = 800) => {
  if (!url) return DEFAULT_CLUB_BANNER;
  return url.startsWith("/") && !url.startsWith("/uploads/") ? url : parseImageUrl(url, width);
};

// The tag on each card: the school's code, or "University".
export const clubOwnerLabel = (club) => (club.level === "school" && club.schoolCode ? club.schoolCode : "University");

const ACADEMIC_SCHOOL_CODES = new Set(SCHOOLS_META.map((school) => school.code));

// Visible clubs of the academic schools (schools.content.clubs), tagged with their school.
export const schoolClubsFrom = (schools = []) =>
  schools
    .filter((school) => ACADEMIC_SCHOOL_CODES.has(String(school.code || "").toUpperCase()))
    .flatMap((school) =>
      (Array.isArray(school.content?.clubs) ? school.content.clubs : [])
        .filter((club) => isClubVisible(club) && club?.name)
        .map((club) => ({ ...club, level: "school", schoolCode: String(school.code).toUpperCase(), fromSchool: true })),
    );

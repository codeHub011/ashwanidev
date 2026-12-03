import React, { useCallback, useEffect, useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { secondaryButton } from "../clubs/clubUi";
import ClubManager from "../clubs/manage/ClubManager";
import { SCHOOLS_META } from "../../Data/schoolsMeta";
import { fetchAllCampusClubs, saveCampusClubs } from "../../services/campusClubsService";

const OWNER_SCHOOLS = SCHOOLS_META.map(({ code, name }) => ({ code, name }));

const apiError = (error, fallback) => {
  const data = error?.response?.data;
  return data?.errors?.[0]?.message || data?.message || fallback;
};

/**
 * Admin dashboard > Campus Clubs: the clubs on /campus-life/clubs-societies, with the
 * same fields and editor as a school's clubs. NSS and NCC on that page are not managed here,
 * and each school's own clubs stay in that school's Clubs tab.
 * onMessage(text) shows the dashboard's status message.
 */
const CampusClubsManager = ({ onMessage = () => {} }) => {
  const [clubs, setClubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      setClubs(await fetchAllCampusClubs());
    } catch (error) {
      setLoadError(apiError(error, "Failed to load clubs."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveClubs = async (next) => {
    try {
      setClubs(await saveCampusClubs(next));
      return true;
    } catch (error) {
      onMessage(apiError(error, "Could not save the clubs. Please try again."));
      return false;
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">Campus Clubs & Societies</h2>
          <p className="mt-1 text-sm text-slate-500">Each school's own clubs also appear on the page; edit those from that school's Clubs tab.</p>
        </div>
        <a href="/campus-life/clubs-societies" target="_blank" rel="noopener noreferrer" className={secondaryButton}>
          <ExternalLink className="h-4 w-4" /> View Page
        </a>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-14 text-sm text-slate-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading clubs...
        </div>
      ) : loadError ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-6 py-10 text-center text-sm text-rose-700">
          {loadError}
          <button type="button" className={secondaryButton} onClick={load}>
            Try again
          </button>
        </div>
      ) : (
        <ClubManager clubs={clubs} schoolCode="GBU" ownerSchools={OWNER_SCHOOLS} onSaveClubs={saveClubs} onMessage={onMessage} />
      )}
    </div>
  );
};

export default CampusClubsManager;

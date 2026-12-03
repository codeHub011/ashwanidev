import axios from "axios";
import { apiBaseUrl } from "../config/apiConfig";
import apiClient from "./apiClient";

/* Clubs on the Clubs & Societies page (NSS and NCC are not part of this list). */

const publicClient = axios.create({
  baseURL: apiBaseUrl,
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

/* ── Public ── */
export const fetchCampusClubs = async () => {
  const res = await publicClient.get("/campus-clubs");
  return res.data?.data || [];
};

/* ── Admin ── */
export const fetchAllCampusClubs = async () => {
  const res = await apiClient.get("/admin/campus-clubs");
  return res.data?.data || [];
};

// Stores the whole list, in display order, like a school's clubs. Returns the stored list.
export const saveCampusClubs = async (clubs) => {
  const res = await apiClient.put("/admin/campus-clubs", { clubs });
  return res.data?.data || [];
};

// DESK API: sign-in and attendance calls. Passwords are checked by Supabase, never in this code.
import { CONFIG } from "../config.js";
import { DESK } from "./desk-config.js";

let client = null;

export const isConfigured = () =>
  !CONFIG.SUPABASE_URL.startsWith("YOUR_") && !CONFIG.SUPABASE_ANON_KEY.startsWith("YOUR_");

export function init() {
  client = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
}

export async function hasSession() {
  const { data } = await client.auth.getSession();
  return Boolean(data.session);
}

// "admin" -> admin@patln.example.com
export async function signIn(userId, password) {
  const email = userId.includes("@") ? userId : `${userId.toLowerCase()}@${DESK.EMAIL_DOMAIN}`;
  const { error } = await client.auth.signInWithPassword({ email, password });
  return error ? { ok: false, message: error.message } : { ok: true };
}

export async function signOut() {
  await client.auth.signOut();
}

export async function fetchRoster() {
  const { data, error } = await client
    .from("bookings")
    .select("id, name, phone, attended_at, slot:slots(starts_at, ends_at)");
  if (error) throw error;
  return data.sort((a, b) => a.slot.starts_at.localeCompare(b.slot.starts_at));
}

// present = true stamps the arrival time, false clears it. Returns true if saved.
export async function setAttendance(id, present) {
  const { data, error } = await client
    .from("bookings")
    .update({ attended_at: present ? new Date().toISOString() : null })
    .eq("id", id)
    .select("id");
  return !error && Boolean(data && data.length);
}

export function subscribe(onChange) {
  client
    .channel("desk-live")
    .on("postgres_changes", { event: "*", schema: "public", table: "bookings" }, onChange)
    .subscribe();
}

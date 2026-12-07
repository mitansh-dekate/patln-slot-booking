// API: every call to Supabase lives here. Nothing else in the site talks to the database.
import { CONFIG } from "./config.js";

let client = null;

export const isConfigured = () =>
  !CONFIG.SUPABASE_URL.startsWith("YOUR_") && !CONFIG.SUPABASE_ANON_KEY.startsWith("YOUR_");

export function init() {
  client = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
}

export async function fetchSlots() {
  const { data, error } = await client.from("r2_slots").select("*").order("id");
  if (error) throw error;
  return data;
}

// Returns { ok: true } or { ok: false, error: "slot_taken" | "already_booked" | "missing_fields" | "invalid_phone" | "network" }
export async function bookSlot(slotId, v) {
  const { data, error } = await client.rpc("r2_book_slot", {
    p_slot_id: slotId,
    p_name: v.name,
    p_phone: v.phone,
  });
  if (error || !data) return { ok: false, error: "network" };
  return data;
}

// Calls onChange whenever any slot changes (someone else booked).
export function subscribe(onChange) {
  client
    .channel("r2-slots-live")
    .on("postgres_changes", { event: "*", schema: "public", table: "r2_slots" }, onChange)
    .subscribe();
}

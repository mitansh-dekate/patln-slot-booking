// PAGE: static parts of the page (event date, first slot, setup warning).
import { $, fmtTime } from "../utils.js";

export function setEventDate(text) {
  $("eventDate").textContent = text;
}

export function setFirstSlot(slot) {
  if (slot) $("startTime").textContent = fmtTime(slot.starts_at);
}

export function showConfigWarning() {
  $("configWarn").hidden = false;
  $("grid").setAttribute("aria-busy", "false");
}

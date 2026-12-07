// PAGE: static parts of the page (event date, setup warning).
import { $ } from "../utils.js";

export function setEventDate(text) {
  $("eventDate").textContent = text;
}

export function showConfigWarning() {
  $("configWarn").hidden = false;
  $("grid").setAttribute("aria-busy", "false");
}

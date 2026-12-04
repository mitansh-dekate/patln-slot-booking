// ROSTER: the attendance list, counts, search and filter tabs.
import { $, el, fmtTime, properCase, phone10 } from "../utils.js";

const list = $("roster");
const meter = $("meter");
const count = $("presentCount");
const tabs = document.querySelectorAll("[data-filter]");

let rows = [];
let onToggle = () => {};
let filter = "all";      // all | pending | present
let query = "";

export function init(toggleHandler) {
  onToggle = toggleHandler;
  $("search").addEventListener("input", (e) => { query = e.target.value.trim().toLowerCase(); repaint(); });
  tabs.forEach((tab) => tab.addEventListener("click", () => {
    filter = tab.dataset.filter;
    tabs.forEach((t) => t.setAttribute("aria-pressed", String(t === tab)));
    repaint();
  }));
}

export function setRows(newRows) {
  rows = newRows;
  repaint();
}

export function repaint() {
  const present = rows.filter((r) => r.attended_at).length;
  count.textContent = rows.length ? `${present} of ${rows.length} present` : "No bookings yet";
  meter.replaceChildren(...rows.map((r) => el("i", { className: r.attended_at ? "taken" : "" })));

  const shown = rows.filter((r) => passesFilter(r) && matchesQuery(r));
  list.replaceChildren(...(shown.length
    ? shown.map(row)
    : [el("li", { className: "empty", textContent: "No participants match." })]));
}

const passesFilter = (r) =>
  filter === "all" || (filter === "present" ? Boolean(r.attended_at) : !r.attended_at);

function matchesQuery(r) {
  if (!query) return true;
  const digits = query.replace(/\D/g, "");
  return properCase(r.name).toLowerCase().includes(query) || (digits && phone10(r.phone).includes(digits));
}

const arrivedAt = (iso) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

function row(r) {
  const present = Boolean(r.attended_at);
  const meta = present ? `${phone10(r.phone)}, arrived ${arrivedAt(r.attended_at)}` : phone10(r.phone);
  return el("li", { className: present ? "row is-present" : "row" },
    el("span", { className: "row-time", textContent: fmtTime(r.slot.starts_at) }),
    el("div", { className: "row-who" },
      el("span", { className: "row-name", textContent: properCase(r.name) }),
      el("span", { className: "row-meta", textContent: meta })),
    el("button", {
      type: "button",
      className: present ? "btn ghost" : "btn primary",
      textContent: present ? "Undo" : "Mark present",
      onclick: () => onToggle(r),
    }));
}

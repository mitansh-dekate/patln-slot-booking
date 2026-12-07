// ROSTER: the attendance table, counts, search and filter buttons.
import { $, el, properCase, phone10 } from "../utils.js";

const body = $("roster");            // the <tbody>
const meter = $("meter");
const count = $("presentCount");
const tabs = document.querySelectorAll("[data-filter]");

let rows = [];
let onToggle = () => {};
let filter = "all";                  // all | pending | present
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
  const counts = { all: rows.length, pending: rows.length - present, present };

  count.textContent = rows.length ? `${present} of ${rows.length} present` : "No bookings yet";
  meter.replaceChildren(...rows.map((r) => el("i", { className: r.attended_at ? "taken" : "" })));
  tabs.forEach((t) => { t.querySelector(".n").textContent = counts[t.dataset.filter]; });

  const shown = rows.filter((r) => passesFilter(r) && matchesQuery(r));
  body.replaceChildren(...(shown.length
    ? shown.map(row)
    : [el("tr", {}, el("td", { colSpan: 5, className: "empty", textContent: "No participants match." }))]));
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
  const status = [el("span", { className: present ? "pill present" : "pill pending", textContent: present ? "Present" : "Not arrived" })];
  if (present) status.push(el("span", { className: "arrived", textContent: arrivedAt(r.attended_at) }));

  return el("tr", {},
    el("td", { className: "c-time", textContent: r.slot.label }),
    el("td", { className: "c-name", textContent: properCase(r.name) }),
    el("td", { className: "c-phone", textContent: phone10(r.phone) }),
    el("td", { className: "c-status" }, ...status),
    el("td", { className: "c-action" },
      el("button", {
        type: "button",
        className: present ? "btn ghost sm" : "btn primary sm",
        textContent: present ? "Undo" : "Mark present",
        onclick: () => onToggle(r),
      })));
}

// SLOTS: renders the tile grid, the progress strip and the "slots left" count.
import { $, el, fmtTime, fmtRange } from "../utils.js";
import { MESSAGES } from "../messages.js";

const grid = $("grid");
const meter = $("meter");
const count = $("count");

export function render(slots, onPick) {
  grid.replaceChildren(...slots.map((slot) => tile(slot, onPick)));
  grid.setAttribute("aria-busy", "false");

  meter.replaceChildren(...slots.map((s) => el("i", { className: s.is_booked ? "taken" : "" })));

  const free = slots.filter((s) => !s.is_booked).length;
  count.textContent = slots.length
    ? (free ? `${free} of ${slots.length} slots left` : "All slots are booked")
    : "";
}

function tile(slot, onPick) {
  const btn = el("button", { type: "button", className: "slot", disabled: slot.is_booked },
    el("span", { className: "time", textContent: fmtTime(slot.starts_at) }),
    el("span", { className: "until", textContent: slot.is_booked ? "Booked" : `until ${fmtTime(slot.ends_at)}` }));
  btn.setAttribute("aria-label", `${fmtRange(slot)}, ${slot.is_booked ? "booked" : "available"}`);
  if (!slot.is_booked) btn.addEventListener("click", () => onPick(slot));
  return btn;
}

export function showLoadError() {
  grid.replaceChildren(
    el("div", { className: "notice" }, el("p", { textContent: MESSAGES.load_failed })));
  grid.setAttribute("aria-busy", "false");
}

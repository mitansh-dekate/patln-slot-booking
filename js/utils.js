// UTILS: small helpers shared by the other modules.

export const $ = (id) => document.getElementById(id);

// el("button", { className: "x" }, child1, child2)
// Uses textContent/children only, so user-supplied text is never parsed as HTML.
export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  children.forEach((c) => node.append(c));
  return node;
}

// "13:30:00" -> "1:30 PM"
export function fmtTime(t) {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

export const fmtRange = (slot) => `${fmtTime(slot.starts_at)} to ${fmtTime(slot.ends_at)}`;

// BOOKING DIALOG: the form, inline errors and the confirmation receipt.
import { $, el, fmtRange } from "../utils.js";

const dlg = $("dlg");
const body = $("dlgBody");
let lastFocus = null;

dlg.addEventListener("close", () => lastFocus && lastFocus.focus());

export function close() {
  dlg.close();
}

// onSubmit(slot, { name, email, phone, dept, title })
export function open(slot, onSubmit) {
  lastFocus = document.activeElement;

  const field = (id, label, type, extra = {}, full = true) =>
    el("div", { className: full ? "field full" : "field" },
      el("label", { htmlFor: id, textContent: label }),
      el("input", { id, name: id, type, required: true, ...extra }));

  const form = el("form", {},
    el("div", { className: "form-grid" },
      field("name", "Full name", "text", { autocomplete: "name", maxLength: 100 }),
      field("email", "Email address", "email", { autocomplete: "email", maxLength: 150 }, false),
      field("phone", "Phone number", "tel", {
        autocomplete: "tel", maxLength: 20, pattern: "[0-9+ \\-]{10,20}", title: "Enter a valid phone number",
      }, false),
      field("dept", "Department and year", "text", { placeholder: "e.g. Electronics, 2nd year", maxLength: 100 }),
      field("title", "Title of your idea", "text", { maxLength: 200 })),
    el("div", { id: "formError", className: "notice", hidden: true, role: "alert" }),
    el("div", { className: "actions" },
      el("button", { type: "submit", className: "btn primary", id: "submitBtn", textContent: "Book this slot" }),
      el("button", { type: "button", className: "btn ghost", textContent: "Cancel", onclick: close })));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const v = (id) => form.elements[id].value.trim();
    onSubmit(slot, { name: v("name"), email: v("email"), phone: v("phone"), dept: v("dept"), title: v("title") });
  });

  body.replaceChildren(
    el("h3", { id: "dlgTitle", textContent: "Your details" }),
    el("p", { className: "when", textContent: fmtRange(slot) }),
    form);
  dlg.showModal();
  $("name").focus();
}

export function setSubmitting(on) {
  const btn = $("submitBtn");
  if (!btn) return;
  btn.disabled = on;
  btn.textContent = on ? "Booking..." : "Book this slot";
}

// lockSubmit removes the submit button (used when the slot is already gone)
export function showError(message, lockSubmit = false) {
  const box = $("formError");
  box.replaceChildren(el("p", { textContent: message }));
  box.hidden = false;
  if (lockSubmit) $("submitBtn")?.remove();
}

export function showConfirmation(slot, v) {
  const row = (k, val) => [el("dt", { textContent: k }), el("dd", { textContent: val })];
  body.replaceChildren(
    el("h3", { id: "dlgTitle", textContent: "Your slot is booked" }),
    el("div", { className: "notice confirm", style: "margin-top:16px" },
      el("p", {}, el("strong", { textContent: "Take a screenshot of this confirmation." })),
      el("p", { textContent: "Reach the venue 15 minutes before your slot." })),
    el("dl", { className: "receipt" },
      ...row("Slot", fmtRange(slot)), ...row("Name", v.name), ...row("Email", v.email), ...row("Idea", v.title)),
    el("div", { className: "actions" },
      el("button", { type: "button", className: "btn primary", textContent: "Done", onclick: close })));
}

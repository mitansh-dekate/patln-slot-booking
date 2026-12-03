// APP: entry point. Connects the API module to the UI modules.
import { CONFIG } from "./config.js";
import { MESSAGES } from "./messages.js";
import * as api from "./api.js";
import * as page from "./ui/page.js";
import * as slotsUi from "./ui/slots.js";
import * as dialog from "./ui/booking-dialog.js";

async function refresh() {
  try {
    const slots = await api.fetchSlots();
    page.setFirstSlot(slots[0]);
    slotsUi.render(slots, pick);
  } catch {
    slotsUi.showLoadError();
  }
}

function pick(slot) {
  dialog.open(slot, handleSubmit);
}

async function handleSubmit(slot, values) {
  dialog.setSubmitting(true);
  const result = await api.bookSlot(slot.id, values);

  if (result.ok) {
    dialog.showConfirmation(slot, values);
  } else {
    dialog.showError(MESSAGES[result.error] || MESSAGES.network, result.error === "slot_taken");
    dialog.setSubmitting(false);
  }
  refresh();
}

page.setEventDate(CONFIG.EVENT_DATE);

if (!api.isConfigured()) {
  page.showConfigWarning();
} else {
  api.init();
  refresh();
  api.subscribe(refresh);
  setInterval(refresh, CONFIG.REFRESH_MS);
}

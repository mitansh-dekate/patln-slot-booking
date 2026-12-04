// DESK APP: entry point for desk.html.
import { $ } from "../utils.js";
import { DESK } from "./desk-config.js";
import * as api from "./desk-api.js";
import * as login from "./login.js";
import * as roster from "./roster.js";

const deskError = $("deskError");

function showDeskError(message) {
  deskError.replaceChildren(Object.assign(document.createElement("p"), { textContent: message }));
  deskError.hidden = false;
}

async function refresh() {
  try {
    roster.setRows(await api.fetchRoster());
    deskError.hidden = true;
  } catch {
    showDeskError("Could not load the list. Check your connection, or sign in again.");
  }
}

async function toggle(row) {
  const makePresent = !row.attended_at;
  row.attended_at = makePresent ? new Date().toISOString() : null;   // instant feedback
  roster.repaint();
  const saved = await api.setAttendance(row.id, makePresent);
  if (!saved) showDeskError("That change was not saved. Check your connection and try again.");
  refresh();
}

async function showDesk() {
  login.hide();
  $("deskView").hidden = false;
  roster.init(toggle);
  await refresh();
  api.subscribe(refresh);
  setInterval(refresh, DESK.REFRESH_MS);
}

$("signOut").addEventListener("click", async () => {
  await api.signOut();
  location.reload();
});

if (!api.isConfigured()) {
  $("configWarn").hidden = false;
} else {
  api.init();
  login.onSubmit(async (userId, password) => {
    const result = await api.signIn(userId, password);
    if (result.ok) await showDesk();
    return result;
  });
  (await api.hasSession()) ? await showDesk() : login.show();
}

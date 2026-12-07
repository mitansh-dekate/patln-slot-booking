// LOGIN: the sign-in screen.
import { $ } from "../utils.js";

const view = $("loginView");
const form = $("loginForm");
const errorBox = $("loginError");
const button = $("loginBtn");

export const show = () => { view.hidden = false; $("userId").focus(); };
export const hide = () => { view.hidden = true; };

export function setError(message) {
  errorBox.replaceChildren(Object.assign(document.createElement("p"), { textContent: message }));
  errorBox.hidden = false;
}

// handler(userId, password) -> Promise<{ ok, message }>
export function onSubmit(handler) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    errorBox.hidden = true;
    button.disabled = true;
    button.textContent = "Signing in...";
    const result = await handler($("userId").value.trim(), $("password").value);
    if (!result.ok) {
      setError(/invalid login/i.test(result.message) ? "Wrong user ID or password." : result.message);
      button.disabled = false;
      button.textContent = "Sign in";
    }
  });
}

/** Short messages at the bottom, and dialogs. */
import { h, iconButton } from "../shared/dom.js";

const box = () => document.getElementById("notices");

export function toast(text, { time = 4500 } = {}) {
  if ([...box().children].some((el) => el.textContent === text)) return;
  const el = h("div.toast", { role: "status" }, text);
  box().append(el);
  while (box().children.length > 3) box().firstChild.remove();
  setTimeout(() => { el.classList.add("leaving"); setTimeout(() => el.remove(), 250); }, time);
}

/** @returns {HTMLDialogElement} closes with Escape, the button, or a click outside */
export function openDialog(title, content, { className = "" } = {}) {
  const dialog = h("dialog.dialog", { class: className, "aria-label": title },
    h("header.dialog-head", {}, h("h2", { dir: "auto" }, title), iconButton("close", "Close", () => dialog.close())),
    h("div.dialog-body", {}, content));
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

/** @returns {Promise<boolean>} */
export function ask(title, text, yes, no = "Cancel") {
  return new Promise((resolve) => {
    let answer = false;
    const dialog = openDialog(title, [
      h("p", {}, text),
      h("div.row.end", {},
        h("button.button", { type: "button", onclick: () => dialog.close() }, no),
        h("button.button.danger", { type: "button", onclick: () => { answer = true; dialog.close(); } }, yes))
    ], { className: "small" });
    dialog.addEventListener("close", () => resolve(answer));
  });
}

export async function copyText(text, done) {
  try { await navigator.clipboard.writeText(text); toast(done); } catch {
    openDialog("Copy this", h("input.field", { value: text, readOnly: true, onfocus: (e) => e.target.select() }), { className: "small" })
      .querySelector("input").focus();
  }
}

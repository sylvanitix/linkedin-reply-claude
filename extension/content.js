// Ajoute « ✨ Préparer la réponse » au-dessus de la zone de saisie de la messagerie LinkedIn.

function readThread(form) {
  const root = form.closest(".msg-convo-wrapper, .msg-thread, .msg-overlay-conversation-bubble") || document;
  const title = root.querySelector(".msg-entity-lockup__entity-title, #thread-detail-jump-target, .msg-overlay-bubble-header__title");
  const contact = (title?.innerText || "").split("\n")[0].trim();
  const card = root.querySelector(".msg-s-profile-card")?.innerText.trim().split("\n") || [];
  const headline = card.length ? card[card.length - 1] : "";

  const messages = [];
  let sender = "";
  root.querySelectorAll(".msg-s-message-list__event").forEach((ev) => {
    const name = ev.querySelector(".msg-s-message-group__name")?.innerText.trim();
    if (name) sender = name;
    const body = ev.querySelector(".msg-s-event-listitem__body")?.innerText.trim();
    if (body) messages.push(`${sender || "?"} : ${body}`);
  });
  return { contact, headline, messages: messages.slice(-30) };
}

function insertText(editor, text) {
  editor.focus();
  const sel = window.getSelection();
  sel.selectAllChildren(editor);
  document.execCommand("insertText", false, text);
  editor.dispatchEvent(new Event("input", { bubbles: true }));
}

function addBar(form) {
  if (form.querySelector(".lrx-bar")) return;
  const bar = document.createElement("div");
  bar.className = "lrx-bar";
  bar.innerHTML =
    '<button type="button" class="lrx-btn">✨ Préparer la réponse</button>' +
    '<input class="lrx-hint" placeholder="Consigne (optionnel) : ex. propose un call jeudi">' +
    '<span class="lrx-err"></span>';
  form.prepend(bar);

  const btn = bar.querySelector(".lrx-btn");
  const hint = bar.querySelector(".lrx-hint");
  const err = bar.querySelector(".lrx-err");
  hint.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); btn.click(); } });

  btn.addEventListener("click", () => {
    const editor = form.querySelector(".msg-form__contenteditable");
    const thread = readThread(form);
    if (!thread.messages.length) { err.textContent = "Aucun message lu."; return; }
    btn.disabled = true; btn.textContent = "⏳ Claude réfléchit…"; err.textContent = "";
    chrome.runtime.sendMessage(
      { type: "draft", payload: { ...thread, hint: hint.value.trim(), draft: editor?.innerText.trim() || "" } },
      (res) => {
        btn.disabled = false; btn.textContent = "✨ Préparer la réponse";
        if (!res || res.error) { err.textContent = res?.error || "Erreur inconnue"; return; }
        if (editor) insertText(editor, res.reply);
      }
    );
  });
}

new MutationObserver(() => {
  document.querySelectorAll("form.msg-form").forEach(addBar);
}).observe(document.body, { childList: true, subtree: true });
document.querySelectorAll("form.msg-form").forEach(addBar);

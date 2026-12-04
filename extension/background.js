chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type !== "draft") return;
  chrome.runtime.sendNativeMessage("com.claude.linkedin_reply", msg.payload, (res) => {
    if (chrome.runtime.lastError) {
      sendResponse({ error: "Pont local introuvable : lance install.sh (" + chrome.runtime.lastError.message + ")" });
    } else {
      sendResponse(res || { error: "Réponse vide" });
    }
  });
  return true;
});

# linkedin-reply-claude

A Chrome extension that adds a **"✨ Préparer la réponse"** (draft reply) button to LinkedIn messaging. It reads the open conversation and asks your local **Claude Code** to draft the next message, then drops the draft in the input box. You review and send it yourself; nothing is ever sent automatically.

- **No API key, no server**: it reuses your local `claude` CLI (Claude Code subscription) through Chrome [native messaging](https://developer.chrome.com/docs/extensions/develop/concepts/native-messaging).
- **Nothing leaves your machine** except the prompt that Claude Code itself sends. No cookies, tokens or LinkedIn credentials are read or stored.
- **Your voice**: edit `host/style.md` to describe who you are and how you write.
- Optional per-message instruction ("propose a call on Thursday") and improvement of a draft you already started.

## Requirements

- macOS (the installer targets Chrome on macOS; Linux works with a different `NativeMessagingHosts` path)
- Google Chrome
- Python 3
- [Claude Code](https://docs.claude.com/en/docs/claude-code) installed and logged in (`claude` on your PATH, or set `CLAUDE_BIN`)

## Install

```bash
git clone https://github.com/sylvanitix/linkedin-reply-claude.git
cd linkedin-reply-claude
./install.sh          # registers the native messaging host with Chrome
```

Then open `chrome://extensions`, enable **Developer mode**, click **Load unpacked** and pick the `extension/` folder. The manifest pins the extension ID so the host's `allowed_origins` matches.

Edit `host/style.md` with your profile and tone. Optional environment variables: `CLAUDE_BIN` (path to the CLI), `LRX_MODEL` (default `sonnet`).

## How it works

```
LinkedIn tab ── content.js (reads thread) ──▶ background.js
   ──▶ native messaging ──▶ host/linkedin_reply_host.py ──▶ claude -p ──▶ draft back into the editor
```

## Limits

- LinkedIn changes its CSS classes from time to time; if the button disappears, update the selectors in `extension/content.js`.
- UI strings are in French for now. PRs for i18n welcome.

## License

MIT

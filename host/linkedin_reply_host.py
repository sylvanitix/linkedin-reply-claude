#!/usr/bin/env python3
"""Pont Chrome -> Claude Code : reçoit la conversation, renvoie un brouillon de réponse."""
import json, os, shutil, struct, subprocess, sys

CLAUDE = os.environ.get("CLAUDE_BIN") or shutil.which("claude") or os.path.expanduser("~/.local/bin/claude")
MODEL = os.environ.get("LRX_MODEL", "sonnet")
STYLE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "style.md")


def read_msg():
    raw = sys.stdin.buffer.read(4)
    if not raw:
        sys.exit(0)
    return json.loads(sys.stdin.buffer.read(struct.unpack("<I", raw)[0]))


def send_msg(obj):
    data = json.dumps(obj).encode()
    sys.stdout.buffer.write(struct.pack("<I", len(data)) + data)
    sys.stdout.buffer.flush()


def build_prompt(m):
    style = open(STYLE, encoding="utf-8").read() if os.path.exists(STYLE) else ""
    parts = [
        "Tu rédiges la prochaine réponse LinkedIn de l'utilisateur dans cette conversation (son profil et son style sont décrits ci-dessous).",
        style,
        f"Interlocuteur : {m.get('contact')} — {m.get('headline')}",
        "Conversation (du plus ancien au plus récent) :",
        "\n".join(m.get("messages", [])),
    ]
    if m.get("hint"):
        parts.append(f"Consigne de l'utilisateur pour cette réponse : {m['hint']}")
    if m.get("draft"):
        parts.append(f"Brouillon déjà commencé par l'utilisateur (à améliorer/compléter) : {m['draft']}")
    parts.append("Renvoie UNIQUEMENT le texte du message, sans guillemets ni commentaire.")
    return "\n\n".join(p for p in parts if p)


def main():
    m = read_msg()
    try:
        out = subprocess.run(
            [CLAUDE, "-p", "--model", MODEL],
            input=build_prompt(m), capture_output=True, text=True, timeout=120,
            cwd=os.path.expanduser("~"),
        )
        reply = out.stdout.strip()
        send_msg({"reply": reply} if out.returncode == 0 and reply else {"error": (out.stderr or out.stdout or "échec claude")[:300]})
    except Exception as e:
        send_msg({"error": str(e)[:300]})


main()

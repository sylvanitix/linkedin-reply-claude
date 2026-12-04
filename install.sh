#!/bin/bash
# Enregistre le pont local auprès de Chrome (à relancer si tu déplaces le dossier).
DIR="$(cd "$(dirname "$0")" && pwd)"
HOST="$DIR/host/linkedin_reply_host.py"
PY="$(command -v python3)"
WRAP="$DIR/host/run.sh"
printf '#!/bin/bash\nexec "%s" "%s"\n' "$PY" "$HOST" > "$WRAP"; chmod +x "$WRAP"
DEST="$HOME/Library/Application Support/Google/Chrome/NativeMessagingHosts"
mkdir -p "$DEST"
cat > "$DEST/com.claude.linkedin_reply.json" <<JSON
{
  "name": "com.claude.linkedin_reply",
  "description": "Brouillons de réponse LinkedIn via Claude Code",
  "path": "$WRAP",
  "type": "stdio",
  "allowed_origins": ["chrome-extension://hhhdemfhahagemdjjfnjdikjmjinekch/"]
}
JSON
echo "Pont installé. Charge maintenant le dossier extension/ dans chrome://extensions (mode développeur)."

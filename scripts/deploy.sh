#!/usr/bin/env bash
# Publica la app en GitHub Pages (rama gh-pages).
# Uso: npm run deploy
set -euo pipefail

cd "$(dirname "$0")/.."

REPO_URL=$(git remote get-url origin)
REPO_NAME=$(basename -s .git "$REPO_URL")

echo "→ Compilando para /$REPO_NAME/"
BASE_PATH="/$REPO_NAME/" npm run build

# GitHub Pages: rutas profundas (/medicinas/3) → la app; sin procesado Jekyll
cp dist/index.html dist/404.html
touch dist/.nojekyll

echo "→ Subiendo dist/ a la rama gh-pages"
TMP=$(mktemp -d)
cp -R dist/. "$TMP"
cd "$TMP"
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C "$OLDPWD" config user.name || echo deploy)" \
    -c user.email="$(git -C "$OLDPWD" config user.email || echo deploy@localhost)" \
    commit -q -m "Publicar $(date '+%Y-%m-%d %H:%M')"
git push -q -f "$REPO_URL" gh-pages
cd - >/dev/null
rm -rf "$TMP"

echo "✓ Publicado. Puede tardar 1–2 minutos en verse."

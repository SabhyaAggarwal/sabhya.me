#!/bin/sh
# Clones every project in pages.txt and lays it out as $OUT/<repo>/, the way
# GitHub Pages served it. A project that fails to fetch or build is skipped so
# one broken repo can't take the whole site down.
set -u
OUT=${OUT:-/pages/out}
WORK=$(mktemp -d)
mkdir -p "$OUT"
ok=0; failed=""

copy_static() { # src dest — mimic Jekyll: drop dot/underscore entries
  mkdir -p "$2"
  (cd "$1" && find . -mindepth 1 -maxdepth 1 ! -name '.*' ! -name '_*' ! -name node_modules -exec cp -R {} "$2"/ \;)
  # Jekyll rendered README.md as the index when there was no index.html
  if [ ! -f "$2/index.html" ] && [ -f "$2/README.md" ]; then
    npx --yes marked@15.0.12 -i "$2/README.md" -o "$2/.body.html" >/dev/null 2>&1 &&
      { printf '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>%s</title><style>body{font:16px/1.6 system-ui,sans-serif;max-width:760px;margin:40px auto;padding:0 16px}</style>' "$3"; cat "$2/.body.html"; } > "$2/index.html"
    rm -f "$2/.body.html"
  fi
}

grep -vE '^\s*(#|$)' "$(dirname "$0")/pages.txt" | while read -r repo branch build; do
  src="$WORK/$repo"
  echo "==> $repo ($branch, $build)"
  if ! git clone -q --depth 1 -b "$branch" "https://github.com/SabhyaAggarwal/$repo.git" "$src"; then
    echo "!! $repo: clone failed, skipping"; continue
  fi
  case "$build" in
    static) copy_static "$src" "$OUT/$repo" "$repo" ;;
    vite)
      if (cd "$src" && npm ci --no-audit --no-fund && npm run build); then
        mkdir -p "$OUT/$repo" && cp -R "$src/dist/." "$OUT/$repo/"
      else echo "!! $repo: build failed, skipping"; fi ;;
    next)
      # Static export under the /<repo> base path, like actions/configure-pages did.
      cat > "$src/next.config.ts" <<CFG
const config = { output: "export", basePath: "/$repo", images: { unoptimized: true }, trailingSlash: true };
export default config;
CFG
      rm -f "$src/middleware.ts"
      if (cd "$src" && npm ci --no-audit --no-fund && NEXT_TELEMETRY_DISABLED=1 npx next build); then
        mkdir -p "$OUT/$repo" && cp -R "$src/out/." "$OUT/$repo/"
      else echo "!! $repo: build failed, skipping"; fi ;;
  esac
  rm -rf "$src"
done
echo "==> fetched: $(ls "$OUT" | wc -l) projects"; ls "$OUT"

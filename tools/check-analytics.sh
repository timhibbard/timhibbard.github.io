#!/bin/sh
# Fails if any published HTML page is missing the Google Analytics tag or
# /analytics.js. Redirect-only pages (meta refresh) are skipped.
cd "$(dirname "$0")/.." || exit 1
missing=0
for f in $(find . -name '*.html' -not -path './.git/*' -not -path './tools/*'); do
  grep -q 'http-equiv="refresh"' "$f" && continue
  if ! grep -q 'googletagmanager.com/gtag/js?id=G-659XSZEYFX' "$f" || ! grep -q 'src="/analytics.js"' "$f"; then
    echo "missing analytics: $f"; missing=1
  fi
done
[ $missing = 0 ] && echo "all pages have analytics"
exit $missing

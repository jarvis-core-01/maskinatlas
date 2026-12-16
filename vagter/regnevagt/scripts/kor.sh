#!/usr/bin/env bash
# Kører regnevagt.py med den første Python 3, der findes: python3, python eller py (Windows).
# Findes ingen, gør vagten ingenting, så den aldrig stopper arbejdet.
her="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
for p in python3 python py; do
  if "$p" -c 'import sys; sys.exit(sys.version_info[0] != 3)' >/dev/null 2>&1; then
    exec "$p" "$her/regnevagt.py" "$@"
  fi
done
exit 0

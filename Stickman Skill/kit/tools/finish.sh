#!/usr/bin/env bash
set -e
py="${YTS_PYTHON:-../.venv/Scripts/python.exe}"
if [ -z "$YTS_PYTHON" ] && [ ! -f "$py" ]; then py=python; fi
runner="$(dirname "$0")/finish_video.py"
if [ "$#" -gt 1 ] || [[ "$1" == --* ]]; then
  exec "$py" "$runner" "$@"
fi
# Preserve optional ASS only for the original one-argument invocation.
exec "$py" "$runner" "${1:-short}" --legacy

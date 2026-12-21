"""Resolve one new output directory without overwriting a completed benchmark."""
import os
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
ROOT = (BASE / "baseline" / os.getenv("VISUAL_RUN", "v1.1-rtx3060")).resolve()
if ROOT.parent != BASE / "baseline" or ROOT.name.lower() == "v1.1" or (ROOT / "manifest.json").exists():
    raise SystemExit("Invalid or sealed directory. Choose a fresh VISUAL_RUN.")

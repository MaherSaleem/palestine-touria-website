"""Local browser selection shared by the PDF builder and browser tests."""
import os
from pathlib import Path
from shutil import which

# None lets Playwright select the matching browser from its own cache.
CHROMIUM = os.environ.get('CHROMIUM_PATH') or which('chromium') or None
ARTIFACTS = Path(os.environ.get('QA_ARTIFACTS', '.qa'))
ARTIFACTS.mkdir(parents=True, exist_ok=True)

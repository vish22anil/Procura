"""
Adds a text layer to scanned PDFs using OCRmyPDF, when it is installed.
The original upload is never changed.
"""

import logging
import shutil
import subprocess
import tempfile
from pathlib import Path
from typing import Optional

logger = logging.getLogger("procura")

TIMEOUT_SECONDS = 180


def make_searchable(source: Path) -> Optional[bytes]:
    """Returns a searchable copy of the PDF, or None if OCR is unavailable or fails."""
    if not shutil.which("ocrmypdf"):
        return None
    with tempfile.TemporaryDirectory() as folder:
        target = Path(folder) / "searchable.pdf"
        command = ["ocrmypdf", "--skip-text", "--output-type", "pdf", "--jobs", "1", str(source), str(target)]
        try:
            subprocess.run(command, check=True, capture_output=True, timeout=TIMEOUT_SECONDS)
        except (subprocess.SubprocessError, OSError) as error:
            logger.warning("OCR failed for %s: %s", source.name, error)
            return None
        return target.read_bytes()

"""
PDF Validation Service.
Enforces strict file type checks, size limits, binary magic-byte signatures,
and cryptographic SHA-256 hashing without executing client payloads.
"""

import hashlib
from typing import Optional, Tuple


MAX_PROPOSAL_SIZE_BYTES = 25 * 1024 * 1024  # 25 Megabytes


class PDFValidator:
    """
    Validates uploaded document binaries before persistence.
    """

    @classmethod
    def validate_pdf_binary(
        cls,
        filename: str,
        content: bytes,
        max_size: int = MAX_PROPOSAL_SIZE_BYTES,
    ) -> Tuple[bool, Optional[str], Optional[str]]:
        """
        Validates a PDF payload.
        Returns: (is_valid, error_message, sha256_hash)
        """
        # 1. Validate file extension
        if not filename or not filename.lower().endswith(".pdf"):
            return False, "Only PDF documents (.pdf) are accepted for proposal evaluation.", None

        # 2. Check for empty binary
        file_size = len(content)
        if file_size == 0:
            return False, "Uploaded file is empty (0 bytes).", None

        # 3. Check maximum payload size
        if file_size > max_size:
            max_mb = max_size / (1024 * 1024)
            actual_mb = file_size / (1024 * 1024)
            return False, f"Uploaded file size ({actual_mb:.1f} MB) exceeds maximum allowed size ({max_mb:.0f} MB).", None

        # 4. Check PDF magic byte header signature
        if not content.startswith(b"%PDF"):
            return False, "Uploaded file failed PDF signature verification (invalid magic bytes).", None

        # 5. Compute cryptographic SHA-256
        sha256_hash = cls.calculate_sha256(content)

        return True, None, sha256_hash

    @staticmethod
    def calculate_sha256(content: bytes) -> str:
        return hashlib.sha256(content).hexdigest()

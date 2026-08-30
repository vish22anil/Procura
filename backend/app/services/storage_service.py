"""
Document Storage Service Abstraction.
Provides secure, isolated file storage operations with path-traversal protection
and a modular interface ready for local disk or S3 object storage adapters.
"""

import os
import uuid
from abc import ABC, abstractmethod
from pathlib import Path
from typing import BinaryIO, Optional, Union

from app.core.config import settings


class BaseStorageService(ABC):
    """
    Abstract storage interface for proposal and document binaries.
    """

    @abstractmethod
    def save_file(
        self,
        content: Union[bytes, BinaryIO],
        extension: str = ".pdf",
        storage_key: Optional[str] = None,
    ) -> str:
        """Saves binary data and returns a unique storage key."""
        pass

    @abstractmethod
    def get_file_path(self, storage_key: str) -> Path:
        """Returns local path to stored file."""
        pass

    @abstractmethod
    def get_file_bytes(self, storage_key: str) -> bytes:
        """Reads and returns file bytes."""
        pass

    @abstractmethod
    def delete_file(self, storage_key: str) -> bool:
        """Deletes stored file safely."""
        pass

    @abstractmethod
    def file_exists(self, storage_key: str) -> bool:
        """Checks if storage key exists."""
        pass


class LocalStorageService(BaseStorageService):
    """
    Local filesystem implementation of BaseStorageService.
    Enforces path-traversal guards and isolated UUID-based keys.
    """

    def __init__(self, base_dir: Optional[Union[str, Path]] = None):
        if base_dir:
            self.base_dir = Path(base_dir)
        else:
            # Default to settings.STORAGE_ROOT / "proposals"
            storage_root = getattr(settings, "STORAGE_ROOT", "storage")
            self.base_dir = Path(storage_root) / "proposals"

        self.base_dir.mkdir(parents=True, exist_ok=True)

    def _sanitize_key(self, storage_key: str) -> Path:
        """
        Guards against path traversal by taking only the filename component
        and resolving within the base storage directory.
        """
        filename = Path(storage_key).name
        target_path = (self.base_dir / filename).resolve()
        # Verify target is inside self.base_dir
        if not str(target_path).startswith(str(self.base_dir.resolve())):
            raise ValueError(f"Path traversal detected for storage key: '{storage_key}'")
        return target_path

    def save_file(
        self,
        content: Union[bytes, BinaryIO],
        extension: str = ".pdf",
        storage_key: Optional[str] = None,
    ) -> str:
        clean_ext = extension if extension.startswith(".") else f".{extension}"
        key = storage_key or f"{uuid.uuid4()}{clean_ext}"
        target_path = self._sanitize_key(key)

        if isinstance(content, bytes):
            with open(target_path, "wb") as f:
                f.write(content)
        elif hasattr(content, "read"):
            with open(target_path, "wb") as f:
                f.write(content.read())
        else:
            raise ValueError("Invalid content type provided to storage service.")

        return str(target_path)

    def get_file_path(self, storage_key: str) -> Path:
        target_path = self._sanitize_key(storage_key)
        if not target_path.exists():
            raise FileNotFoundError(f"Stored file '{storage_key}' does not exist.")
        return target_path

    def get_file_bytes(self, storage_key: str) -> bytes:
        target_path = self.get_file_path(storage_key)
        with open(target_path, "rb") as f:
            return f.read()

    def delete_file(self, storage_key: str) -> bool:
        try:
            target_path = self._sanitize_key(storage_key)
            if target_path.exists():
                target_path.unlink()
                return True
            return False
        except Exception:
            return False

    def file_exists(self, storage_key: str) -> bool:
        try:
            target_path = self._sanitize_key(storage_key)
            return target_path.exists()
        except Exception:
            return False


# Singleton default storage instance
storage_service = LocalStorageService()

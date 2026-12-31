from contextvars import ContextVar
from typing import Optional

# Name of the logged-in user for the current request, used by the audit log.
current_actor: ContextVar[Optional[str]] = ContextVar("current_actor", default=None)

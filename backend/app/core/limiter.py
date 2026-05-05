from slowapi import Limiter
from slowapi.util import get_remote_address
import os

# Rate limiting configuration
# Primary storage: Redis (for distributed environments)
# Fallback: In-memory (if Redis is unavailable)

REDIS_URL = os.getenv("REDIS_URL")

if REDIS_URL:
    # Production logic: Use Redis backend
    limiter = Limiter(key_func=get_remote_address, storage_uri=REDIS_URL)
else:
    # Graceful degradation: Fallback to local memory
    # Prevents application crash if cache layer is down
    limiter = Limiter(key_func=get_remote_address)

# Example limit constants
LOGIN_LIMIT = os.getenv("RATE_LIMIT_LOGIN", "10/minute")
DEFAULT_LIMIT = os.getenv("RATE_LIMIT_DEFAULT", "200/minute")

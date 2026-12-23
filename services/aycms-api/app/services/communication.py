import logging
from typing import Optional

from app.config import settings

logger = logging.getLogger("aycms.communication")


class CommunicationProvider:
    def send_otp(self, identifier: str, otp: str, email: Optional[str] = None, phone: Optional[str] = None) -> None:
        if settings.is_development:
            logger.info("OTP delivery fallback (development only) for %s: %s", identifier, otp)
            return
        logger.info("OTP delivery fallback for %s", identifier)

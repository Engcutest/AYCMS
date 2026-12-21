import logging
from typing import Optional

logger = logging.getLogger("aycms.communication")


class CommunicationProvider:
    def send_otp(self, identifier: str, otp: str, email: Optional[str] = None, phone: Optional[str] = None) -> None:
        logger.info("OTP delivery fallback for %s", identifier)

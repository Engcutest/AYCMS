from dataclasses import dataclass
from typing import Optional


@dataclass
class Registration:
    id: int
    first_name: str
    last_name: str
    gender: str
    date_of_birth: str
    email: Optional[str]
    phone: str
    whatsapp: Optional[str]
    nationality: str
    region: Optional[str]
    city: Optional[str]
    motivation: Optional[str]
    heard_from: Optional[str]
    terms_accepted: bool
    payment_status: str
    payment_provider: Optional[str]

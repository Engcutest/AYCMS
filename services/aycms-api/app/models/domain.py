from dataclasses import dataclass
from typing import Optional

PARTICIPATION_PLANS = {
    "fully_funded": {"name": "Fully Funded", "amount": 35000, "slots": 37, "guaranteed_place": False},
    "partially_funded": {"name": "Partially Funded", "amount": 80000, "slots": 88, "guaranteed_place": True},
    "self_funded": {"name": "Self Funded", "amount": 350000, "slots": None, "guaranteed_place": True},
}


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

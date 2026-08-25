"""Request schemas for voluntary check-ins and intervention updates."""

from __future__ import annotations

from typing import Literal, Optional

from pydantic import BaseModel, Field


class CheckInRequest(BaseModel):
    answers: dict[str, int]
    request_buddy_check_in: bool = False
    request_officer_outreach: bool = False
    display_name: Optional[str] = Field(default=None, max_length=80)
    unit: Optional[str] = Field(default=None, max_length=80)
    preferred_contact: Literal['Secure message', 'Phone call', 'In-person'] = 'Secure message'


class EscalationUpdate(BaseModel):
    status: str = Field(min_length=3, max_length=60)

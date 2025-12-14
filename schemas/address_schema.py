"""Address schema for request/response validation."""
from typing import Optional
from pydantic import Field

from schemas.base_schema import BaseSchema


class AddressSchema(BaseSchema):
    """Schema for Address entity with validations."""

    # CORRECCIÓN: Campos obligatorios requeridos por Pydantic
    street: str = Field(..., min_length=1, max_length=200, description="Street name")
    number: str = Field(..., max_length=20, description="Street number")
    city: str = Field(..., min_length=1, max_length=100, description="City name")
    
    client_id: int = Field(..., description="Client ID reference (required)")
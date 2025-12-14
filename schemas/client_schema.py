"""Client schema for request/response validation."""
from typing import Optional, List, TYPE_CHECKING
from pydantic import EmailStr, Field

from schemas.base_schema import BaseSchema

if TYPE_CHECKING:
    from schemas.address_schema import AddressSchema
    # Eliminamos OrderSchema para evitar ciclos de recursión infinita

class ClientSchema(BaseSchema):
    """Schema for Client entity with validations."""

    # CORRECCIÓN: Campos obligatorios (sin Optional, sin default None)
    name: str = Field(..., min_length=1, max_length=100, description="Client's first name")
    lastname: str = Field(..., min_length=1, max_length=100, description="Client's last name")
    email: EmailStr = Field(..., description="Client's email address")
    
    telephone: Optional[str] = Field(
        None,
        min_length=7,
        max_length=20,
        pattern=r'^\+?[1-9]\d{6,19}$',
        description="Client's phone number (7-20 digits, optional + prefix)"
    )
    
    addresses: Optional[List['AddressSchema']] = []
    
    # CORRECCIÓN: Eliminamos 'orders' para evitar recursión y problemas de rendimiento.
    # Para ver las órdenes de un cliente, se debe usar el endpoint de órdenes con filtro.
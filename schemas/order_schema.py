"""Order schema with validation."""
from datetime import datetime
from typing import List, Optional, TYPE_CHECKING
from pydantic import Field

from schemas.base_schema import BaseSchema
from models.enums import DeliveryMethod, Status

if TYPE_CHECKING:
    # Importamos solo para tipos, evitando el Bucle de Importación en tiempo de ejecución
    from schemas.order_detail_schema import OrderDetailSchema


class OrderSchema(BaseSchema):
    """Schema for Order entity with validations."""

    date: datetime = Field(default_factory=datetime.utcnow, description="Order date")
    
    total: float = Field(..., ge=0, description="Total amount (must be >= 0, required)")
    
    delivery_method: DeliveryMethod = Field(..., description="Delivery method (required)")
    
    status: Status = Field(default=Status.PENDING, description="Order status")
    
    client_id: int = Field(..., description="Client ID reference (required)")
    
    # ✅ CORRECCIÓN 1: bill_id ahora es OPCIONAL (None por defecto).
    # Esto desbloquea la creación de órdenes antes de facturar.
    bill_id: Optional[int] = Field(None, description="Bill ID reference (optional initially)")

    # ✅ CORRECCIÓN 2: Incluimos los detalles (Lista de Productos)
    # Esto permite que el Frontend vea qué compró el cliente.
    order_details: List['OrderDetailSchema'] = []
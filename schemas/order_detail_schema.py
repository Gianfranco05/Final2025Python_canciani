"""OrderDetail schema with validation."""
from typing import Optional, TYPE_CHECKING
from pydantic import Field

from schemas.base_schema import BaseSchema
# Importamos ProductSchema directamente porque la relación es segura (Unidireccional)
from schemas.product_schema import ProductSchema

if TYPE_CHECKING:
    # No importamos OrderSchema para evitar el ciclo de dependencias
    pass


class OrderDetailSchema(BaseSchema):
    """Schema for OrderDetail entity with validations."""

    quantity: int = Field(
        ...,
        gt=0,
        description="Quantity (required, must be positive)"
    )

    # Nota: Tu Service debe encargarse de buscar el precio del producto 
    # si este campo llega como None, ya que en la DB es obligatorio.
    price: Optional[float] = Field(
        None,
        gt=0,
        description="Price (auto-filled from product if not provided)"
    )

    order_id: int = Field(
        ...,
        description="Order ID reference (required)"
    )

    product_id: int = Field(
        ...,
        description="Product ID reference (required)"
    )

    # ✅ CORRECTO: Incluimos el producto para que el Frontend pueda mostrar 
    # nombre y foto sin hacer otra petición.
    product: Optional['ProductSchema'] = None
    
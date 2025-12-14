from typing import Optional
from pydantic import Field

from schemas.base_schema import BaseSchema

# NOTA: Se eliminó la importación de ProductSchema para evitar referencias circulares

class ReviewSchema(BaseSchema):
    """Product review schema with validation"""

    rating: float = Field(
        ...,
        ge=1.0,
        le=5.0,
        description="Rating from 1 to 5 stars (required)"
    )

    comment: Optional[str] = Field(
        None,
        min_length=10,
        max_length=1000,
        description="Review comment (optional, 10-1000 characters)"
    )

    product_id: int = Field(
        ...,
        description="Product ID reference (required)"
    )

    # CORRECCIÓN: Eliminamos el campo 'product' aquí.
    # Esto evita el bucle infinito: Producto -> Reviews -> Producto -> Reviews...
"""Category schema with validation."""
from typing import Optional
from pydantic import Field

from schemas.base_schema import BaseSchema

# NOTA: Eliminamos la referencia a ProductSchema para evitar recursión infinita

class CategorySchema(BaseSchema):
    """Schema for Category entity with validations."""

    name: str = Field(..., min_length=1, max_length=100, description="Category name (required, unique)")
    
    # Se eliminó 'products' para evitar errores de recursión (RecursionError) 
    # y mejorar el rendimiento al listar categorías.
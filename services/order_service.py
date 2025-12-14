"""OrderService with foreign key validation and business logic."""
import logging
from sqlalchemy.orm import Session
from datetime import datetime
from sqlalchemy import select

from models.order import OrderModel
from models.product import ProductModel  # Necesario para restaurar stock
from repositories.order_repository import OrderRepository
from repositories.client_repository import ClientRepository
from repositories.bill_repository import BillRepository
from repositories.product_repository import ProductRepository
from repositories.base_repository_impl import InstanceNotFoundError
from schemas.order_schema import OrderSchema
from services.base_service_impl import BaseServiceImpl
from utils.logging_utils import get_sanitized_logger

logger = get_sanitized_logger(__name__)


class OrderService(BaseServiceImpl):
    """Service for Order entity with validation and business logic."""

    def __init__(self, db: Session):
        super().__init__(
            repository_class=OrderRepository,
            model=OrderModel,
            schema=OrderSchema,
            db=db
        )
        self._client_repository = ClientRepository(db)
        self._bill_repository = BillRepository(db)
        self._product_repository = ProductRepository(db) # Necesario para devolver stock

    def save(self, schema: OrderSchema) -> OrderSchema:
        # Validación de dependencias
        try:
            self._client_repository.find(schema.client_id)
            self._bill_repository.find(schema.bill_id)
        except InstanceNotFoundError as e:
            logger.error(str(e))
            raise

        if schema.date is None:
            schema.date = datetime.utcnow()

        logger.info(f"Creating order for client {schema.client_id}")
        return super().save(schema)

    def update(self, id_key: int, schema: OrderSchema) -> OrderSchema:
        if schema.client_id is not None:
            self._client_repository.find(schema.client_id)
        if schema.bill_id is not None:
            self._bill_repository.find(schema.bill_id)

        logger.info(f"Updating order {id_key}")
        return super().update(id_key, schema)

    def delete(self, id_key: int) -> None:
        """
        Delete order and RESTORE STOCK for all items.
        Prevent Inventory Leaks.
        """
        # 1. Obtener la orden con sus detalles
        order = self._repository.find(id_key)
        
        logger.info(f"Deleting order {id_key} and restoring stock for {len(order.order_details)} items")

        # 2. Iterar detalles y restaurar stock
        try:
            for detail in order.order_details:
                # Bloqueo pesimista para evitar race conditions al restaurar
                stmt = select(ProductModel).where(
                    ProductModel.id_key == detail.product_id
                ).with_for_update()
                
                product = self._product_repository.session.execute(stmt).scalar_one_or_none()
                
                if product:
                    product.stock += detail.quantity
                    logger.info(f"Restored {detail.quantity} units to product {product.id_key}")
            
            # 3. Borrar la orden (el cascade borrará los detalles de la DB)
            super().delete(id_key)
            
        except Exception as e:
            logger.error(f"Error deleting order {id_key}: {e}")
            raise
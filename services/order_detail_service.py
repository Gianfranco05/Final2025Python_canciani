"""OrderDetail service with foreign key validation and stock management."""
import logging
from sqlalchemy.orm import Session
from sqlalchemy import select

from models.order_detail import OrderDetailModel
from models.product import ProductModel
from models.enums import Status  # Necesario para validar estado
from repositories.order_detail_repository import OrderDetailRepository
from repositories.order_repository import OrderRepository
from repositories.product_repository import ProductRepository
from repositories.base_repository_impl import InstanceNotFoundError
from schemas.order_detail_schema import OrderDetailSchema
from services.base_service_impl import BaseServiceImpl
from utils.logging_utils import get_sanitized_logger

logger = get_sanitized_logger(__name__)


class OrderDetailService(BaseServiceImpl):
    """Service for OrderDetail entity with validation and stock management."""

    def __init__(self, db: Session):
        super().__init__(
            repository_class=OrderDetailRepository,
            model=OrderDetailModel,
            schema=OrderDetailSchema,
            db=db
        )
        self._order_repository = OrderRepository(db)
        self._product_repository = ProductRepository(db)

    def _validate_order_status(self, order_id: int):
        """Helper to ensure we only modify PENDING orders."""
        order = self._order_repository.find(order_id)
        if order.status != Status.PENDING:
            raise ValueError(f"Cannot modify order details: Order status is {order.status} (must be PENDING)")
        return order

    def save(self, schema: OrderDetailSchema) -> OrderDetailSchema:
        """Create order detail with stock management and status check."""
        # 1. Validar estado de la orden (No tocar órdenes cerradas)
        try:
            self._validate_order_status(schema.order_id)
        except InstanceNotFoundError:
            logger.error(f"Order {schema.order_id} not found")
            raise

        # 2. Bloqueo pesimista y gestión de stock
        try:
            stmt = select(ProductModel).where(
                ProductModel.id_key == schema.product_id
            ).with_for_update()

            product_model = self._product_repository.session.execute(stmt).scalar_one_or_none()

            if product_model is None:
                raise InstanceNotFoundError(f"Product {schema.product_id} not found")

            if product_model.stock < schema.quantity:
                raise ValueError(f"Insufficient stock. Requested: {schema.quantity}, Available: {product_model.stock}")

            # Usar precio del producto si no viene en el schema
            if schema.price is None:
                schema.price = product_model.price

            # Validar precio
            if abs(schema.price - product_model.price) > 0.01:
                raise ValueError(f"Price mismatch. Expected {product_model.price}, got {schema.price}")

            # Descontar stock
            product_model.stock -= schema.quantity
            
            # Guardar
            return super().save(schema)

        except Exception as e:
            logger.error(f"Error creating order detail: {e}")
            raise

    def update(self, id_key: int, schema: OrderDetailSchema) -> OrderDetailSchema:
        """Update detail with status check."""
        existing = self._repository.find(id_key)
        
        # 1. Validar estado de la orden original
        self._validate_order_status(existing.order_id)
        
        # Lógica de actualización de stock (igual que antes)
        if schema.product_id is not None or schema.quantity is not None:
            product_id = schema.product_id if schema.product_id is not None else existing.product_id
            
            try:
                stmt = select(ProductModel).where(ProductModel.id_key == product_id).with_for_update()
                product_model = self._product_repository.session.execute(stmt).scalar_one_or_none()
                
                if not product_model:
                     raise InstanceNotFoundError(f"Product {product_id} not found")

                if schema.quantity is not None and schema.quantity != existing.quantity:
                    quantity_diff = schema.quantity - existing.quantity
                    if quantity_diff > 0 and product_model.stock < quantity_diff:
                        raise ValueError(f"Insufficient stock for increase.")
                    
                    product_model.stock -= quantity_diff

            except Exception as e:
                logger.error(f"Error updating stock: {e}")
                raise

        return super().update(id_key, schema)

    def delete(self, id_key: int) -> None:
        """Delete detail and restore stock."""
        order_detail = self._repository.find(id_key)
        
        # 1. Validar estado de la orden
        self._validate_order_status(order_detail.order_id)

        try:
            # Bloquear y restaurar stock
            stmt = select(ProductModel).where(
                ProductModel.id_key == order_detail.product_id
            ).with_for_update()
            
            product_model = self._product_repository.session.execute(stmt).scalar_one_or_none()
            
            if product_model:
                product_model.stock += order_detail.quantity
                logger.info(f"Restored {order_detail.quantity} stock to product {product_model.id_key}")

            super().delete(id_key)

        except Exception as e:
            logger.error(f"Error deleting order detail: {e}")
            raise
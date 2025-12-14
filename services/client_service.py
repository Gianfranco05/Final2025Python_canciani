from sqlalchemy.orm import Session
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
import logging

from models.client import ClientModel
from models.order import OrderModel  # Necesario para verificar dependencias
from models.bill import BillModel    # Necesario para verificar dependencias
from repositories.client_repository import ClientRepository
from schemas.client_schema import ClientSchema
from services.base_service_impl import BaseServiceImpl
from utils.logging_utils import get_sanitized_logger

logger = get_sanitized_logger(__name__)


class ClientService(BaseServiceImpl):
    def __init__(self, db: Session):
        super().__init__(
            repository_class=ClientRepository,
            model=ClientModel,
            schema=ClientSchema,
            db=db
        )

    def save(self, schema: ClientSchema) -> ClientSchema:
        """Create client handling unique email constraint"""
        try:
            return super().save(schema)
        except IntegrityError as e:
            logger.error(f"Error creating client (duplicate email?): {e}")
            raise ValueError(f"Client with email {schema.email} already exists.")
        except Exception as e:
            logger.error(f"Error creating client: {e}")
            raise

    def delete(self, id_key: int) -> None:
        """
        Delete client with validation check for dependencies.
        Prevents deleting clients that have orders or bills (Foreign Key Constraint).
        """
        # 1. Verificar si tiene órdenes
        stmt_orders = select(OrderModel).where(OrderModel.client_id == id_key).limit(1)
        has_orders = self._repository.session.scalars(stmt_orders).first()
        
        if has_orders:
            logger.warning(f"Attempt to delete client {id_key} with associated orders.")
            raise ValueError("Cannot delete client: Client has associated orders.")

        # 2. Verificar si tiene facturas (Bills)
        stmt_bills = select(BillModel).where(BillModel.client_id == id_key).limit(1)
        has_bills = self._repository.session.scalars(stmt_bills).first()

        if has_bills:
            logger.warning(f"Attempt to delete client {id_key} with associated bills.")
            raise ValueError("Cannot delete client: Client has associated bills.")

        # Si está limpio, borrar (esto borrará también sus direcciones por el cascade del modelo)
        logger.info(f"Deleting client {id_key}")
        super().delete(id_key)
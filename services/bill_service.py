from sqlalchemy.orm import Session
from sqlalchemy import select
import logging

from models.bill import BillModel
from models.order import OrderModel  # Necesario para validar
from repositories.bill_repository import BillRepository
from repositories.client_repository import ClientRepository
from repositories.base_repository_impl import InstanceNotFoundError
from schemas.bill_schema import BillSchema
from services.base_service_impl import BaseServiceImpl
from utils.logging_utils import get_sanitized_logger

logger = get_sanitized_logger(__name__)

class BillService(BaseServiceImpl):
    def __init__(self, db: Session):
        super().__init__(
            repository_class=BillRepository,
            model=BillModel,
            schema=BillSchema,
            db=db
        )
        self._client_repository = ClientRepository(db)

    def save(self, schema: BillSchema) -> BillSchema:
        try:
            self._client_repository.find(schema.client_id)
        except InstanceNotFoundError:
            raise InstanceNotFoundError(f"Cannot create bill: Client {schema.client_id} not found")

        return super().save(schema)

    def delete(self, id_key: int) -> None:
        """
        Delete bill safely checking for associated orders.
        """
        # Verificar si hay órdenes usando esta factura
        stmt = select(OrderModel).where(OrderModel.bill_id == id_key).limit(1)
        has_orders = self._repository.session.scalars(stmt).first()

        if has_orders:
            logger.warning(f"Attempt to delete bill {id_key} attached to an order.")
            raise ValueError("Cannot delete bill: It is associated with an existing order. Delete the order first.")

        logger.info(f"Deleting bill {id_key}")
        super().delete(id_key)
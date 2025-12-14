from sqlalchemy import Column, String
from sqlalchemy.orm import relationship

from models.base_model import BaseModel


class ClientModel(BaseModel):
    __tablename__ = "clients"

    # CORRECCIÓN: Datos obligatorios no pueden ser nulos en la DB
    name = Column(String, index=True, nullable=False)
    lastname = Column(String, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    telephone = Column(String, nullable=True)  # El teléfono puede ser opcional

    # Relación cascade correcta para direcciones (si borras cliente, se borran sus direcciones)
    addresses = relationship("AddressModel", back_populates="client", cascade="all, delete-orphan", lazy="select")
    
    # Relaciones protegidas (sin cascade delete, para no perder historial)
    orders = relationship("OrderModel", back_populates="client", lazy="select")
    bills = relationship("BillModel", back_populates="client", lazy="select")
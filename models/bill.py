from sqlalchemy import Column, String, Float, Date, Enum, Integer, ForeignKey
from sqlalchemy.orm import relationship

from models.base_model import BaseModel
from models.enums import PaymentType


class BillModel(BaseModel):
    __tablename__ = "bills"

    # CORRECCIÓN: Agregamos nullable=False para asegurar integridad de datos
    bill_number = Column(String, unique=True, index=True, nullable=False)
    discount = Column(Float, default=0.0)
    date = Column(Date, nullable=False)
    total = Column(Float, nullable=False, default=0.0)
    payment_type = Column(Enum(PaymentType), nullable=False)
    client_id = Column(Integer, ForeignKey('clients.id_key'), index=True, nullable=False)

    # Relationships
    order = relationship('OrderModel', back_populates='bill', uselist=False, lazy="select")
    client = relationship('ClientModel', back_populates='bills', lazy="select")
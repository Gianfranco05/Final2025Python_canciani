from sqlalchemy import Column, Float, DateTime, Enum, Integer, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime

from models.base_model import BaseModel
from models.enums import DeliveryMethod, Status


class OrderModel(BaseModel):
    __tablename__ = "orders"

    # CORRECCIÓN: Agregamos nullable=False y default para integridad
    date = Column(DateTime, index=True, nullable=False, default=datetime.utcnow)
    total = Column(Float, nullable=False, default=0.0)
    
    delivery_method = Column(Enum(DeliveryMethod), index=True, nullable=False)
    status = Column(Enum(Status), index=True, nullable=False, default=Status.PENDING)
    
    client_id = Column(Integer, ForeignKey('clients.id_key'), index=True, nullable=False)
    bill_id = Column(Integer, ForeignKey('bills.id_key'), index=True, nullable=False)

    order_details = relationship("OrderDetailModel", back_populates="order", cascade="all, delete-orphan",
                                 lazy="select")
    client = relationship("ClientModel", back_populates="orders", lazy="select")
    bill = relationship("BillModel", back_populates="order", lazy="select")
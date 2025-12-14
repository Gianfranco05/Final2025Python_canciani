from sqlalchemy import Column, Float, ForeignKey, Integer
from sqlalchemy.orm import relationship

from models.base_model import BaseModel


class OrderDetailModel(BaseModel):
    __tablename__ = "order_details"

    # CORRECCIÓN: Cantidad y Precio no pueden ser nulos nunca
    quantity = Column(Integer, nullable=False, default=1)
    price = Column(Float, nullable=False) 
    
    order_id = Column(Integer, ForeignKey("orders.id_key"), index=True, nullable=False)
    product_id = Column(Integer, ForeignKey("products.id_key"), index=True, nullable=False)

    order = relationship("OrderModel", back_populates="order_details", lazy="select")
    product = relationship("ProductModel", back_populates="order_details", lazy="select")
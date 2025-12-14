"""
Module for the AddressModel class.
"""

from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship

from models.base_model import BaseModel


class AddressModel(BaseModel):
    """
    AddressModel class with attributes and relationships.
    """
    __tablename__ = 'addresses'

    # CORRECCIÓN: Una dirección sin calle, número o ciudad no es válida
    street = Column(String, index=True, nullable=False)
    number = Column(String, nullable=False)
    city = Column(String, nullable=False)
    
    client_id = Column(Integer, ForeignKey('clients.id_key'), index=True, nullable=False)
    client = relationship('ClientModel', back_populates='addresses', lazy='select')
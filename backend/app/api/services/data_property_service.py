from app.api.models.data_property import DataProperty
from app.api.repos.data_property_repository import DataPropertyRepository
from app.api.services.base_service import BaseService


class DataPropertyService(BaseService[DataProperty]):
    def __init__(self, session):
        super().__init__(DataProperty, session, DataPropertyRepository)

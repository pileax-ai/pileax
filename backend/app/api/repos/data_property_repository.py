from app.api.models.data_property import DataProperty
from app.api.repos.base_repository import BaseRepository


class DataPropertyRepository(BaseRepository[DataProperty]):
    def __init__(self, model, session):
        super().__init__(model, session)

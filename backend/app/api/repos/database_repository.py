from app.api.models.database import Database
from app.api.repos.base_repository import BaseRepository


class DatabaseRepository(BaseRepository[Database]):
    def __init__(self, model, session):
        super().__init__(model, session)

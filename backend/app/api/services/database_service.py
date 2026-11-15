from uuid import UUID

from fastapi import HTTPException

from app.api.models.database import Database
from app.api.repos.database_repository import DatabaseRepository
from app.api.services.base_service import BaseService
from app.api.services.data_view_service import DataViewService


class DatabaseService(BaseService[Database]):
    def __init__(self, session):
        super().__init__(Database, session, DatabaseRepository)
        self.data_view_service = DataViewService(session)

    def get_database_views(self, database_id: UUID) -> dict:
        result = self.data_view_service.get_database_views(database_id)
        if result is None:
            raise HTTPException(status_code=404, detail="Database not found")
        return result

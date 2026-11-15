from typing import Any
from uuid import UUID

from app.api.models.data_view import DataView
from app.api.repos.data_view_repository import DataViewRepository
from app.api.services.base_service import BaseService


class DataViewService(BaseService[DataView]):
    def __init__(self, session):
        super().__init__(DataView, session, DataViewRepository)

    def get_database_views(self, database_id: UUID) -> dict[str, Any] | None:
        return self.repo.get_database_views(database_id)

    def duplicate(self, id: UUID, user_id: UUID, workspace_id: UUID) -> DataView:
        obj = self.get(id)
        obj_dict = obj.model_dump(
            exclude={"workspace_id", "user_id"},
        )
        obj_dict.pop("id", None)
        obj_dict.pop("created_time", None)
        obj_dict.pop("updated_time", None)
        obj_dict["user_id"] = user_id
        obj_dict["workspace_id"] = workspace_id

        return self.create(DataView(**obj_dict))

    def get_details(self, id: UUID) -> dict | None:
        return self.repo.get_details(id)

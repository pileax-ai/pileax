from uuid import UUID

from fastapi import HTTPException

from app.api.controllers.base_controller import BaseController
from app.api.controllers.data_view_controller import DataViewController
from app.api.deps import CurrentUser, CurrentWorkspace, SessionDep
from app.api.models.data_source import DataSource, DataSourceCreate, DataSourceDetails, DataSourceUpdate
from app.api.models.data_view import DataView, DataViewCreate
from app.api.models.owner import Owner
from app.api.models.query import PaginationQuery, QueryResult
from app.api.services.data_source_service import DataSourceService
from app.api.services.note_service import NoteService


class DataSourceController(BaseController[DataSource, DataSourceCreate, DataSourceUpdate]):
    def __init__(self, session: SessionDep, user: CurrentUser, workspace: CurrentWorkspace):
        super().__init__(DataSource, session, user, workspace)
        self.service = DataSourceService(session)
        self.note_service = NoteService(session)
        self.ndv_controller = DataViewController(session, user, workspace)

    def init(self, item_in: DataSourceCreate) -> DataView:
        """
        Initialize a data source with default data view
            - data source
            - data view
        """
        # Create data source
        data_source = super().save(item_in)

        # Create default data view
        data_view = self.ndv_controller.save(
            DataViewCreate(database_id=item_in.database_id, data_source_id=data_source.id, sort_key=1000.0)
        )

        return data_view

    def restore(self, id: UUID) -> DataView:
        data_source = self.get(id)
        return self.ndv_controller.find_one(
            {
                "database_id": data_source.database_id,
                "data_source_id": data_source.id,
            }
        )

    def save_details(self, item_in: DataSourceCreate) -> DataSourceDetails:
        obj = super().save(item_in)
        return self.service.get_details(obj.id)

    def update_details(self, item_in: DataSourceUpdate) -> DataSourceDetails:
        obj = super().update(item_in)
        return self.service.get_details(obj.id)

    def get_details(self, id: UUID) -> DataSourceDetails:
        details = self.service.get_details(id)
        if details is None:
            raise HTTPException(status_code=404, detail="Data source not found")

        obj = DataSource(**details)
        self.service.check_read_permission(Owner(workspace=self.workspace, user_id=self.user.id), obj)
        return details

    def query_details(self, query: PaginationQuery) -> QueryResult:
        if query.condition.get("userId") is None:
            query.condition["userId"] = self.user.id
        if query.condition.get("workspaceId") is None:
            query.condition["workspaceId"] = self.workspace_id
        return self.service.query_details(query)

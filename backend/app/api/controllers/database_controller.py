from uuid import UUID

from app.api.controllers.base_controller import BaseController
from app.api.controllers.data_source_controller import DataSourceController
from app.api.controllers.data_view_controller import DataViewController
from app.api.deps import CurrentUser, CurrentWorkspace, SessionDep
from app.api.models.data_source import DataSourceCreate
from app.api.models.data_view import DataViewCreate
from app.api.models.database import Database, DatabaseCreate, DatabaseInit, DatabaseUpdate
from app.api.services.database_service import DatabaseService


class DatabaseController(BaseController[Database, DatabaseCreate, DatabaseUpdate]):
    def __init__(self, session: SessionDep, user: CurrentUser, workspace: CurrentWorkspace):
        super().__init__(Database, session, user, workspace)
        self.service = DatabaseService(session)

    def init(self, item_in: DatabaseInit):
        # create database
        database = super().save(
            DatabaseCreate(
                target_id=item_in.target_id,
                target_type=item_in.target_type,
            )
        )

        # data source
        data_source_controller = DataSourceController(self.session, self.user, self.workspace)
        source_id = item_in.source_id
        if source_id:
            data_source = data_source_controller.get(source_id, raise_exception=False)
            if data_source is None:
                source_id = None
        if source_id is None:
            data_source = data_source_controller.save(
                DataSourceCreate(
                    id=item_in.source_id,
                    target_id=item_in.target_id,
                    name=item_in.source_name,
                )
            )

        # creat default view
        data_view_controller = DataViewController(self.session, self.user, self.workspace)
        data_view = data_view_controller.save(
            DataViewCreate(database_id=database.id, data_source_id=data_source.id, type=item_in.view_layout)
        )

        return data_view

    def get_database_views(self, id: UUID):
        return self.service.get_database_views(id)

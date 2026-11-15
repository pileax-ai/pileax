from typing import Any

from app.api.controllers.base_controller import BaseController
from app.api.deps import CurrentUser, CurrentWorkspace, SessionDep
from app.api.models.data_view import DataView, DataViewCreate, DataViewUpdate
from app.api.services.data_view_service import DataViewService


class DataViewController(BaseController[DataView, DataViewCreate, DataViewUpdate]):
    def __init__(self, session: SessionDep, user: CurrentUser, workspace: CurrentWorkspace):
        super().__init__(DataView, session, user, workspace)
        self.service = DataViewService(session)

    def save_details(self, item_in: DataViewCreate) -> Any:
        obj = super().save(item_in)
        return self.service.get_details(obj.id)

    def update_details(self, item_in: DataViewUpdate) -> Any:
        obj = super().update(item_in, exclude_defaults=False)
        return self.service.get_details(obj.id)

from app.api.controllers.base_controller import BaseController
from app.api.deps import CurrentUser, CurrentWorkspace, SessionDep
from app.api.models.data_property import DataProperty, DataPropertyCreate, DataPropertyUpdate


class DataPropertyController(BaseController[DataProperty, DataPropertyCreate, DataPropertyUpdate]):
    def __init__(self, session: SessionDep, user: CurrentUser, workspace: CurrentWorkspace):
        super().__init__(DataProperty, session, user, workspace)

from app.api.controllers.base_controller import BaseController
from app.api.deps import CurrentUser, CurrentWorkspace, SessionDep
from app.api.models.data_property import DataProperty, DataPropertyCreate, DataPropertyUpdate
from app.api.models.enums import DataType, NoteRole, Status
from app.api.models.query import PaginationQuery, QueryResult
from app.api.services.note_service import NoteService


class DataPropertyController(BaseController[DataProperty, DataPropertyCreate, DataPropertyUpdate]):
    def __init__(self, session: SessionDep, user: CurrentUser, workspace: CurrentWorkspace):
        super().__init__(DataProperty, session, user, workspace)
        self.note_service = NoteService(session)

    def save(self, item_in: DataPropertyCreate) -> DataProperty:
        property = super().save(item_in)

        if property.type == DataType.RELATION and isinstance(property.config, dict):
            target_source = property.config.get("targetSource")
            if target_source:
                notes = self.note_service.find_all(
                    {
                        "role": NoteRole.DATA_ROW.value,
                        "data_source_id": target_source,
                        "status": Status.ACTIVE.value,
                    }
                )
                options = [
                    {
                        "label": note.title,
                        "icon": note.icon,
                        "value": note.id,
                    }
                    for note in notes
                ]
                property.config = {**property.config, "options": options}

        return property

    def query(self, query: PaginationQuery) -> QueryResult[DataProperty]:
        res = super().query(query)
        properties = res.list
        options_cache: dict[str, list[dict]] = {}

        for item in properties:
            if item.type == DataType.RELATION and isinstance(item.config, dict):
                target_source = item.config.get("targetSource")
                if not target_source:
                    continue

                if target_source not in options_cache:
                    notes = self.note_service.find_all(
                        {
                            "role": NoteRole.DATA_ROW.value,
                            "data_source_id": target_source,
                            "status": Status.ACTIVE.value,
                        }
                    )
                    options_cache[target_source] = [
                        {
                            "label": note.title,
                            "icon": note.icon,
                            "value": note.id,
                        }
                        for note in notes
                    ]

                item.config = {**item.config, "options": options_cache[target_source]}

        return res

import uuid
from typing import Any, Optional

from app.api.controllers.base_controller import BaseController
from app.api.deps import CurrentUser, CurrentWorkspace, SessionDep
from app.api.models.enums import NoteRole, Status
from app.api.models.note import Note, NoteCreate, NoteFavorite, NoteUpdate
from app.api.models.owner import Owner
from app.api.models.query import PaginationQuery, QueryResult
from app.api.services.note_service import NoteService
from app.api.services.note_share_service import NoteShareService
from app.api.services.note_version_service import NoteVersionService
from app.api.services.user_note_service import UserNoteService


class NoteController(BaseController[Note, NoteCreate, NoteUpdate]):
    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        workspace: CurrentWorkspace,
    ):
        super().__init__(Note, session, user, workspace)
        self.service = NoteService(session)
        self.user_note_service = UserNoteService(session)

    def get(self, id: uuid.UUID, filter_by_workspace=True) -> Any:
        obj = self.service.get_details(id)
        if filter_by_workspace:
            self.service.check_read_permission(Owner(user_id=self.user.id, workspace=self.workspace), obj)
        else:
            self.service.check_read_permission(Owner(user_id=self.user.id), obj)

        return obj

    def save(self, item_in: NoteCreate) -> Any:
        item_in.last_edit_by = self.user.id
        obj = super().save(item_in)
        return self.service.get_details(obj.id)

    def favorite(self, item_in: NoteFavorite) -> Any:
        obj = super().get(item_in.id)
        self.user_note_service.favorite(obj.id, self.user.id, item_in.favorite)
        return self.get(item_in.id)

    def create_from_template(self, item_in: NoteCreate) -> Any:
        """
        Create note from template
        """
        styles = item_in.styles
        if styles is None or styles.get("templateId") is None:
            return self.save(item_in)

        template_id = styles.get("templateId")
        note = super().get(uuid.UUID(template_id), raise_exception=False)
        if note is None:
            return self.save(item_in)

        return super().save(
            NoteCreate(
                id=item_in.id,
                parent=item_in.parent,
                scope=item_in.scope,
                role=item_in.role,
                type=item_in.type,
                data_source_id=item_in.data_source_id,
                styles=(note.styles or {}) | styles,
                title=item_in.title or f"{note.title}(1)",
                content=note.content,
                content_markdown=note.content_markdown,
                content_cover=note.content_cover,
                doc=note.doc,
                icon=note.icon,
                cover=note.cover,
                properties=note.properties,
            )
        )

    def duplicate(self, id: uuid.UUID) -> Note:
        note = super().get(id)
        return super().save(
            NoteCreate(
                parent=note.parent,
                title=f"{note.title}(1)",
                content=note.content,
                content_markdown=note.content_markdown,
                content_cover=note.content_cover,
                icon=note.icon,
                cover=note.cover,
                styles=note.styles,
                doc=note.doc,
                scope=note.scope,
                role=note.role,
                type=note.type,
                data_source_id=note.data_source_id,
                properties=note.properties,
            )
        )

    def delete(self, id: uuid.UUID) -> Any:
        self.service.update(id, {"status": Status.INACTIVE})
        return None

    def delete_permanently(self, id: uuid.UUID) -> Any:
        note_share_service = NoteShareService(self.session)
        note_version_service = NoteVersionService(self.session)

        super().delete(id)
        self.user_note_service.delete_note(id, self.user.id)
        note_share_service.delete_note(id, self.user.id)
        note_version_service.delete_by_note(id, self.user.id)

        return None

    def query_my(self, query: PaginationQuery) -> QueryResult[Note]:
        """
        Query my notes in current workspace
        1. Note created by myself
        2. Note shared by team
        """
        query.condition["workspaceId"] = self.workspace_id
        return self.service.query_my(query, self.user.id)

    def query_row(self, query: PaginationQuery) -> QueryResult[Note]:
        """
        Query row notes in current workspace
        1. Note created by myself
        2. Note shared by team
        """
        query.condition["role"] = NoteRole.DATA_ROW.value
        return super().query(query)

    def query_template(self, query: PaginationQuery) -> QueryResult[Note]:
        """
        Query row notes in current workspace
        1. Note created by myself
        2. Note shared by team
        """
        query.condition["role"] = NoteRole.TEMPLATE_ROW.value
        return super().query(query)

    def find_all_by_workspace(self, condition: Optional[dict[str, object]] = None) -> list:
        """
        Find all my notes in current workspace
        1. Note created by myself
        2. Note shared by team
        """
        return self.service.find_all_by_workspace(self.user.id, self.workspace_id, condition)

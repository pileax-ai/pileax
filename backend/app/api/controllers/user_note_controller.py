from typing import Any
from uuid import UUID

from app.api.controllers.base_controller import BaseController
from app.api.deps import CurrentUser, CurrentWorkspace, SessionDep
from app.api.models.owner import Owner
from app.api.models.user_note import UserNote, UserNoteCreate, UserNoteUpdate
from app.api.services.user_note_service import UserNoteService


class UserNoteController(BaseController[UserNote, UserNoteCreate, UserNoteUpdate]):
    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        workspace: CurrentWorkspace,
    ):
        super().__init__(UserNote, session, user, workspace)
        self.service = UserNoteService(session)

    def save(self, item: UserNoteCreate) -> UserNote:
        book = self.service.get_user_book(self.user.id, item.book_id)
        if book:
            return book
        return super().save(item)

    def delete(self, id: UUID) -> Any:
        return self.service.delete_by_owner(Owner(user_id=self.user.id, workspace_id=self.workspace_id), id)

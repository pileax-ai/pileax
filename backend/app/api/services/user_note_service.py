from uuid import UUID

from sqlalchemy import delete

from app.api.models.user_note import UserNote
from app.api.repos.user_note_repository import UserNoteRepository
from app.api.services.base_service import BaseService


class UserNoteService(BaseService[UserNote]):
    def __init__(self, session):
        super().__init__(UserNote, session, UserNoteRepository)

    def favorite(self, note_id: UUID, user_id: UUID, favorite: int) -> UserNote:
        obj = self.find_one({"user_id": user_id, "note_id": note_id})
        if obj:
            return self.update(obj.id, {"favorite": favorite})
        else:
            return self.create(UserNote(note_id=note_id, user_id=user_id, favorite=favorite))

    def delete_note(self, note_id: UUID, user_id: UUID):
        stmt = delete(UserNote).where(
            UserNote.note_id == note_id,
            UserNote.user_id == user_id,
        )
        self.session.exec(stmt)
        self.session.commit()

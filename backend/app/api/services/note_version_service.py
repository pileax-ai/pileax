from uuid import UUID

from sqlalchemy import delete

from app.api.models.note_version import NoteVersion
from app.api.models.query import PaginationQuery
from app.api.repos.note_version_repository import NoteVersionRepository
from app.api.services.base_service import BaseService


class NoteVersionService(BaseService[NoteVersion]):
    def __init__(self, session):
        super().__init__(NoteVersion, session, NoteVersionRepository)

    def query_details(self, query: PaginationQuery):
        return self.repo.query_details(query)

    def delete_by_note(self, note_id: UUID, user_id: UUID):
        stmt = delete(NoteVersion).where(
            NoteVersion.note_id == note_id,
            NoteVersion.user_id == user_id,
        )
        self.session.exec(stmt)
        self.session.commit()

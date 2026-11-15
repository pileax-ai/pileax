from app.api.models.user_note import UserNote
from app.api.repos.base_repository import BaseRepository


class UserNoteRepository(BaseRepository[UserNote]):
    def __init__(self, model, session):
        super().__init__(model, session)

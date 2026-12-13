import uuid

from sqlmodel import Field, UniqueConstraint

from app.api.models.base import BaseApiModel, BaseMixin, BaseSQLModel, JSONString, uuid_field


class UserNote(BaseSQLModel, BaseMixin, table=True):
    __tablename__ = "user_note"
    __table_args__ = (UniqueConstraint("user_id", "note_id", name="unique_user_note_user_id_note_id"),)

    note_id: uuid.UUID = uuid_field()
    user_id: uuid.UUID = uuid_field()
    favorite: int | None = Field(default=0, ge=0, le=1, description="Favorite: 0.no, 1.yes")
    extra: dict | None = Field(default=None, sa_type=JSONString)


class UserNoteBase(BaseApiModel):
    id: uuid.UUID | None = Field(default_factory=uuid.uuid4)
    user_id: uuid.UUID | None = None
    note_id: uuid.UUID | None = None
    favorite: int | None = None


class UserNoteCreate(UserNoteBase):
    pass


class UserNoteUpdate(BaseApiModel):
    id: uuid.UUID
    favorite: int | None = None
    extra: dict | None = None


class UserNotePublic(UserNoteUpdate, BaseMixin):
    pass

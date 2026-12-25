import uuid

from pydantic import field_validator
from sqlalchemy import Column, Index, LargeBinary
from sqlmodel import Field, Integer, String, text

from app.api.models.base import BaseApiModel, BaseMixin, BaseSQLModel, JSONString, uuid_field
from app.api.models.enums import NoteRole, NoteType, Scope, Status


class Note(BaseSQLModel, BaseMixin, table=True):
    """
    Note serves as:
        - page
        - database
        - database_row
    """

    __table_args__ = (
        Index("ix_note_workspace_status_update_time", "workspace_id", "status", "update_time"),
        Index("ix_note_parent_status", "parent", "status"),
        Index("ix_note_workspace_user_status", "workspace_id", "user_id", "status"),
        Index("ix_note_workspace_scope_status", "workspace_id", "scope", "status"),
        Index("ix_note_data_source_id", "data_source_id"),
        Index("ix_note_ref_id", "ref_id"),
    )
    workspace_id: uuid.UUID = uuid_field()
    user_id: uuid.UUID = uuid_field()
    parent: uuid.UUID | None = uuid_field(default_none=True)
    title: str = Field(..., max_length=255, description="Note title")
    content: dict = Field(..., sa_type=JSONString, description="Note JSON content")
    content_markdown: str | None = Field(default=None, description="Note Markdown content")
    doc: bytes | None = Field(default=None, sa_column=Column(LargeBinary), description="Yjs binary state")
    icon: str | None = Field(default=None)
    cover: str | None = Field(default=None)
    styles: dict | None = Field(default=None, sa_type=JSONString)
    ref_id: str | None = Field(default=None)
    ref_type: str | None = Field(default="general", description="Ref type: general, chat, book, etc.")
    last_edit_by: uuid.UUID | None = uuid_field(default_none=True)
    scope: int | None = Field(
        default=Scope.OWNER, sa_type=Integer, sa_column_kwargs={"server_default": text(str(Scope.OWNER))}
    )
    status: int = Field(
        default=Status.ACTIVE, sa_type=Integer, sa_column_kwargs={"server_default": text(str(Status.ACTIVE))}
    )

    # Database
    role: str | None = Field(
        default=NoteRole.NOTE, sa_type=String, sa_column_kwargs={"server_default": NoteRole.NOTE.value}
    )
    type: str | None = Field(
        default=NoteType.PAGE, sa_type=String, sa_column_kwargs={"server_default": NoteType.PAGE.value}
    )

    # Database Row
    data_source_id: uuid.UUID | None = uuid_field(default_none=True)
    properties: dict | None = Field(default=None, sa_type=JSONString)
    content_cover: str | None = Field(default=None)


class NoteBase(BaseApiModel):
    id: uuid.UUID | None = Field(default_factory=uuid.uuid4)
    parent: uuid.UUID | None = None
    title: str | None = None
    content: dict | None = None
    content_markdown: str | None = None
    icon: str | None = None
    cover: str | None = None
    content_cover: str | None = None
    styles: dict | None = None
    last_edit_by: uuid.UUID | None = None
    scope: int | None = Scope.OWNER
    role: str | None = None
    type: str | None = NoteType.PAGE

    @field_validator("parent", mode="before")
    def parse_empty_string_as_none(cls, v):
        if v == "":
            return None
        return v


class NoteCreate(NoteBase):
    doc: bytes | None = None
    content_markdown: str | None = None
    ref_id: str | None = None
    ref_type: str | None = None
    data_source_id: uuid.UUID | None = None
    properties: dict | None = None


class NoteUpdate(NoteBase):
    id: uuid.UUID
    properties: dict | None = None
    status: int | None = None


class NoteFavorite(BaseApiModel):
    id: uuid.UUID
    favorite: int


class NotePublic(NoteBase, BaseMixin):
    user_id: uuid.UUID
    workspace_id: uuid.UUID
    ref_id: str | None = None
    ref_type: str | None = None
    data_source_id: uuid.UUID | None = None
    properties: dict | None = None
    content_cover: str | None = None
    favorite: int | None = None


class NoteDetails(NotePublic, BaseMixin):
    pass


class NoteSimple(BaseApiModel, BaseMixin):
    id: uuid.UUID
    parent: uuid.UUID | None = None
    title: str | None = None
    icon: str | None = None
    type: str | None = None
    scope: int | None = Scope.OWNER
    favorite: int | None = None


class NoteListDetails(NoteSimple, BaseMixin):
    user_name: str | None = None
    user_avatar: str | None = None
    parent_title: str | None = None
    parent_icon: str | None = None
    has_children: bool | None = None


class NoteRow(BaseApiModel, BaseMixin):
    id: uuid.UUID
    parent: uuid.UUID | None = None
    title: str | None = None
    icon: str | None = None
    content_cover: str | None = None
    cover: str | None = None
    styles: dict | None = None
    properties: dict | None = None

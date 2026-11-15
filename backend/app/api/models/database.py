import uuid

from sqlmodel import Field, String

from app.api.models.base import BaseApiModel, BaseMixin, BaseSQLModel, JSONString, uuid_field
from app.api.models.data_source import DataSourceDetails
from app.api.models.data_view import DataViewPublic
from app.api.models.enums import DatabaseTargetType


class Database(BaseSQLModel, BaseMixin, table=True):
    workspace_id: uuid.UUID = uuid_field()
    user_id: uuid.UUID = uuid_field()
    target_id: uuid.UUID = uuid_field()
    target_type: str | None = Field(
        default=DatabaseTargetType.NOTE,
        sa_type=String,
        sa_column_kwargs={"server_default": DatabaseTargetType.NOTE.value},
    )
    properties: dict | None = Field(default=None, sa_type=JSONString)


class DatabaseBase(BaseApiModel):
    id: uuid.UUID | None = Field(default_factory=uuid.uuid4)


class DatabaseInit(BaseApiModel):
    target_id: uuid.UUID
    target_type: str | None = DatabaseTargetType.NOTE
    source_id: uuid.UUID | None = None
    source_name: str | None = None
    view_layout: str | None = None


class DatabaseCreate(DatabaseBase):
    target_id: uuid.UUID
    target_type: str | None = DatabaseTargetType.NOTE


class DatabaseUpdate(DatabaseBase):
    target_id: uuid.UUID | None = None
    target_type: str | None = DatabaseTargetType.NOTE
    properties: dict | None = None


class DatabasePublic(DatabaseUpdate, BaseMixin):
    pass


class DatabaseView(DataViewPublic):
    source: DataSourceDetails | None = None


class DatabaseViews(DatabaseUpdate, BaseMixin):
    views: list[DatabaseView] | None = None

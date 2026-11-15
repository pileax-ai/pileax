import uuid

from sqlmodel import Field

from app.api.models.base import BaseApiModel, BaseMixin, BaseSQLModel, JSONString, uuid_field


class DataSource(BaseSQLModel, BaseMixin, table=True):
    __tablename__ = "data_source"
    workspace_id: uuid.UUID = uuid_field()
    user_id: uuid.UUID = uuid_field()
    target_id: uuid.UUID | None = uuid_field(default_none=True)
    name: str | None = Field(default=None, max_length=255)
    icon: str | None = Field(default=None)
    config: dict | None = Field(default=None, sa_type=JSONString)


class DataSourceBase(BaseApiModel):
    id: uuid.UUID | None = Field(default_factory=uuid.uuid4)
    name: str | None = None
    icon: str | None = None
    config: dict | None = Field(default=None, sa_type=JSONString)


class DataSourceCreate(DataSourceBase):
    target_id: uuid.UUID | None = None


class DataSourceUpdate(DataSourceBase):
    id: uuid.UUID


class DataSourcePublic(DataSourceCreate, BaseMixin):
    pass


class DataSourceDetails(DataSourceCreate, BaseMixin):
    page_title: str | None = None
    page_icon: str | None = None
    page_scope: int | None = None

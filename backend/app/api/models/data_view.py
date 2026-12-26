import uuid

from sqlmodel import Field, String

from app.api.models.base import BaseApiModel, BaseMixin, BaseSQLModel, JSONString, uuid_field
from app.api.models.data_source import DataSourceDetails
from app.api.models.enums import DataLayout


class DataView(BaseSQLModel, BaseMixin, table=True):
    __tablename__ = "data_view"
    workspace_id: uuid.UUID = uuid_field()
    user_id: uuid.UUID = uuid_field()
    database_id: uuid.UUID = uuid_field()
    data_source_id: uuid.UUID = uuid_field()
    name: str | None = Field(default=None, max_length=255)
    icon: str | None = Field(default=None)
    layout: str | None = Field(
        default=DataLayout.TABLE, sa_type=String, sa_column_kwargs={"server_default": DataLayout.TABLE.value}
    )
    filter: dict | None = Field(default=None, sa_type=JSONString)
    sort: dict | None = Field(default=None, sa_type=JSONString)
    config: dict | None = Field(default=None, sa_type=JSONString)
    sort_key: float | None = Field(default=0.0)


class DataViewBase(BaseApiModel):
    id: uuid.UUID | None = Field(default_factory=uuid.uuid4)
    name: str | None = None
    icon: str | None = None
    layout: str | None = DataLayout.TABLE
    data_source_id: uuid.UUID | None = None
    filter: dict | None = None
    sort: dict | None = None
    sort_key: float | None = None

    """
    config:
      columnSizing: dict
      columnOrder: list
      columnVisibility: dict
      cardSize: str
      templateId: uuid.UUID
    """
    config: dict | None = None


class DataViewCreate(DataViewBase):
    database_id: uuid.UUID
    data_source_id: uuid.UUID
    sort_key: float | None = 1000.0


class DataViewUpdate(DataViewBase):
    id: uuid.UUID


class DataViewPublic(DataViewUpdate, BaseMixin):
    database_id: uuid.UUID


class DataViewDetails(DataViewUpdate, BaseMixin):
    source: DataSourceDetails | None = None

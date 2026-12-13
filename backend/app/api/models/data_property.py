import uuid

from sqlmodel import Field, String

from app.api.models.base import BaseApiModel, BaseMixin, BaseSQLModel, JSONString, uuid_field
from app.api.models.enums import DataType


class DataProperty(BaseSQLModel, BaseMixin, table=True):
    __tablename__ = "data_property"
    workspace_id: uuid.UUID = uuid_field()
    user_id: uuid.UUID = uuid_field()
    data_source_id: uuid.UUID = uuid_field()
    name: str = Field(..., max_length=255)
    label: str | None = Field(default=None, max_length=255)
    description: str | None = Field(default=None, max_length=255)
    icon: str | None = Field(default=None)
    type: str | None = Field(
        default=DataType.TEXT, sa_type=String, sa_column_kwargs={"server_default": DataType.TEXT.value}
    )
    config: dict | None = Field(default=None, sa_type=JSONString)
    sort_key: float | None = Field(default=0.0)


class DataPropertyBase(BaseApiModel):
    id: uuid.UUID | None = Field(default_factory=uuid.uuid4)
    type: str | None = None
    label: str | None = None
    description: str | None = None
    icon: str | None = None
    config: dict | None = None
    sort_key: float | None = None


class DataPropertyCreate(DataPropertyBase):
    data_source_id: uuid.UUID
    type: str
    name: str


class DataPropertyUpdate(DataPropertyBase):
    id: uuid.UUID


class DataPropertyPublic(DataPropertyCreate, BaseMixin):
    pass

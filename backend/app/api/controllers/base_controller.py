from typing import Any, Generic, Optional, TypeVar
from uuid import UUID

from pydantic import BaseModel
from sqlmodel import SQLModel

from app.api.models.owner import Owner
from app.api.models.query import PaginationQuery, QueryResult
from app.api.models.user import User
from app.api.models.workspace import WorkspaceDetails
from app.api.repos.base_repository import BaseRepository
from app.api.services.base_service import BaseService

ModelType = TypeVar("ModelType", bound=SQLModel)
CreateSchemaType = TypeVar("CreateSchemaType", bound=BaseModel)
UpdateSchemaType = TypeVar("UpdateSchemaType", bound=BaseModel)


class BaseController(Generic[ModelType, CreateSchemaType, UpdateSchemaType]):
    def __init__(
        self,
        model: type[ModelType],
        session,
        user: User,
        workspace: Optional[WorkspaceDetails] = None,
    ):
        self.model = model
        self.session = session
        self.user = user
        self.workspace = workspace
        self.workspace_id = workspace.id if workspace else None
        self.service = BaseService[ModelType](model, session, BaseRepository[ModelType])

    def save(self, item_in: CreateSchemaType) -> Any:
        item = item_in.model_dump(by_alias=True)
        id = item["id"]
        obj = self.service.get(id, raise_exception=False)
        if obj:
            update_dict = item_in.model_dump(exclude_unset=True, exclude_none=True, exclude_defaults=True)
            return self.service.update(id, update_dict)
        else:
            if hasattr(self.model, "tenant_id") and item.get("tenant_id") is None:
                if self.workspace:
                    item["tenantId"] = self.workspace.tenant_id
            if hasattr(self.model, "workspace_id") and item.get("workspace_id") is None:
                item["workspaceId"] = self.workspace_id
            if hasattr(self.model, "user_id"):
                item["userId"] = self.user.id
            return self.service.create(self.model(**item))

    def get(self, id: UUID, filter_by_workspace=True, raise_exception=True) -> Any:
        if filter_by_workspace:
            return self.service.get_by_owner(Owner(user_id=self.user.id, workspace=self.workspace), id, raise_exception)
        else:
            return self.service.get_by_owner(Owner(user_id=self.user.id), id, raise_exception)

    def update(self, item_in: UpdateSchemaType, exclude_defaults=True) -> Any:
        return self.service.update_by_owner(
            Owner(workspace_id=self.workspace_id, user_id=self.user.id),
            item_in.id,
            item_in.model_dump(exclude_unset=True, exclude_none=True, exclude_defaults=exclude_defaults),
        )

    def update_by_user(self, item_in: UpdateSchemaType, exclude_defaults=True) -> Any:
        return self.service.update_by_owner(
            Owner(user_id=self.user.id),
            item_in.id,
            item_in.model_dump(exclude_unset=True, exclude_none=True, exclude_defaults=exclude_defaults),
        )

    def delete(self, id: UUID) -> Any:
        return self.service.delete_by_owner(Owner(workspace_id=self.workspace_id, user_id=self.user.id), id)

    def query(self, query: PaginationQuery, filter_by_user=False, filter_by_workspace=True) -> QueryResult[ModelType]:
        if filter_by_user and query.condition.get("userId") is None:
            query.condition["userId"] = self.user.id

        if filter_by_workspace and hasattr(self.model, "workspace_id") and query.condition.get("workspaceId") is None:
            query.condition["workspaceId"] = self.workspace_id

        return self.service.query(query)

    def query_by_tenant(self, query: PaginationQuery) -> Any:
        if hasattr(self.model, "tenant_id") and self.workspace:
            query.condition["tenantId"] = self.workspace.tenant_id
        return self.service.query(query)

    def find_one(self, condition: Optional[dict[str, object]] = None, raise_exception=False) -> ModelType:
        return self.service.find_one(condition, raise_exception=raise_exception)

    def find_all(self, condition: Optional[dict[str, object]] = None) -> list[ModelType]:
        return self.service.find_all(condition)

    def find_all_by_workspace(self) -> list[ModelType]:
        return self.service.find_all(
            {
                "workspace_id": self.workspace_id,
            }
        )

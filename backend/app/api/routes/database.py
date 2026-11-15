import uuid
from typing import Any

from fastapi import Depends

from app.api.controllers.database_controller import DatabaseController
from app.api.models.data_view import DataViewPublic
from app.api.models.database import DatabaseCreate, DatabaseInit, DatabasePublic, DatabaseUpdate, DatabaseViews
from app.api.models.query import PaginationQuery, QueryResult
from app.api.router import ApiRouter

router = ApiRouter(prefix="/database", tags=["Database"])


@router.api_post("", response_model=DatabasePublic)
async def save(item_in: DatabaseCreate, controller: DatabaseController = Depends()) -> Any:
    return controller.save(item_in)


@router.api_get("", response_model=DatabasePublic)
async def get(id: uuid.UUID, controller: DatabaseController = Depends()) -> Any:
    return controller.get(id)


@router.api_put("", response_model=DatabasePublic)
async def update(item_in: DatabaseUpdate, controller: DatabaseController = Depends()) -> Any:
    return controller.update(item_in)


@router.api_delete("")
async def delete(id: uuid.UUID, controller: DatabaseController = Depends()) -> Any:
    return controller.delete(id)


@router.api_post("/query", response_model=QueryResult[DatabasePublic])
async def query(query: PaginationQuery, controller: DatabaseController = Depends()) -> Any:
    return controller.query(query)


@router.api_post("/init", response_model=DataViewPublic)
async def init(item_in: DatabaseInit, controller: DatabaseController = Depends()) -> Any:
    return controller.init(item_in)


@router.api_get("/views", response_model=DatabaseViews)
async def get_database_views(id: uuid.UUID, controller: DatabaseController = Depends()) -> Any:
    return controller.get_database_views(id)

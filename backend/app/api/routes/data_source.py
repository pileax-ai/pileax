import uuid
from typing import Any

from fastapi import Depends

from app.api.controllers.data_source_controller import DataSourceController
from app.api.models.data_source import DataSourceCreate, DataSourceDetails, DataSourcePublic, DataSourceUpdate
from app.api.models.data_view import DataViewPublic
from app.api.models.query import PaginationQuery, QueryResult
from app.api.router import ApiRouter

router = ApiRouter(prefix="/data/source", tags=["DataSource"])


@router.api_get("", response_model=DataSourcePublic)
async def get(id: uuid.UUID, controller: DataSourceController = Depends()) -> Any:
    return controller.get(id)


@router.api_put("", response_model=DataSourcePublic)
async def update(item_in: DataSourceUpdate, controller: DataSourceController = Depends()) -> Any:
    return controller.update(item_in)


@router.api_delete("")
async def delete(id: uuid.UUID, controller: DataSourceController = Depends()) -> Any:
    return controller.delete(id)


@router.api_post("/query", response_model=QueryResult[DataSourcePublic])
async def query(query: PaginationQuery, controller: DataSourceController = Depends()) -> Any:
    return controller.query(query)


@router.api_post("/details", response_model=DataSourceDetails)
async def save_details(item_in: DataSourceCreate, controller: DataSourceController = Depends()) -> Any:
    return controller.save_details(item_in)


@router.api_put("/details", response_model=DataSourceDetails)
async def update_details(item_in: DataSourceUpdate, controller: DataSourceController = Depends()) -> Any:
    return controller.update_details(item_in)


@router.api_get("/details", response_model=DataSourceDetails)
async def get_details(id: uuid.UUID, controller: DataSourceController = Depends()) -> Any:
    return controller.get_details(id)


@router.api_post("/query/details", response_model=QueryResult[DataSourceDetails])
async def query_details(query: PaginationQuery, controller: DataSourceController = Depends()) -> Any:
    return controller.query_details(query)


@router.api_post("/init", response_model=DataViewPublic)
async def init(item_in: DataSourceCreate, controller: DataSourceController = Depends()) -> Any:
    return controller.init(item_in)


@router.api_get("/restore", response_model=DataViewPublic)
async def restore(id: uuid.UUID, controller: DataSourceController = Depends()) -> Any:
    return controller.restore(id)

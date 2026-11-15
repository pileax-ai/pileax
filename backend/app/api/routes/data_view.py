import uuid
from typing import Any

from fastapi import Depends

from app.api.controllers.data_view_controller import DataViewController
from app.api.models.data_view import DataViewCreate, DataViewDetails, DataViewPublic, DataViewUpdate
from app.api.models.query import PaginationQuery, QueryResult
from app.api.router import ApiRouter

router = ApiRouter(prefix="/data/view", tags=["DataView"])


@router.api_post("", response_model=DataViewPublic)
async def save(item_in: DataViewCreate, controller: DataViewController = Depends()) -> Any:
    return controller.save(item_in)


@router.api_get("", response_model=DataViewPublic)
async def get(id: uuid.UUID, controller: DataViewController = Depends()) -> Any:
    return controller.get(id)


@router.api_put("", response_model=DataViewPublic)
async def update(item_in: DataViewUpdate, controller: DataViewController = Depends()) -> Any:
    return controller.update(item_in)


@router.api_delete("")
async def delete(id: uuid.UUID, controller: DataViewController = Depends()) -> Any:
    return controller.delete(id)


@router.api_post("/query", response_model=QueryResult[DataViewPublic])
async def query(query: PaginationQuery, controller: DataViewController = Depends()) -> Any:
    return controller.query(query)


@router.api_post("/details", response_model=DataViewDetails)
async def save_details(item_in: DataViewCreate, controller: DataViewController = Depends()) -> Any:
    return controller.save_details(item_in)


@router.api_put("/details", response_model=DataViewDetails)
async def update_details(item_in: DataViewUpdate, controller: DataViewController = Depends()) -> Any:
    return controller.update_details(item_in)

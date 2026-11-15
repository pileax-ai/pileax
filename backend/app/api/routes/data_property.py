import uuid
from typing import Any

from fastapi import Depends

from app.api.controllers.data_property_controller import DataPropertyController
from app.api.models.data_property import DataPropertyCreate, DataPropertyPublic, DataPropertyUpdate
from app.api.models.query import PaginationQuery, QueryResult
from app.api.router import ApiRouter

router = ApiRouter(prefix="/data/property", tags=["DataProperty"])


@router.api_post("", response_model=DataPropertyPublic)
async def save(item_in: DataPropertyCreate, controller: DataPropertyController = Depends()) -> Any:
    return controller.save(item_in)


@router.api_get("", response_model=DataPropertyPublic)
async def get(id: uuid.UUID, controller: DataPropertyController = Depends()) -> Any:
    return controller.get(id)


@router.api_put("", response_model=DataPropertyPublic)
async def update(item_in: DataPropertyUpdate, controller: DataPropertyController = Depends()) -> Any:
    return controller.update(item_in)


@router.api_delete("")
async def delete(id: uuid.UUID, controller: DataPropertyController = Depends()) -> Any:
    return controller.delete(id)


@router.api_post("/query", response_model=QueryResult[DataPropertyPublic])
async def query(query: PaginationQuery, controller: DataPropertyController = Depends()) -> Any:
    return controller.query(query)

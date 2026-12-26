import uuid
from typing import Any

from fastapi import Depends, Request

from app.api.controllers.note_controller import NoteController
from app.api.models.note import (
    NoteCreate,
    NoteFavorite,
    NoteListDetails,
    NotePublic,
    NoteRow,
    NoteSimple,
    NoteUpdate,
)
from app.api.models.query import PaginationQuery, QueryResult
from app.api.router import ApiRouter

router = ApiRouter(prefix="/note", tags=["Note"])


@router.api_post("", response_model=NotePublic)
async def save(item_in: NoteCreate, controller: NoteController = Depends()) -> Any:
    return controller.save(item_in)


@router.api_get("", response_model=NotePublic)
async def get(id: uuid.UUID, controller: NoteController = Depends()) -> Any:
    return controller.get(id)


@router.api_put("", response_model=NotePublic)
async def update(item_in: NoteUpdate, controller: NoteController = Depends()) -> Any:
    return controller.update(item_in)


@router.api_delete("")
async def delete(id: uuid.UUID, controller: NoteController = Depends()) -> Any:
    return controller.delete(id)


@router.api_delete("/permanently")
async def delete_permanently(id: uuid.UUID, controller: NoteController = Depends()) -> Any:
    return controller.delete_permanently(id)


@router.api_post("/query", response_model=QueryResult[NoteListDetails])
async def query(query: PaginationQuery, controller: NoteController = Depends()) -> Any:
    return controller.query_my(query)


@router.api_post("/query/row", response_model=QueryResult[NoteRow])
async def query_row(query: PaginationQuery, controller: NoteController = Depends()) -> Any:
    return controller.query_row(query)


@router.api_post("/query/template", response_model=QueryResult[NoteRow])
async def query_template(query: PaginationQuery, controller: NoteController = Depends()) -> Any:
    return controller.query_template(query)


@router.api_get("/all", response_model=list[NoteSimple])
async def find_all(request: Request, controller: NoteController = Depends()) -> Any:
    condition: dict[str, Any] = {key: value for key, value in request.query_params.items() if value != ""}
    return controller.find_all_by_workspace(condition)


@router.api_post("/duplicate", response_model=NotePublic)
async def duplicated(id: uuid.UUID, controller: NoteController = Depends()) -> Any:
    return controller.duplicate(id)


@router.api_post("/favorite", response_model=NotePublic)
async def favorite(item_in: NoteFavorite, controller: NoteController = Depends()) -> Any:
    return controller.favorite(item_in)


@router.api_post("/template", response_model=NotePublic)
async def create_from_template(item_in: NoteCreate, controller: NoteController = Depends()) -> Any:
    return controller.create_from_template(item_in)

from typing import Any
from uuid import UUID

from sqlalchemy import select

from app.api.models.data_source import DataSource
from app.api.models.data_view import DataView
from app.api.models.database import Database
from app.api.models.note import Note
from app.api.repos.base_repository import BaseRepository


class DataViewRepository(BaseRepository[DataView]):
    def __init__(self, model, session):
        super().__init__(model, session)

    def get_details(self, id: UUID) -> dict | None:
        stmt = (
            select(DataView, DataSource, Note)
            .join(DataSource, DataSource.id == DataView.data_source_id)
            .join(Note, Note.id == DataSource.target_id)
            .where(DataView.id == id)
        )
        result = self.session.exec(stmt).first()
        if result:
            data_view, data_source, note = result
            return self.build_details(data_view, data_source, note)
        return None

    def get_database_views(self, database_id: UUID) -> dict[str, Any] | None:
        stmt = (
            select(Database, DataView, DataSource, Note)
            .outerjoin(DataView, DataView.database_id == Database.id)
            .outerjoin(DataSource, DataSource.id == DataView.data_source_id)
            .outerjoin(Note, Note.id == DataSource.target_id)
            .where(Database.id == database_id)
            .order_by(DataView.sort_key.asc())
        )

        results = self.session.exec(stmt).all()
        if not results:
            return None

        database_note = results[0][0]
        views: list[dict[str, Any]] = []
        seen_view_ids: set[UUID] = set()

        for _, view, source, note in results:
            if view is None or view.id in seen_view_ids:
                continue
            seen_view_ids.add(view.id)

            source_payload = None
            if source is not None:
                source_payload = {
                    **source.model_dump(),
                    "page_title": note.title if note is not None else None,
                    "page_icon": note.icon if note is not None else None,
                    "page_scope": note.scope if note is not None else None,
                }

            views.append(
                {
                    **view.model_dump(),
                    "source": source_payload,
                }
            )

        return {
            **database_note.model_dump(),
            "views": views,
        }

    @staticmethod
    def build_details(view: DataView, source: DataSource, note: Note) -> dict:
        return {
            **view.model_dump(),
            "source": {
                **source.model_dump(),
                "page_title": note.title if note is not None else None,
                "page_icon": note.icon if note is not None else None,
                "page_scope": note.scope if note is not None else None,
            },
        }

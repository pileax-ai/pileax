from itertools import starmap
from uuid import UUID

from sqlalchemy import func
from sqlmodel import select

from app.api.models.data_source import DataSource
from app.api.models.note import Note
from app.api.models.query import PaginationQuery, QueryResult
from app.api.repos.base_repository import BaseRepository
from app.libs.db_helper import DbHelper


class DataSourceRepository(BaseRepository[DataSource]):
    def __init__(self, model, session):
        super().__init__(model, session)

    def get_details(self, id: UUID) -> dict | None:
        stmt = (
            select(DataSource, Note)
            .join(Note, Note.id == DataSource.target_id, isouter=True)
            .where(DataSource.id == id)
        )
        result = self.session.exec(stmt).first()
        if result:
            data_source, note = result
            return self.build_details(data_source, note)
        return None

    def query_details(self, query: PaginationQuery) -> QueryResult:
        # 1. Filters
        filter_mapping = {
            DataSource: ["id", "workspace_id", "user_id", "name"],
            Note: ["title"],
        }
        filters = DbHelper.build_filters(filter_mapping, query.condition, dialect=self.dialect)

        # 2. stmt
        stmt = select(DataSource, Note).join(Note, Note.id == DataSource.target_id, isouter=True)
        count_stmt = (
            select(func.count()).select_from(DataSource).join(Note, Note.id == DataSource.target_id, isouter=True)
        )
        if filters:
            stmt = stmt.where(*filters)
            count_stmt = count_stmt.where(*filters)

        # 3. Sort
        stmt = DbHelper.apply_sort(stmt, [Note, DataSource], query.sort, dialect=self.dialect)

        # 4. Pagination
        stmt = DbHelper.apply_pagination(stmt, query.pageIndex, query.pageSize)

        # 5. Query
        total = self.session.exec(count_stmt).one()
        rows = list(starmap(self.build_details, self.session.exec(stmt).all()))
        return QueryResult(
            total=total,
            list=rows,
            pageSize=query.pageSize,
            pageIndex=query.pageIndex,
        )

    @staticmethod
    def build_details(note_data_source: DataSource, note: Note) -> dict:
        return {
            **note_data_source.model_dump(),
            "page_title": note.title if note else None,
            "page_icon": note.icon if note else None,
            "page_scope": note.scope if note else None,
        }

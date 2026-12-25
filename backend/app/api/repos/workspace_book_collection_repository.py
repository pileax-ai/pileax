from itertools import starmap
from typing import Any
from uuid import UUID

from sqlalchemy import TextClause, func, text
from sqlmodel import select

from app.api.models.book import Book
from app.api.models.query import PaginationQuery, QueryResult
from app.api.models.workspace_book import WorkspaceBook
from app.api.models.workspace_book_collection import WorkspaceBookCollection
from app.api.repos.base_repository import BaseRepository
from app.libs.book.book_helper import BookHelper
from app.libs.db_helper import DbHelper


class WorkspaceBookCollectionRepository(BaseRepository[WorkspaceBookCollection]):
    def __init__(self, model, session):
        super().__init__(model, session)

    def get_all(self, user_id: UUID, workspace_id: UUID, type: int) -> Any:
        sql: TextClause = text("""
            SELECT bc.*, tbc.count
            FROM book_collection bc
            LEFT JOIN (SELECT book_collection_id AS id, COUNT(*) AS count
               FROM workspace_book_collection
               WHERE workspace_id = :workspace_id
               GROUP BY book_collection_id) tbc ON tbc.id = bc.id
            WHERE bc.workspace_id=:workspace_id AND bc.user_id=:user_id AND bc.type=:type
            ORDER BY tbc.count DESC
       """)
        with self.session as session:
            conn = session.connection()
            result = conn.execute(
                sql,
                {
                    "user_id": str(user_id),
                    "workspace_id": str(workspace_id),
                    "type": type,
                },
            )
            rows = result.mappings().all()

        return rows

    def query_book_details(self, query: PaginationQuery) -> QueryResult:
        # 1. Filters
        condition = query.condition
        title = condition.pop("title__icontains", None)

        # 1.1 filters
        filter_mapping = {
            WorkspaceBookCollection: ["book_collection_id", "workspace_id"],
            WorkspaceBook: ["user_id"],
            Book: ["author", "description", "extension", "isbn", "publisher", "subtitle", "title", "title_pinyin"],
        }
        filters = DbHelper.build_filters(filter_mapping, query.condition, dialect=self.dialect)

        # 1.2 or filter
        if title:
            title_value = str(title)
            or_condition = {}
            if BookHelper.is_isbn(title_value):
                or_condition["isbn"] = title_value
            else:
                or_condition = {
                    "author__icontains": title_value,
                    "description__icontains": title_value,
                    "publisher__icontains": title_value,
                    "subtitle__icontains": title_value,
                    "title__icontains": title_value,
                }
                if DbHelper.is_pinyin(title_value):
                    or_condition["title_pinyin__icontains"] = title_value

            or_filter = DbHelper.build_or_filters(filter_mapping, or_condition, dialect=self.dialect)
            if or_filter is not None:
                filters.append(or_filter)

        # 2. stmt
        stmt = (
            select(WorkspaceBookCollection, WorkspaceBook, Book)
            .join(WorkspaceBook, WorkspaceBook.id == WorkspaceBookCollection.workspace_book_id, isouter=True)
            .join(Book, Book.id == WorkspaceBook.book_id, isouter=True)
        )
        count_stmt = (
            select(func.count())
            .select_from(WorkspaceBookCollection)
            .join(WorkspaceBook, WorkspaceBook.id == WorkspaceBookCollection.workspace_book_id, isouter=True)
            .join(Book, Book.id == WorkspaceBook.book_id, isouter=True)
        )
        if filters:
            stmt = stmt.where(*filters)
            count_stmt = count_stmt.where(*filters)

        # 3. Sort
        stmt = DbHelper.apply_sort(
            stmt, [WorkspaceBookCollection, WorkspaceBook, Book], query.sort, dialect=self.dialect
        )

        # 4. Pagination
        stmt = DbHelper.apply_pagination(stmt, query.pageIndex, query.pageSize)
        # print(stmt.compile(compile_kwargs={"literal_binds": True}))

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
    def build_details(
        workspace_book_collection: WorkspaceBookCollection, workspace_book: WorkspaceBook, book: Book
    ) -> dict:
        return {
            **workspace_book.model_dump(),
            "tid": workspace_book_collection.id,
            "book_user_id": book.user_id,
            "book_workspace_id": book.workspace_id,
            "title": book.title,
            "path": book.path,
            "file_url": book.file_url,
            "cover_url": book.cover_url,
            "author": book.author,
            "language": book.language,
            "description": book.description,
            "extension": book.extension,
            "publisher": book.publisher,
            "published": book.published,
            "scope": book.scope,
            "book_rating": book.rating,
        }

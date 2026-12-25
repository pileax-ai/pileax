from itertools import starmap
from typing import Optional
from uuid import UUID

from sqlalchemy import exists, func
from sqlalchemy.orm import aliased
from sqlmodel import and_, or_, select

from app.api.models.enums import Scope, Status
from app.api.models.note import Note
from app.api.models.note_share import NoteShare
from app.api.models.query import PaginationQuery, QueryResult
from app.api.models.user import User
from app.api.models.user_note import UserNote
from app.api.repos.base_repository import BaseRepository
from app.libs.db_helper import DbHelper


class NoteRepository(BaseRepository[Note]):
    def __init__(self, model, session):
        super().__init__(model, session)

    def get_details(self, id: UUID) -> dict | None:
        stmt = (
            select(Note, UserNote)
            .join(UserNote, Note.id == UserNote.note_id == Note.id, isouter=True)
            .where(Note.id == id)
        )
        result = self.session.exec(stmt).first()
        if result:
            note, user_note = result
            return {
                **note.model_dump(),
                "favorite": user_note.favorite if user_note else None,
            }
        return None

    def find_all_by_workspace(
        self,
        user_id: UUID,
        workspace_id: UUID,
        condition: Optional[dict[str, object]] = None,
    ) -> list:
        base_condition = and_(
            Note.workspace_id == workspace_id,
            or_(Note.user_id == user_id, Note.scope == Scope.WORKSPACE),
        )
        stmt = select(Note, UserNote).outerjoin(UserNote, UserNote.note_id == Note.id).where(base_condition)

        if condition:
            for field, value in condition.items():
                if value is not None and value not in ("", []):
                    if hasattr(Note, field):
                        column = getattr(Note, field)
                        value = DbHelper.coerce_for_column(column, value)
                        stmt = stmt.where(column == value)

        results = self.session.exec(stmt).all()

        return [
            {
                **note.model_dump(),
                "favorite": user_note.favorite if user_note else None,
            }
            for note, user_note in results
        ]

    def query_my(self, query: PaginationQuery, user_id: UUID) -> QueryResult[Note]:
        # 1. Basic Filter
        # 1.1 filters
        filter_mapping = {
            Note: ["parent", "scope", "status", "title", "workspace_id", "user_id", "role", "type"],
            UserNote: ["favorite"],
            NoteShare: ["is_active"],
        }
        filters = DbHelper.build_filters(filter_mapping, query.condition, dialect=self.dialect)

        # 1.2 or filters
        or_filter_mapping = {
            Note: ["user_id", "scope"],
        }
        or_condition = {
            "userId": user_id,
            "scope": Scope.WORKSPACE,
        }
        or_filter = DbHelper.build_or_filters(or_filter_mapping, or_condition, dialect=self.dialect)
        if or_filter is not None:
            filters.append(or_filter)

        ParentNote = aliased(Note)
        ChildNote = aliased(Note)
        has_children_stmt = (
            exists(select(1).where(ChildNote.parent == Note.id).where(ChildNote.status == Status.ACTIVE))
            .correlate(Note)
            .label("has_children")
        )

        # 2. stmt
        stmt = (
            select(Note, User, ParentNote, UserNote, NoteShare, has_children_stmt)
            .join(User, User.id == Note.user_id, isouter=True)
            .join(ParentNote, ParentNote.id == Note.parent, isouter=True)
            .join(UserNote, and_(UserNote.note_id == Note.id, UserNote.user_id == user_id), isouter=True)
            .join(NoteShare, and_(NoteShare.note_id == Note.id, NoteShare.user_id == user_id), isouter=True)
        )
        count_stmt = (
            (select(func.count()).select_from(Note))
            .join(UserNote, and_(UserNote.note_id == Note.id, UserNote.user_id == user_id), isouter=True)
            .join(NoteShare, and_(NoteShare.note_id == Note.id, NoteShare.user_id == user_id), isouter=True)
        )
        if filters:
            stmt = stmt.where(*filters)
            count_stmt = count_stmt.where(*filters)

        # 3. Sort
        stmt = DbHelper.apply_sort(stmt, [self.model], query.sort, dialect=self.dialect)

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
    def build_details(
        note: Note,
        user: User | None = None,
        parent: Note | None = None,
        user_note: UserNote | None = None,
        note_share: NoteShare | None = None,
        has_children: bool = False,
    ) -> dict:
        return {
            **note.model_dump(),
            "user_name": user.name if user else None,
            "user_avatar": user.avatar if user else None,
            "parentTitle": parent.title if parent else None,
            "parentIcon": parent.icon if parent else None,
            "is_share": note_share.is_active if note_share else None,
            "has_children": has_children,
        }

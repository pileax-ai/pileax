from uuid import UUID

from app.api.models.data_source import DataSource, DataSourceDetails
from app.api.models.query import PaginationQuery, QueryResult
from app.api.repos.data_source_repository import DataSourceRepository
from app.api.services.base_service import BaseService


class DataSourceService(BaseService[DataSource]):
    def __init__(self, session):
        super().__init__(DataSource, session, DataSourceRepository)

    def get_details(self, id: UUID) -> DataSourceDetails:
        return self.repo.get_details(id)

    def query_details(self, query: PaginationQuery) -> QueryResult:
        return self.repo.query_details(query)

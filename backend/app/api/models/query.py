from typing import Dict, Generic, List, Literal, Optional, TypeVar, Union

from pydantic import BaseModel, Field

T = TypeVar("T")
SortDirection = Literal["asc", "desc"]


class SortItem(BaseModel):
    field: str
    direction: SortDirection


SortInput = Union[
    dict[str, SortDirection],
    list[SortItem],
]


class PaginationQuery(BaseModel):
    """
    Pagination query parameters.

    Supports standard pagination, filtering, and sorting.
    The `condition` field supports field suffixes for comparison operations.

    Example:
        {
            "pageIndex": 1,
            "pageSize": 10,
            "condition": {
                "name__icontains": "abc",
                "age": 18
            },
            "sort": {
                "createTime": "asc",
                "age": "desc"
            }
        }

    Attributes:
        pageIndex (int): Page number, starts from 1. Default is 1.
        pageSize (int): Number of items per page. Default is 10.
        condition (dict): Query conditions. Field name can include a suffix for comparison.
        sort (dict): Sorting order. Key is the field name, value is 'asc' or 'desc'.

    Supported field suffix operations:

        | Suffix          | Meaning                        |
        |-----------------|--------------------------------|
        | `__eq`          | Equal to (default)             |
        | `__ne`          | Not equal to                   |
        | `__gt`          | Greater than                   |
        | `__lt`          | Less than                      |
        | `__ge`          | Greater than or equal to       |
        | `__le`          | Less than or equal to          |
        | `__contains`    | Contains (case-sensitive)      |
        | `__icontains`   | Contains (case-insensitive)    |
        | `__startswith`  | Starts with                    |
        | `__istartswith` | Starts with (case-insensitive) |
    """

    pageIndex: int = Field(1, ge=1)
    pageSize: int = Field(10, ge=1)
    condition: Optional[Dict[str, object]] = Field(default_factory=dict)
    sort: Optional[SortInput] = Field(default_factory=dict)


class QueryResult(BaseModel, Generic[T]):
    """
    Generic paginated query result supporting list items of varying structures.

    Attributes:
        total (int): Total number of records.
        list (List[T]): Data list for the current page, where each item is of generic type T.
        pageSize (int): Number of items per page.
        pageIndex (int): Current page number.
    """

    total: int = Field(..., description="Total number of records")
    list: List[T] = Field(..., description="Data list for the current page")
    pageSize: int = Field(..., description="Number of items per page")
    pageIndex: int = Field(..., description="Current page number")

from enum import IntEnum, StrEnum


class Status(IntEnum):
    INACTIVE = -1
    PENDING = 0
    ACTIVE = 1
    ACCEPTED = 1


class Scope(IntEnum):
    OFFLINE = 0
    OWNER = 1
    WORKSPACE = 2
    TENANT = 4
    PUBLIC = 8


class BookCollectionType(IntEnum):
    BOOKLIST = 0
    GROUP = 1


class UserType(IntEnum):
    SYSTEM = 0
    USER = 9


class NoteRole(StrEnum):
    NOTE = "note"
    DATABASE = "database"
    DATA_ROW = "data_row"
    TEMPLATE_ROW = "template_row"


class NoteType(StrEnum):
    PAGE = "page"
    INLINE = "inline"


class NoteRefType(StrEnum):
    GENERAL = "general"  # default
    DATABASE = "database"
    CHAT = "chat"
    BOOK = "book"


class DatabaseTargetType(StrEnum):
    NOTE = "note"


class DataLayout(StrEnum):
    TABLE = "table"
    BOARD = "board"
    GALLERY = "gallery"
    LIST = "list"
    CALENDAR = "calendar"
    TIMELINE = "timeline"
    CHART = "chart"
    FORM = "form"
    MAP = "map"
    DASHBOARD = "dashboard"


class DataType(StrEnum):
    """
    Database property types.

    Stored in the `data_source_property.type` column.
    """

    # ---- Scalar value types ----
    TEXT = "text"  # Frontend propertyType: 'text'
    TITLE = "title"  # Exactly one per data source
    NUMBER = "number"  # Frontend propertyType: 'number'
    CHECKBOX = "checkbox"  # Frontend propertyType: 'checkbox'
    URL = "url"
    EMAIL = "email"
    PHONE_NUMBER = "phone_number"

    # ---- Selection types ----
    SELECT = "select"  # Frontend propertyType: 'select'
    MULTI_SELECT = "multi_select"  # Frontend propertyType: 'multiSelect'
    STATUS = "status"  # Select with group semantics

    # ---- Temporal types ----
    DATE = "date"  # Frontend propertyType: 'date'
    CREATED_TIME = "created_time"
    LAST_EDITED_TIME = "last_edited_time"

    # ---- People types ----
    PEOPLE = "people"
    CREATED_BY = "created_by"
    LAST_EDITED_BY = "last_edited_by"

    # ---- Files and location ----
    FILES = "files"
    PLACE = "place"

    # ---- Relation and aggregation ----
    RELATION = "relation"  # config points to another data source
    ROLLUP = "rollup"  # Aggregation over a relation

    # ---- Computed types ----
    FORMULA = "formula"
    UNIQUE_ID = "unique_id"
    VERIFICATION = "verification"
    BUTTON = "button"

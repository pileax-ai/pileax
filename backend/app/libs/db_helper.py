import itertools
import re
from collections import OrderedDict
from typing import Any, Optional

from pypinyin import Style, pinyin
from pypinyin.core import lazy_pinyin
from sqlalchemy import (
    BinaryExpression,
    Numeric,
    Select,
    String,
    cast,
    exists,
    func,
    literal,
    or_,
    select,
    type_coerce,
)
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.dialects.postgresql import TEXT as PG_TEXT
from sqlmodel import SQLModel

from app.api.models.base import JSONString
from app.api.models.query import SortDirection, SortInput, SortItem
from app.libs.helper import StringHelper

_ARRAY_OPS = {"anyof", "noneof"}
_je_seq = itertools.count()


class DbHelper:
    @staticmethod
    def _json_extract(column, path: list[str], dialect: str):
        if dialect == "postgresql":
            expr = cast(column, JSONB)
            for key in path[:-1]:
                expr = expr[key]
            return expr[path[-1]].astext

        json_path = "$" + "".join(f".{k}" for k in path)
        if dialect == "mysql":
            return func.json_unquote(func.json_extract(column, json_path))
        return func.json_extract(column, json_path)

    @staticmethod
    def _array_overlaps(column, path: str, values: list, dialect: str):
        if dialect == "postgresql":
            jb = func.jsonb_extract_path(cast(column, JSONB), path)
            arr = literal([str(v) for v in values], type_=ARRAY(PG_TEXT))
            return jb.op("?|")(arr)

        if dialect == "mysql":
            arr = func.json_array(*values)
            return func.json_overlaps(func.json_extract(column, f"$.{path}"), arr)

        alias = f"je_{next(_je_seq)}"
        je = func.json_each(column, f"$.{path}").table_valued("value").alias(alias)
        return exists(select(literal(1)).select_from(je).where(je.c.value.in_(values)))

    @staticmethod
    def _json_path_missing(column, path: str, dialect: str):
        if dialect == "postgresql":
            return or_(column.is_(None), ~cast(column, JSONB).op("?")(path))
        if dialect == "mysql":
            return or_(
                column.is_(None),
                ~func.json_contains_path(column, "one", f"$.{path}"),
            )
        # sqlite
        return or_(
            column.is_(None),
            func.json_type(column, f"$.{path}").is_(None),
        )

    @staticmethod
    def _json_array_filter(column, path: str, op: str, value, dialect: str):
        values = list(value) if isinstance(value, (list, tuple, set)) else [value]

        if not values:
            return literal(op == "noneof")

        if op == "anyof":
            return DbHelper._array_overlaps(column, path, values, dialect)

        # noneof
        overlap = DbHelper._array_overlaps(column, path, values, dialect)
        return or_(
            ~overlap,
            DbHelper._json_path_missing(column, path, dialect),
        )

    @staticmethod
    def coerce_for_column(column, value):
        if value is None:
            return value

        try:
            py_type = column.type.python_type
        except (AttributeError, NotImplementedError):
            return value

        def _one(v):
            if v is None:
                return v

            if py_type is bool:
                if isinstance(v, bool):
                    return v
                if isinstance(v, str):
                    s = v.strip().lower()
                    if s in {"1", "true", "t", "yes", "y", "on"}:
                        return True
                    if s in {"0", "false", "f", "no", "n", "off"}:
                        return False
                return v

            if py_type is int:
                if isinstance(v, bool):
                    return int(v)
                if isinstance(v, str) and re.fullmatch(r"[+-]?\d+", v.strip()):
                    return int(v)
                return v

            if py_type is float:
                if isinstance(v, str):
                    try:
                        return float(v)
                    except ValueError:
                        return v
                return v

            if py_type is str and not isinstance(v, str):
                return str(v)

            return v

        if isinstance(value, (list, tuple, set)):
            return [_one(v) for v in value]
        return _one(value)

    @staticmethod
    def get_filters(
        model: type[SQLModel],
        condition: Optional[dict[str, Any]],
        fields: Optional[list[str]] = None,
        dialect: str = "sqlite",
    ) -> list[BinaryExpression]:
        """
        Get filters for a SQLModel.
        :param model: Model
        :param fields: Filter fields, all fields if empty
        :param condition: Condition dictionary
        :return: List[BinaryExpression]
        """
        filters: list[BinaryExpression] = []

        if not condition:
            return filters

        for raw_field, value in condition.items():
            # value is required
            if (
                value is None
                or (isinstance(value, str) and value.strip() == "")
                or (isinstance(value, (list, tuple, set, dict)) and len(value) == 0)
            ):
                continue

            if "__" in raw_field:
                field, op = raw_field.split("__", 1)
            else:
                field, op = raw_field, "eq"

            # JSON: properties.title → ["properties"], ["title"]
            parts = field.split(".")
            field = StringHelper.to_snake(parts[0])
            json_path = parts[1:]

            if not hasattr(model, field):
                continue

            if fields and field not in fields:
                continue

            column = getattr(model, field, None)
            if column is None:
                continue

            if json_path:
                if not isinstance(column.type, JSONString):
                    continue
                if op in _ARRAY_OPS:
                    if len(json_path) != 1:
                        continue
                    filters.append(DbHelper._json_array_filter(column, json_path[0], op, value, dialect))
                    continue

                raw_text_col = DbHelper._json_extract(column, json_path, dialect)

                # bool
                if isinstance(value, bool):
                    if dialect == "sqlite":
                        text_col = raw_text_col
                        cmp_col = raw_text_col
                        value = 1 if value else 0
                    else:
                        text_col = type_coerce(raw_text_col, String)
                        cmp_col = text_col
                        value = "true" if value else "false"
                else:
                    text_col = type_coerce(raw_text_col, String)
                    cmp_col = text_col
                    if (
                        dialect == "postgresql"
                        and isinstance(value, (int, float))
                        and not isinstance(value, bool)
                        and op in ("eq", "ne", "gt", "lt", "ge", "le", "in", "notin")
                    ):
                        cmp_col = cast(text_col, Numeric)
            else:
                text_col = column
                cmp_col = column

            if not json_path and op in {"eq", "ne", "gt", "lt", "ge", "le", "in", "notin"}:
                value = DbHelper.coerce_for_column(column, value)

            def _esc(v):
                return str(v).replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")

            esc = _esc(value)
            pat = f"%{esc}%"

            # Operations: Positive
            positive_ops = {
                "eq": cmp_col == value,
                "gt": cmp_col > value,
                "lt": cmp_col < value,
                "ge": cmp_col >= value,
                "le": cmp_col <= value,
                "like": text_col.like(pat, escape="\\"),
                "contains": text_col.like(pat, escape="\\"),
                "icontains": func.lower(text_col).like(pat.lower(), escape="\\"),
                "startswith": text_col.like(f"{esc}%", escape="\\"),
                "istartswith": func.lower(text_col).like(f"{esc}%".lower(), escape="\\"),
                "endswith": text_col.like(f"%{esc}", escape="\\"),
                "iendswith": func.lower(text_col).like(f"%{esc}".lower(), escape="\\"),
                "in": cmp_col.in_(value if isinstance(value, (list, tuple, set)) else [value]),
                "isnull": text_col.is_(None),
                "notnull": text_col.is_not(None),
            }

            # Operations: Negative
            negative_ops = {
                "ne": or_(cmp_col != value, cmp_col.is_(None)),
                "nocontains": or_(text_col.not_like(pat, escape="\\"), text_col.is_(None)),
                "inocontains": or_(func.lower(text_col).not_like(pat.lower(), escape="\\"), text_col.is_(None)),
                "notin": or_(
                    ~cmp_col.in_(value if isinstance(value, (list, tuple, set)) else [value]), cmp_col.is_(None)
                ),
            }

            # All supported ops
            all_ops = {**positive_ops, **negative_ops}

            if op in all_ops:
                filters.append(all_ops[op])

        return filters

    @staticmethod
    def build_filters(
        field_mapping: dict[type[SQLModel], Optional[list[str]]],
        condition: Optional[dict[str, Any]],
        dialect: str = "sqlite",
    ):
        """
        Build multiple table filters.

        :param condition: {"tenant_id": "xxx", "name": "Alice"}
        :param field_mapping: {TenantMember: ["tenant_id"], User: ["name"]}
        :return: SQLAlchemy filter
        """
        filters: list[BinaryExpression] = []
        for model, fields in field_mapping.items():
            filters += DbHelper.get_filters(model, condition, fields, dialect)
        return filters

    @staticmethod
    def build_or_filters(
        field_mapping: dict[type[SQLModel], Optional[list[str]]],
        or_condition: Optional[dict[str, Any]],
        dialect: str = "sqlite",
    ) -> Optional[BinaryExpression]:
        """
        Build OR filters from a flat dictionary of conditions.
        All conditions inside this dictionary will be combined using SQLAlchemy's or_().
        """
        if not or_condition or not isinstance(or_condition, dict):
            return None

        or_filters: list[BinaryExpression] = []
        for model, fields in field_mapping.items():
            # Gather all sub-filters that belong to the OR condition
            or_filters += DbHelper.get_filters(model, or_condition, fields, dialect)

        # Wrap with or_() if any filters are matched
        return or_(*or_filters) if or_filters else None

    @staticmethod
    def _normalize_sort(sort: Optional[SortInput]) -> list[tuple[str, SortDirection]]:
        if not sort:
            return []

        if isinstance(sort, dict):
            return [(field, DbHelper._normalize_direction(direction)) for field, direction in sort.items()]

        result: list[tuple[str, SortDirection]] = []
        for item in sort:
            if isinstance(item, SortItem):
                result.append((item.field, item.direction))
            elif isinstance(item, dict):
                field = item.get("field")
                if field:
                    result.append((field, DbHelper._normalize_direction(item.get("direction"))))
        return result

    @staticmethod
    def _normalize_direction(direction: Optional[str]) -> SortDirection:
        if direction and str(direction).lower() == "desc":
            return "desc"
        return "asc"

    @staticmethod
    def _build_columns_map(
        models: list[type[SQLModel]],
    ) -> tuple[OrderedDict[str, object], set[str]]:
        """
        Return (columns_map, ambiguous_names)：
        - columns_map: {"created_at": Column, "user.created_at": Column, ...}
        - ambiguous_names:
        """
        columns_map: OrderedDict[str, object] = OrderedDict()
        name_owners: dict[str, list[type[SQLModel]]] = {}

        for model in models:
            model_prefix = model.__name__.lower()
            for col in model.__table__.columns:
                attr = getattr(model, col.key)
                columns_map[f"{model_prefix}.{col.key}"] = attr
                if col.name != col.key:
                    columns_map[f"{model_prefix}.{col.name}"] = attr

                columns_map[col.key] = attr
                if col.name != col.key:
                    columns_map[col.name] = attr

                name_owners.setdefault(col.key, []).append(model)
                if col.name != col.key:
                    name_owners.setdefault(col.name, []).append(model)

        ambiguous_names = {name for name, owners in name_owners.items() if len(owners) > 1}

        return columns_map, ambiguous_names

    @staticmethod
    def _json_sort_expr(column, path: list[str], dialect: str):
        """
        Build an expression used to sort by a JSON path.

        - PostgreSQL: use the jsonb `->` operator so values are compared with
          type awareness (numbers numerically, strings lexicographically).
        - MySQL / SQLite: fall back to text sorting, consistent with _json_extract.
        """
        if dialect == "postgresql":
            # Use jsonb `->` to keep type information, so numeric keys sort
            # numerically instead of lexicographically (e.g. "10" > "9").
            expr = cast(column, JSONB)
            for key in path:
                expr = expr[key]
            return expr

        # Other dialects sort by text
        return type_coerce(DbHelper._json_extract(column, path, dialect), String)

    @staticmethod
    def apply_sort(
        stmt: Select,
        models: list[type[SQLModel]],
        sort: SortInput,
        *,
        strict: bool = False,
        dialect: str = "sqlite",  # New, kept consistent with get_filters
    ) -> Select:
        """
        Sort, like {"user.name": "asc", "tenant.created_at": "desc"}.
        Also supports JSON path sorting, like {"properties.key": "asc"}
        and prefixed JSON path, like {"note.properties.key": "asc"}.
        """
        pairs = DbHelper._normalize_sort(sort)
        if not pairs:
            return stmt

        columns_map, ambiguous_names = DbHelper._build_columns_map(models)

        for field, direction in pairs:
            field_snake = StringHelper.to_snake(field)

            # 1. Try to match a plain column directly (including prefixed ones like "user.name")
            column = columns_map.get(field)
            if column is None:
                column = columns_map.get(field_snake)

            if column is not None:
                stmt = stmt.order_by(column.desc() if direction == "desc" else column.asc())
                continue

            # 2. Try to interpret the field as a JSON path
            #    Supports both "properties.key" and "note.properties.key"
            if "." in field:
                parts = field.split(".")
                matched = False

                # Try from the longest prefix to the shortest, to find a JSONString column
                for i in range(len(parts) - 1, 0, -1):
                    base = ".".join(parts[:i])
                    base_snake = StringHelper.to_snake(base)

                    base_column = columns_map.get(base) or columns_map.get(base_snake)
                    if base_column is not None and isinstance(base_column.type, JSONString):
                        json_path = parts[i:]
                        order_expr = DbHelper._json_sort_expr(base_column, json_path, dialect)
                        stmt = stmt.order_by(order_expr.desc() if direction == "desc" else order_expr.asc())
                        matched = True
                        break

                if matched:
                    continue

            # 3. Not found
            if field in ambiguous_names or field_snake in ambiguous_names:
                if strict:
                    raise ValueError(
                        f"Ambiguous sort field '{field}': "
                        f"multiple models have column '{field_snake}'. "
                        f"Use a prefixed name like '<model>.<column>'."
                    )
                continue

            if strict:
                raise ValueError(f"Unknown sort field: '{field}'")
            continue

        return stmt

    @staticmethod
    def apply_pagination(stmt, page_index: int, page_size: int):
        offset = (page_index - 1) * page_size
        return stmt.offset(offset).limit(page_size)

    @staticmethod
    def parse_json_fields(data: dict, fields: list[str]):
        import json

        for f in fields:
            if isinstance(data.get(f), str):
                try:
                    data[f] = json.loads(data[f])
                except:
                    data[f] = None
        return data

    @staticmethod
    def to_pinyin(s):
        return "".join(lazy_pinyin(s or ""))

    @staticmethod
    def is_pinyin(text: str) -> bool:
        """
        Strictly determine if the text is valid Mandarin pinyin.
        """
        if not text:
            return False

        # Standardize input to lowercase and remove spaces
        clean_text = text.lower().replace(" ", "")

        # 1. Quick check if it contains any non-english characters
        if not re.match(r"^[a-z]+$", clean_text):
            return False

        # 2. Use pypinyin to see if the library can parse it as normal pinyin
        # Note: If it's already pinyin, pypinyin typically returns it as-is
        parsed = pinyin(clean_text, style=Style.NORMAL)
        flat_parsed = "".join([item[0] for item in parsed])

        return flat_parsed == clean_text

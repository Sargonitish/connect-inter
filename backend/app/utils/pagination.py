from typing import Any

from sqlalchemy import asc, desc, func, select

from app.extensions import db


def paginate_query(
    stmt,
    model: Any,
    page: int = 1,
    per_page: int = 10,
    sort_by: str | None = None,
    sort_dir: str = "desc",
    allowed_sorts: set[str] | None = None,
) -> tuple[list[Any], dict[str, int]]:
    page = max(1, page)
    per_page = min(max(1, per_page), 100)

    count_stmt = select(func.count()).select_from(stmt.subquery())
    total = db.session.scalar(count_stmt) or 0

    if sort_by and allowed_sorts and sort_by in allowed_sorts and hasattr(model, sort_by):
        col = getattr(model, sort_by)
        stmt = stmt.order_by(asc(col) if sort_dir == "asc" else desc(col))
    elif hasattr(model, "created_at"):
        stmt = stmt.order_by(desc(model.created_at))

    items = db.session.scalars(stmt.offset((page - 1) * per_page).limit(per_page)).all()
    total_pages = max(1, (total + per_page - 1) // per_page)
    meta = {
        "page": page,
        "per_page": per_page,
        "total": total,
        "total_pages": total_pages,
    }
    return list(items), meta

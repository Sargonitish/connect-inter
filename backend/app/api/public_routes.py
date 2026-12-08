from flask import Blueprint, jsonify, request

from app.extensions import limiter
from app.schemas.quote_schema import QuoteCreateSchema, QuoteOutSchema
from app.schemas.service_schema import ServiceOutSchema
from app.services.catalog_service import (
    create_quote_enquiry,
    get_public_stats,
    list_services,
)

public_bp = Blueprint("public", __name__, url_prefix="/api/public")

quote_create_schema = QuoteCreateSchema()
quote_out_schema = QuoteOutSchema()
service_out_schema = ServiceOutSchema(many=True)


@public_bp.get("/stats")
def public_stats():
    return jsonify(get_public_stats()), 200


@public_bp.get("/services")
def public_services():
    items, meta = list_services(active_only=True, page=1, per_page=20)
    return jsonify({"items": service_out_schema.dump(items), "meta": meta}), 200


@public_bp.post("/quotes")
@limiter.limit("10 per minute")
def submit_quote():
    payload = quote_create_schema.load(request.get_json(silent=True) or {})
    quote = create_quote_enquiry(payload)
    return jsonify({"quote": quote_out_schema.dump(quote)}), 201

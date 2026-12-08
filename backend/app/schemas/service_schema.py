from marshmallow import Schema, fields, validate


class ServiceCreateSchema(Schema):
    name = fields.Str(required=True, validate=validate.Length(min=2, max=150))
    description = fields.Str(required=True, validate=validate.Length(min=10, max=2000))
    icon_name = fields.Str(allow_none=True, validate=validate.Length(max=50))
    base_price = fields.Decimal(as_string=True, allow_none=True, places=2)
    estimated_timeline = fields.Str(allow_none=True, validate=validate.Length(max=100))
    is_active = fields.Bool(load_default=True)


class ServiceUpdateSchema(Schema):
    name = fields.Str(validate=validate.Length(min=2, max=150))
    description = fields.Str(validate=validate.Length(min=10, max=2000))
    icon_name = fields.Str(allow_none=True, validate=validate.Length(max=50))
    base_price = fields.Decimal(as_string=True, allow_none=True, places=2)
    estimated_timeline = fields.Str(allow_none=True, validate=validate.Length(max=100))
    is_active = fields.Bool()


class ServiceOutSchema(Schema):
    id = fields.Int()
    company_id = fields.Int()
    name = fields.Str()
    slug = fields.Str()
    description = fields.Str()
    icon_name = fields.Str(allow_none=True)
    base_price = fields.Decimal(as_string=True, allow_none=True, places=2)
    estimated_timeline = fields.Str(allow_none=True)
    is_active = fields.Bool()
    created_at = fields.DateTime()

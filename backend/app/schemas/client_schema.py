from marshmallow import Schema, fields, validate


class ClientCreateSchema(Schema):
    email = fields.Email(required=True)
    password = fields.Str(required=True, validate=validate.Length(min=8, max=128))
    full_name = fields.Str(required=True, validate=validate.Length(min=2, max=150))
    company_name = fields.Str(allow_none=True, validate=validate.Length(max=150))
    phone = fields.Str(allow_none=True, validate=validate.Length(max=30))
    location = fields.Str(allow_none=True, validate=validate.Length(max=150))
    industry = fields.Str(allow_none=True, validate=validate.Length(max=100))


class ClientOutSchema(Schema):
    id = fields.Int()
    user_id = fields.Int()
    email = fields.Method("get_email")
    full_name = fields.Method("get_full_name")
    phone = fields.Method("get_phone")
    location = fields.Method("get_location")
    company_name = fields.Str(allow_none=True)
    industry = fields.Str(allow_none=True)
    is_active = fields.Bool()
    created_at = fields.DateTime()

    @staticmethod
    def get_email(obj):
        return obj.user.email if obj.user else None

    @staticmethod
    def get_full_name(obj):
        return obj.user.profile.full_name if obj.user and obj.user.profile else None

    @staticmethod
    def get_phone(obj):
        return obj.user.profile.phone if obj.user and obj.user.profile else None

    @staticmethod
    def get_location(obj):
        return obj.user.profile.location if obj.user and obj.user.profile else None


class CompanyUpdateSchema(Schema):
    name = fields.Str(validate=validate.Length(min=2, max=150))
    email = fields.Email(allow_none=True)
    phone = fields.Str(allow_none=True, validate=validate.Length(max=30))
    address = fields.Str(allow_none=True, validate=validate.Length(max=255))
    website = fields.Str(allow_none=True, validate=validate.Length(max=255))


class NotificationOutSchema(Schema):
    id = fields.Int()
    type = fields.Str()
    title = fields.Str()
    message = fields.Str()
    link = fields.Str(allow_none=True)
    is_read = fields.Bool()
    created_at = fields.DateTime()

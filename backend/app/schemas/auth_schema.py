from marshmallow import Schema, fields, validate


class LoginSchema(Schema):
    email = fields.Email(required=True)
    password = fields.Str(required=True, validate=validate.Length(min=1, max=128))


class ProfileUpdateSchema(Schema):
    full_name = fields.Str(validate=validate.Length(min=2, max=150))
    phone = fields.Str(allow_none=True, validate=validate.Length(max=30))
    location = fields.Str(allow_none=True, validate=validate.Length(max=150))


class UserProfileOutSchema(Schema):
    full_name = fields.Str()
    phone = fields.Str(allow_none=True)
    location = fields.Str(allow_none=True)
    avatar_url = fields.Str(allow_none=True)


class UserOutSchema(Schema):
    id = fields.Int()
    email = fields.Email()
    role = fields.Method("get_role")
    is_active = fields.Bool()
    last_login_at = fields.DateTime(allow_none=True)
    profile = fields.Nested(UserProfileOutSchema, allow_none=True)

    @staticmethod
    def get_role(obj):
        return obj.role.value if hasattr(obj.role, "value") else obj.role

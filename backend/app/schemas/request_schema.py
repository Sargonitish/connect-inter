from marshmallow import Schema, fields, validate


class RequestCreateSchema(Schema):
    service_id = fields.Int(required=True)
    client_id = fields.Int(allow_none=True)
    title = fields.Str(required=True, validate=validate.Length(min=3, max=200))
    description = fields.Str(required=True, validate=validate.Length(min=10, max=5000))
    priority = fields.Str(
        load_default="medium",
        validate=validate.OneOf(["low", "medium", "high", "urgent"]),
    )
    due_date = fields.Date(allow_none=True)


class RequestStatusSchema(Schema):
    status = fields.Str(
        required=True,
        validate=validate.OneOf(["pending", "in_progress", "in_review", "completed", "cancelled"]),
    )
    note = fields.Str(allow_none=True, validate=validate.Length(max=1000))


class RequestAssignSchema(Schema):
    assigned_staff_id = fields.Int(required=True, allow_none=True)


class StatusHistoryOutSchema(Schema):
    id = fields.Int()
    from_status = fields.Str(allow_none=True)
    to_status = fields.Str()
    note = fields.Str(allow_none=True)
    changed_by_name = fields.Method("get_changed_by_name")
    created_at = fields.DateTime()

    @staticmethod
    def get_changed_by_name(obj):
        if obj.changed_by and obj.changed_by.profile:
            return obj.changed_by.profile.full_name
        return obj.changed_by.email if obj.changed_by else None


class RequestOutSchema(Schema):
    id = fields.Int()
    request_number = fields.Str()
    client_id = fields.Int()
    client_name = fields.Method("get_client_name")
    service_id = fields.Int()
    service_name = fields.Method("get_service_name")
    assigned_staff_id = fields.Int(allow_none=True)
    assigned_staff_name = fields.Method("get_staff_name")
    title = fields.Str()
    description = fields.Str()
    priority = fields.Method("get_priority")
    status = fields.Method("get_status")
    due_date = fields.Date(allow_none=True)
    created_at = fields.DateTime()
    updated_at = fields.DateTime()

    @staticmethod
    def get_client_name(obj):
        if obj.client and obj.client.user and obj.client.user.profile:
            return obj.client.user.profile.full_name
        return None

    @staticmethod
    def get_service_name(obj):
        return obj.service.name if obj.service else None

    @staticmethod
    def get_staff_name(obj):
        if obj.assigned_staff and obj.assigned_staff.user and obj.assigned_staff.user.profile:
            return obj.assigned_staff.user.profile.full_name
        return None

    @staticmethod
    def get_priority(obj):
        return obj.priority.value if hasattr(obj.priority, "value") else obj.priority

    @staticmethod
    def get_status(obj):
        return obj.status.value if hasattr(obj.status, "value") else obj.status

from marshmallow import Schema, fields, validate


class QuoteCreateSchema(Schema):
    full_name = fields.Str(required=True, validate=validate.Length(min=2, max=150))
    email = fields.Email(required=True)
    phone = fields.Str(required=True, validate=validate.Length(min=5, max=30))
    company_name = fields.Str(allow_none=True, validate=validate.Length(max=150))
    location = fields.Str(required=True, validate=validate.Length(min=2, max=150))

    website_type = fields.Str(required=True, validate=validate.Length(min=2, max=100))
    main_purpose = fields.Str(required=True, validate=validate.Length(min=2, max=100))
    pages_needed = fields.List(fields.Str(), required=True, validate=validate.Length(min=1))
    features_needed = fields.List(fields.Str(), required=True, validate=validate.Length(min=1))

    color_preference = fields.Str(required=True, validate=validate.Length(min=2, max=150))
    design_style = fields.Str(required=True, validate=validate.Length(min=2, max=100))
    reference_url = fields.Str(allow_none=True, validate=validate.Length(max=500))
    has_logo = fields.Bool(required=True)

    has_content = fields.Bool(required=True)
    has_images = fields.Bool(required=True)
    has_product_details = fields.Bool(load_default=False)
    needs_content_assistance = fields.Bool(required=True)

    has_domain = fields.Bool(required=True)
    has_hosting = fields.Bool(required=True)
    needs_setup_help = fields.Bool(required=True)

    special_functionality = fields.Str(allow_none=True, validate=validate.Length(max=3000))
    integrations = fields.Str(allow_none=True, validate=validate.Length(max=3000))
    redesign_notes = fields.Str(allow_none=True, validate=validate.Length(max=3000))
    attachment_paths = fields.List(fields.Str(), allow_none=True)

    expected_timeline = fields.Str(required=True, validate=validate.Length(min=2, max=100))
    project_description = fields.Str(required=True, validate=validate.Length(min=10, max=5000))


class QuoteStatusUpdateSchema(Schema):
    status = fields.Str(
        required=True, validate=validate.OneOf(["new", "reviewed", "converted", "archived"])
    )


class QuoteOutSchema(Schema):
    id = fields.Int()
    reference_code = fields.Str()
    full_name = fields.Str()
    email = fields.Email()
    phone = fields.Str()
    company_name = fields.Str(allow_none=True)
    location = fields.Str()
    website_type = fields.Str()
    main_purpose = fields.Str()
    pages_needed = fields.List(fields.Str())
    features_needed = fields.List(fields.Str())
    color_preference = fields.Str()
    design_style = fields.Str()
    reference_url = fields.Str(allow_none=True)
    has_logo = fields.Bool()
    has_content = fields.Bool()
    has_images = fields.Bool()
    has_product_details = fields.Bool()
    needs_content_assistance = fields.Bool()
    has_domain = fields.Bool()
    has_hosting = fields.Bool()
    needs_setup_help = fields.Bool()
    special_functionality = fields.Str(allow_none=True)
    integrations = fields.Str(allow_none=True)
    redesign_notes = fields.Str(allow_none=True)
    expected_timeline = fields.Str()
    project_description = fields.Str()
    status = fields.Method("get_status")
    created_at = fields.DateTime()

    @staticmethod
    def get_status(obj):
        return obj.status.value if hasattr(obj.status, "value") else obj.status

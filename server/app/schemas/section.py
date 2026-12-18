from marshmallow import Schema, fields, validate


class SectionSchema(Schema):
    title = fields.Str(required=True, validate=validate.Length(min=1, max=100))

    body = fields.Str(load_default="")

    position = fields.Int(validate=validate.Range(min=0))


def serialize_section(section):
    return {
        "id": section.id,
        "book_id": section.book_id,
        "title": section.title,
        "body": section.body,
        "position": section.position,
        "created_at": section.created_at.isoformat(),
        "updated_at": section.updated_at.isoformat(),
    }

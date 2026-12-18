from marshmallow import Schema, fields, validate


class BookSchema(Schema):
    title = fields.Str(required=True, validate=validate.Length(min=1, max=255))

    author = fields.Str(allow_none=True, validate=validate.Length(max=255))

    genre = fields.Str(allow_none=True, validate=validate.Length(max=100))

    cover_url = fields.Url(allow_none=True)

    spine_color = fields.Str(
        allow_none=True, validate=validate.Regexp(r"^#[0-9A-Fa-f]{6}$")
    )

    rating = fields.Int(allow_none=True, validate=validate.Range(min=1, max=5))

    reading_status = fields.Str(
        load_default="tbr", validate=validate.OneOf(["tbr", "reading", "finished"])
    )

    date_finished = fields.Date(allow_none=True)


def serialize_book(book):
    return {
        "id": book.id,
        "title": book.title,
        "author": book.author,
        "genre": book.genre,
        "cover_url": book.cover_url,
        "spine_color": book.spine_color,
        "rating": book.rating,
        "reading_status": book.reading_status,
        "date_finished": (
            book.date_finished.isoformat() if book.date_finished else None
        ),
        "created_at": book.created_at.isoformat(),
        "updated_at": book.updated_at.isoformat(),
    }

from marshmallow import Schema, fields, validate


class BookSchema(Schema):
  title = fields.Str(
    required=True,
    validate=validate.Length(min=1, max=255)
  )

  author = fields.Str(
    allow_none=True,
    validate=validate.Length(max=255)
  )

  genre = fields.Str(
    allow_none=True,
    validate=validate.Length(max=100)
  )

  cover_url = fields.Url(allow_none=True)

  spine_color = fields.Str(
    allow_none=True,
    validate=validate.Regexp(r"^#[0-9A-Fa-f]{6}$")
  )

  rating = fields.Int(
    allow_none=True,
    validate=validate.Range(min=1, max=5)
  )

  reading_status = fields.Str(
    load_default="tbr",
    validate=validate.OneOf(["tbr", "reading", "finished"])
  )

  date_finished = fields.Date(allow_none=True)
  
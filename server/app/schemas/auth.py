from marshmallow import Schema, fields, validate


class RegisterSchema(Schema):
  username = fields.Str(
    required=True,
    validate=validate.Length(min=3, max=50)
  )

  email = fields.Email(required=True)

  password = fields.Str(
    required=True,
    load_only=True,
    validate=validate.Length(min=8)
  )
  
class LoginSchema(Schema):
  email = fields.Email(required=True)
  password = fields.Str(required=True, load_only=True)
from flask import Blueprint, jsonify, request
from marshmallow import ValidationError
from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.models import User
from app.schemas.auth import RegisterSchema, LoginSchema
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

register_schema = RegisterSchema()


@auth_bp.post("/register")
def register():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "A JSON object is required."}), 400

    try:
        validated = register_schema.load(data)
    except ValidationError as err:
        return jsonify({"error": "Validation failed.", "details": err.messages}), 400

    username = validated["username"].strip()
    email = validated["email"].strip().lower()
    password = validated["password"]

    if not 3 <= len(username) <= 50:
        return jsonify({"error": "Username must be 3–50 characters."}), 400

    if db.session.execute(db.select(User).filter_by(email=email)).scalar_one_or_none():
        return jsonify({"error": "Email is already registered."}), 409

    if db.session.execute(
        db.select(User).filter_by(username=username)
    ).scalar_one_or_none():
        return jsonify({"error": "Username is already taken."}), 409

    user = User(username=username, email=email)
    user.set_password(password)

    db.session.add(user)

    try:
        db.session.commit()
    except IntegrityError:
        db.session.rollback()
        return jsonify({"error": "Email or username is already registered."}), 409

    return (
        jsonify(
            {
                "message": "Account created successfully.",
                "user": {"id": user.id, "username": user.username, "email": user.email},
            }
        ),
        201,
    )


login_schema = LoginSchema()


@auth_bp.post("/login")
def login():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "A JSON object is required."}), 400
    try:
        validated = login_schema.load(data)
    except ValidationError as err:
        return jsonify({"error": "Validation failed.", "details": err.messages}), 400

    email = validated["email"].strip().lower()
    password = validated["password"]

    user = db.session.execute(
        db.select(User).filter_by(email=email)
    ).scalar_one_or_none()

    if user is None or not user.check_password(password):
        return jsonify({"error": "Invalid email or password."}), 401

    access_token = create_access_token(identity=str(user.id))

    return (
        jsonify(
            {
                "message": "Login successful.",
                "access_token": access_token,
                "user": {"id": user.id, "username": user.username, "email": user.email},
            }
        ),
        200,
    )


@auth_bp.get("/me")
@jwt_required()
def get_current_user():
    user_id = int(get_jwt_identity())

    user = db.session.get(User, user_id)

    if user is None:
        return jsonify({"error": "User not found."}), 404

    return (
        jsonify(
            {"user": {"id": user.id, "username": user.username, "email": user.email}}
        ),
        200,
    )

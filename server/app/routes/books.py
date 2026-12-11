from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError

from app.extensions import db
from app.models import Book
from app.schemas.book import BookSchema, serialize_book

books_bp = Blueprint("books", __name__, url_prefix="/api/books")

book_schema = BookSchema()


def validate_finished_book(reading_status, rating, date_finished):
    if reading_status != "finished":
        return None

    if rating is None:
        return "Finished books must have a rating."

    if date_finished is None:
        return "Finished books must have a date finished."

    return None


@books_bp.post("")
@jwt_required()
def create_book():
    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "A JSON object is required."}), 400

    try:
        validated = book_schema.load(data)
    except ValidationError as err:
        return jsonify({"error": "Validation failed.", "details": err.messages}), 400

    title = validated["title"].strip()

    if not title:
        return jsonify({"error": "Book title cannot be blank."}), 400

    validation_error = validate_finished_book(
        validated.get("reading_status", "tbr"),
        validated.get("rating"),
        validated.get("date_finished"),
    )

    if validation_error:
        return jsonify({"error": validation_error}), 400

    user_id = int(get_jwt_identity())

    book = Book(
        user_id=user_id,
        title=title,
        author=validated.get("author"),
        genre=validated.get("genre"),
        cover_url=validated.get("cover_url"),
        spine_color=validated.get("spine_color"),
        rating=validated.get("rating"),
        reading_status=validated.get("reading_status", "tbr"),
        date_finished=validated.get("date_finished"),
    )

    db.session.add(book)
    db.session.commit()

    return (
        jsonify({"message": "Book added successfully.", "book": serialize_book(book)}),
        201,
    )


@books_bp.get("")
@jwt_required()
def list_books():
    user_id = int(get_jwt_identity())

    page = request.args.get("page", default=1, type=int)
    per_page = request.args.get("per_page", default=10, type=int)

    if page < 1 or per_page < 1 or per_page > 50:
        return jsonify({"error": "Invalid pagination parameters."}), 400

    statement = db.select(Book).where(Book.user_id == user_id).order_by(Book.id.desc())

    result = db.paginate(
        statement,
        page=page,
        per_page=per_page,
        error_out=False,
    )

    return (
        jsonify(
            {
                "books": [serialize_book(book) for book in result.items],
                "pagination": {
                    "page": result.page,
                    "per_page": result.per_page,
                    "total": result.total,
                    "pages": result.pages,
                    "has_next": result.has_next,
                    "has_prev": result.has_prev,
                },
            }
        ),
        200,
    )


@books_bp.get("/<int:book_id>")
@jwt_required()
def get_book(book_id):
    user_id = int(get_jwt_identity())

    book = db.session.execute(
        db.select(Book).where(Book.id == book_id, Book.user_id == user_id)
    ).scalar_one_or_none()

    if book is None:
        return jsonify({"error": "Book not found."}), 404

    return jsonify({"book": serialize_book(book)}), 200


@books_bp.patch("/<int:book_id>")
@jwt_required()
def update_book(book_id):
    user_id = int(get_jwt_identity())

    book = db.session.execute(
        db.select(Book).where(Book.id == book_id, Book.user_id == user_id)
    ).scalar_one_or_none()

    if book is None:
        return jsonify({"error": "Book not found."}), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "A JSON object is required."}), 400

    if not data:
        return jsonify({"error": "No changes were provided."}), 400

    try:
        validated = book_schema.load(data, partial=True)
    except ValidationError as err:
        return jsonify({"error": "Validation failed.", "details": err.messages}), 400

    final_status = validated.get(
        "reading_status",
        book.reading_status,
    )

    final_rating = validated.get(
        "rating",
        book.rating,
    )

    final_date_finished = validated.get(
        "date_finished",
        book.date_finished,
    )

    validation_error = validate_finished_book(
        final_status,
        final_rating,
        final_date_finished,
    )

    if validation_error:
        return jsonify({"error": validation_error}), 400

    for field, value in validated.items():
        if field not in data:
            continue

        if field == "title":
            value = value.strip()

            if not value:
                return jsonify({"error": "Book title cannot be blank."}), 400

        setattr(book, field, value)

    db.session.commit()

    return (
        jsonify(
            {"message": "Book updated successfully.", "book": serialize_book(book)}
        ),
        200,
    )


@books_bp.delete("/<int:book_id>")
@jwt_required()
def delete_book(book_id):
    user_id = int(get_jwt_identity())

    book = db.session.execute(
        db.select(Book).where(Book.id == book_id, Book.user_id == user_id)
    ).scalar_one_or_none()

    if book is None:
        return jsonify({"error": "Book not found."}), 404

    db.session.delete(book)
    db.session.commit()

    return "", 204

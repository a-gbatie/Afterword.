from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError

from app.extensions import db
from app.models import Book, Section
from app.schemas.section import SectionSchema, serialize_section

sections_bp = Blueprint(
    "sections", __name__, url_prefix="/api/books/<int:book_id>/sections"
)

section_schema = SectionSchema()


def get_owned_book(book_id):
    """Return a book only if it belongs to the current user."""
    user_id = int(get_jwt_identity())

    return db.session.execute(
        db.select(Book).where(Book.id == book_id, Book.user_id == user_id)
    ).scalar_one_or_none()


@sections_bp.get("")
@jwt_required()
def get_sections(book_id):
    book = get_owned_book(book_id)

    if book is None:
        return jsonify({"error": "Book not found."}), 404

    sections = (
        db.session.execute(
            db.select(Section)
            .where(Section.book_id == book.id)
            .order_by(Section.position, Section.id)
        )
        .scalars()
        .all()
    )

    return (
        jsonify(
            {
                "sections": [serialize_section(section) for section in sections],
                "count": len(sections),
            }
        ),
        200,
    )


@sections_bp.post("")
@jwt_required()
def create_section(book_id):
    book = get_owned_book(book_id)

    if book is None:
        return jsonify({"error": "Book not found."}), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "A JSON object is required."}), 400

    try:
        validated = section_schema.load(data)
    except ValidationError as err:
        return jsonify({"error": "Validation failed.", "details": err.messages}), 400

    title = validated["title"].strip()

    if not title:
        return jsonify({"error": "Section title cannot be blank."}), 400

    # New sections go after existing sections.
    last_position = db.session.execute(
        db.select(db.func.max(Section.position)).where(Section.book_id == book.id)
    ).scalar_one()

    next_position = last_position + 1 if last_position is not None else 0

    section = Section(
        book_id=book.id,
        title=title,
        body=validated.get("body", ""),
        position=next_position,
    )

    db.session.add(section)
    db.session.commit()

    return (
        jsonify(
            {
                "message": "Journal section created.",
                "section": serialize_section(section),
            }
        ),
        201,
    )


@sections_bp.patch("/<int:section_id>")
@jwt_required()
def update_section(book_id, section_id):
    book = get_owned_book(book_id)

    if book is None:
        return jsonify({"error": "Book not found."}), 404

    section = db.session.execute(
        db.select(Section).where(Section.id == section_id, Section.book_id == book.id)
    ).scalar_one_or_none()

    if section is None:
        return jsonify({"error": "Section not found."}), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict) or not data:
        return jsonify({"error": "A non-empty JSON object is required."}), 400

    # Position changes will use a dedicated reorder endpoint.
    allowed_fields = {"title", "body"}

    if not set(data).issubset(allowed_fields):
        return jsonify({"error": "Only title and body can be edited here."}), 400

    try:
        validated = section_schema.load(data, partial=True)
    except ValidationError as err:
        return jsonify({"error": "Validation failed.", "details": err.messages}), 400

    if "title" in validated:
        title = validated["title"].strip()

        if not title:
            return jsonify({"error": "Section title cannot be blank."}), 400

        section.title = title

    if "body" in validated:
        section.body = validated["body"]

    db.session.commit()

    return (
        jsonify(
            {
                "message": "Journal section updated.",
                "section": serialize_section(section),
            }
        ),
        200,
    )


@sections_bp.delete("/<int:section_id>")
@jwt_required()
def delete_section(book_id, section_id):
    book = get_owned_book(book_id)

    if book is None:
        return jsonify({"error": "Book not found."}), 404

    section = db.session.execute(
        db.select(Section).where(Section.id == section_id, Section.book_id == book.id)
    ).scalar_one_or_none()

    if section is None:
        return jsonify({"error": "Section not found."}), 404

    db.session.delete(section)
    db.session.commit()

    return "", 204


@sections_bp.put("/reorder")
@jwt_required()
def reorder_sections(book_id):
    book = get_owned_book(book_id)

    if book is None:
        return jsonify({"error": "Book not found."}), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict):
        return jsonify({"error": "A JSON object is required."}), 400

    section_ids = data.get("section_ids")

    if (
        not isinstance(section_ids, list)
        or any(type(section_id) is not int for section_id in section_ids)
        or len(section_ids) != len(set(section_ids))
    ):
        return jsonify({"error": "Provide a list of unique section IDs."}), 400

    sections = (
        db.session.execute(db.select(Section).where(Section.book_id == book.id))
        .scalars()
        .all()
    )

    sections_by_id = {section.id: section for section in sections}

    if set(section_ids) != set(sections_by_id):
        return (
            jsonify({"error": "Section IDs must match all sections in this book."}),
            400,
        )

    for position, section_id in enumerate(section_ids):
        sections_by_id[section_id].position = position

    db.session.commit()

    ordered_sections = [
        serialize_section(sections_by_id[section_id]) for section_id in section_ids
    ]

    return (
        jsonify(
            {
                "message": "Journal sections reordered.",
                "sections": ordered_sections,
            }
        ),
        200,
    )

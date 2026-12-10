from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError

from app.extensions import db
from app.models import Book
from app.schemas.book import BookSchema


books_bp = Blueprint(
  'books',
  __name__,
  url_prefix='/api/books'
)

book_schema = BookSchema()


@books_bp.post('')
@jwt_required()
def create_book():
  data = request.get_json(silent=True)

  if not isinstance(data, dict):
    return jsonify({
      'error': 'A JSON object is required.'
    }), 400

  try:
    validated = book_schema.load(data)
  except ValidationError as err:
    return jsonify({
      'error': 'Validation failed.',
      'details': err.messages
    }), 400

  title = validated['title'].strip()

  if not title:
    return jsonify({
      'error': 'Book title cannot be blank.'
    }), 400

  user_id = int(get_jwt_identity())

  book = Book(
    user_id=user_id,
    title=title,
    author=validated.get('author'),
    genre=validated.get('genre'),
    cover_url=validated.get('cover_url'),
    spine_color=validated.get('spine_color'),
    rating=validated.get('rating'),
    reading_status=validated.get('reading_status', 'tbr'),
    date_finished=validated.get('date_finished'),
  )

  db.session.add(book)
  db.session.commit()

  return jsonify({
    'message': 'Book added successfully.',
    'book': {
      'id': book.id,
      'title': book.title,
      'author': book.author,
      'reading_status': book.reading_status,
    }
}), 201
from datetime import datetime, timezone

from app.extensions import db


class Book(db.Model):
    __tablename__ = "books"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(
        db.Integer, db.ForeignKey("users.id"), nullable=False, index=True
    )

    title = db.Column(db.String(255), nullable=False)
    author = db.Column(db.String(255), nullable=True)
    genre = db.Column(db.String(100), nullable=True)
    cover_url = db.Column(db.Text, nullable=True)
    spine_color = db.Column(db.String(7), nullable=True)

    rating = db.Column(
        db.Integer,
        db.CheckConstraint(
            "rating IS NULL OR rating BETWEEN 1 AND 5", name="valid_book_rating"
        ),
        nullable=True,
    )

    reading_status = db.Column(
        db.String(20),
        db.CheckConstraint(
            "reading_status IN ('tbr', 'reading', 'finished')",
            name="valid_reading_status",
        ),
        nullable=False,
        default="tbr",
    )

    date_finished = db.Column(db.Date, nullable=True)

    created_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    updated_at = db.Column(
        db.DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    user = db.relationship("User", back_populates="books")

    sections = db.relationship(
        "Section",
        back_populates="book",
        cascade="all, delete-orphan",
        order_by="Section.position",
    )

    def __repr__(self):
        return f"<Book {self.title}>"

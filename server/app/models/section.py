from datetime import datetime, timezone

from app.extensions import db


class Section(db.Model):
    __tablename__ = "sections"

    id = db.Column(db.Integer, primary_key=True)

    book_id = db.Column(
        db.Integer, db.ForeignKey("books.id"), nullable=False, index=True
    )

    title = db.Column(db.String(100), nullable=False)

    body = db.Column(db.Text, nullable=False, default="")

    position = db.Column(db.Integer, nullable=False, default=0)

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

    book = db.relationship("Book", back_populates="sections")

    def __repr__(self):
        return f"<Section {self.title}>"

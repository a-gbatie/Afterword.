from flask import Flask, jsonify
from flask_cors import CORS

from app.config import Config
from app.extensions import db, migrate, jwt
from app import models
from app.routes.auth import auth_bp
from app.routes.books import books_bp
from app.routes.sections import sections_bp
from app.routes.ai import ai_bp


def create_app(config_overrides=None):
    app = Flask(__name__)

    # Load application configuration
    app.config.from_object(Config)

    if config_overrides:
        app.config.update(config_overrides)

    # Connect our extensions to Flask
    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(books_bp)
    app.register_blueprint(sections_bp)
    app.register_blueprint(ai_bp)

    # Allow requests from our React development server
    CORS(app, resources={r"/api/*": {"origins": ["http://localhost:5173"]}})

    # Simple endpoint to confirm our API is running
    @app.get("/api/health")
    def health_check():
        return jsonify({"status": "ok", "message": "Afterword API is running"}), 200

    return app

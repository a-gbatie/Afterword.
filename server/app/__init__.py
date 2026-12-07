from flask import Flask, jsonify
from flask_cors import CORS

from app.config import Config
from app.extensions import db, migrate, jwt


def create_app():
  app = Flask(__name__)

  # Load application configuration
  app.config.from_object(Config)

  # Connect our extensions to Flask
  db.init_app(app)
  migrate.init_app(app, db)
  jwt.init_app(app)
  
  from app import models

  # Allow requests from our React development server
  CORS(app, resources={
    r'/api/*': {
      'origins': ['http://localhost:5173']
    }
  })

  # Simple endpoint to confirm our API is running
  @app.get('/api/health')
  def health_check():
    return jsonify({
      'status': 'ok',
      'message': 'Afterword API is running'
    }), 200

  return app

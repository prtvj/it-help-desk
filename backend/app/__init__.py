from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS


db = SQLAlchemy()


def create_app():

    app = Flask(__name__)

    # -----------------------------
    # HOME / BROWSER PAGE
    # -----------------------------

    @app.route("/")
    def home():
        return jsonify({
            "message": "IT Help Desk API is running"
        })

    # -----------------------------
    # CONFIGURATION
    # -----------------------------

    app.config.from_object("config.Config")

    # -----------------------------
    # DATABASE
    # -----------------------------

    db.init_app(app)

    # -----------------------------
    # CORS
    # -----------------------------

    CORS(app)

    # -----------------------------
    # TICKET ROUTES
    # -----------------------------

    from app.routes import routes
    app.register_blueprint(
        routes,
        url_prefix="/api"
    )

    # -----------------------------
    # AUTH ROUTES
    # -----------------------------

    from app.auth import auth
    app.register_blueprint(
        auth,
        url_prefix="/api/auth"
    )

    # -----------------------------
    # LOAD MODELS
    # -----------------------------

    from app import models

    # -----------------------------
    # CREATE DATABASE TABLES
    # -----------------------------

    with app.app_context():
        db.create_all()

    return app
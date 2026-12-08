import os

from flask import Flask, jsonify

from app.api.auth_routes import auth_bp
from app.api.portal_routes import portal_bp
from app.api.public_routes import public_bp
from app.api.request_routes import requests_bp
from app.api.service_routes import services_bp
from app.extensions import cors, db, jwt, limiter, migrate
from app.middleware.auth import register_jwt_callbacks
from app.middleware.errors import register_error_handlers, register_security_headers
from config import CONFIG_MAP


def create_app(config_name: str | None = None) -> Flask:
    env_name = config_name or os.getenv("FLASK_ENV", "development")
    config_cls = CONFIG_MAP.get(env_name, CONFIG_MAP["development"])

    app = Flask(__name__)
    app.config.from_object(config_cls)

    db.init_app(app)
    migrate.init_app(app, db)
    jwt.init_app(app)
    limiter.init_app(app)
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )

    from app import models  # noqa: F401 — ensure models are registered for Alembic

    register_jwt_callbacks()
    register_error_handlers(app)
    register_security_headers(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(public_bp)
    app.register_blueprint(services_bp)
    app.register_blueprint(requests_bp)
    app.register_blueprint(portal_bp)

    @app.get("/api/health")
    def health():
        return jsonify({"status": "ok"}), 200

    return app

from flask import Blueprint

item_bp = Blueprint("items", __name__, url_prefix="/api")
stats_bp = Blueprint("stats", __name__, url_prefix="/api")

from . import item_routes, stats_routes  # noqa: E402, F401

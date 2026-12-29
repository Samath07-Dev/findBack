from flask import jsonify

from models import Item
from . import stats_bp


@stats_bp.route("/stats", methods=["GET"])
def get_stats():
    total_items = Item.query.count()
    lost_items = Item.query.filter_by(report_type="Lost").count()
    found_items = Item.query.filter_by(report_type="Found").count()
    open_items = Item.query.filter_by(status="Open").count()
    claimed_items = Item.query.filter_by(status="Claimed").count()
    returned_items = Item.query.filter_by(status="Returned").count()

    return jsonify(
        {
            "success": True,
            "total_items": total_items,
            "lost_items": lost_items,
            "found_items": found_items,
            "open_items": open_items,
            "claimed_items": claimed_items,
            "returned_items": returned_items,
        }
    )

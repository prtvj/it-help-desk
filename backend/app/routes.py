from flask import Blueprint, jsonify, request

from app import db
from app.models import Ticket, TicketUpdate, User


routes = Blueprint("routes", __name__)


# =========================================================
# HELPER — CHECK TECHNICIAN / ADMIN
# =========================================================

def get_user_from_request():

    user_id = request.args.get(
        "user_id",
        type=int
    )

    if not user_id:
        return None

    return User.query.get(user_id)


def is_staff(user):

    if not user:
        return False

    return user.role in ["technician", "admin"]


# =========================================================
# HOME
# =========================================================

@routes.route("/")
def home():

    return jsonify({
        "message": "IT Help Desk API is running"
    })


# =========================================================
# CREATE TICKET
# =========================================================

@routes.route("/tickets", methods=["POST"])
def create_ticket():

    data = request.get_json() or {}

    user_id = data.get("user_id")
    title = data.get("title")
    description = data.get("description")
    category = data.get("category")
    priority = data.get("priority", "Medium")


    if not user_id or not title or not description or not category:

        return jsonify({
            "message": "Required fields are missing"
        }), 400


    user = User.query.get(user_id)


    if not user:

        return jsonify({
            "message": "User not found"
        }), 404


    ticket = Ticket(

        user_id=user_id,

        title=title,

        description=description,

        category=category,

        priority=priority

    )


    db.session.add(ticket)

    db.session.commit()


    # Initial history entry

    update = TicketUpdate(

        ticket_id=ticket.id,

        updated_by=user_id,

        old_status=None,

        new_status=ticket.status,

        comment="Ticket created"

    )


    db.session.add(update)

    db.session.commit()


    return jsonify({

        "message": "Ticket created successfully",

        "ticket_id": ticket.id

    }), 201


# =========================================================
# GET ALL TICKETS
# =========================================================

@routes.route("/tickets", methods=["GET"])
def get_tickets():

    tickets = Ticket.query.all()

    result = []


    for ticket in tickets:

        result.append({

            "id": ticket.id,

            "user_id": ticket.user_id,

            "title": ticket.title,

            "description": ticket.description,

            "category": ticket.category,

            "priority": ticket.priority,

            "status": ticket.status,

            "assigned_to": ticket.assigned_to,

            "created_at": (

                ticket.created_at.isoformat()

                if ticket.created_at

                else None

            )

        })


    return jsonify(result)


# =========================================================
# GET SINGLE TICKET
# =========================================================

@routes.route(
    "/tickets/<int:ticket_id>",
    methods=["GET"]
)
def get_ticket(ticket_id):

    ticket = Ticket.query.get(ticket_id)


    if not ticket:

        return jsonify({
            "message": "Ticket not found"
        }), 404


    return jsonify({

        "id": ticket.id,

        "user_id": ticket.user_id,

        "title": ticket.title,

        "description": ticket.description,

        "category": ticket.category,

        "priority": ticket.priority,

        "status": ticket.status,

        "assigned_to": ticket.assigned_to,

        "created_at": (

            ticket.created_at.isoformat()

            if ticket.created_at

            else None

        ),

        "updated_at": (

            ticket.updated_at.isoformat()

            if ticket.updated_at

            else None

        )

    })


# =========================================================
# UPDATE TICKET
# =========================================================

@routes.route(
    "/tickets/<int:ticket_id>",
    methods=["PUT"]
)
def update_ticket(ticket_id):

    ticket = Ticket.query.get(ticket_id)


    if not ticket:

        return jsonify({
            "message": "Ticket not found"
        }), 404


    data = request.get_json() or {}


    old_status = ticket.status


    if "title" in data:
        ticket.title = data["title"]


    if "description" in data:
        ticket.description = data["description"]


    if "priority" in data:
        ticket.priority = data["priority"]


    if "status" in data:
        ticket.status = data["status"]


    if "assigned_to" in data:

        assigned_to = data.get("assigned_to")

        if assigned_to is not None:

            technician = User.query.get(
                assigned_to
            )


            if not technician:

                return jsonify({
                    "message": "Assigned user not found"
                }), 404


            if technician.role not in [
                "technician",
                "admin"
            ]:

                return jsonify({
                    "message": "Ticket can only be assigned to a technician or admin"
                }), 400


        ticket.assigned_to = assigned_to


    ticket.updated_at = db.func.now()


    # =====================================================
    # HISTORY
    # =====================================================

    updated_by = data.get(
        "updated_by",
        ticket.user_id
    )


    status_changed = (
        old_status != ticket.status
    )


    assignment_changed = (
        "assigned_to" in data
    )


    if status_changed:

        update = TicketUpdate(

            ticket_id=ticket.id,

            updated_by=updated_by,

            old_status=old_status,

            new_status=ticket.status,

            comment=data.get(
                "comment",
                f"Status changed from {old_status} to {ticket.status}"
            )

        )

        db.session.add(update)


    elif assignment_changed:

        update = TicketUpdate(

            ticket_id=ticket.id,

            updated_by=updated_by,

            old_status=ticket.status,

            new_status=ticket.status,

            comment=(
                "Ticket assigned to "
                f"User #{ticket.assigned_to}"
                if ticket.assigned_to
                else "Ticket assignment removed"
            )

        )

        db.session.add(update)


    db.session.commit()


    return jsonify({

        "message": "Ticket updated successfully"

    })


# =========================================================
# GET TICKET HISTORY
# =========================================================

@routes.route(
    "/tickets/<int:ticket_id>/updates",
    methods=["GET"]
)
def get_ticket_updates(ticket_id):

    ticket = Ticket.query.get(ticket_id)


    if not ticket:

        return jsonify({
            "message": "Ticket not found"
        }), 404


    updates = TicketUpdate.query.filter_by(

        ticket_id=ticket_id

    ).order_by(

        TicketUpdate.created_at.asc()

    ).all()


    result = []


    for update in updates:

        result.append({

            "id": update.id,

            "ticket_id": update.ticket_id,

            "updated_by": update.updated_by,

            "old_status": update.old_status,

            "new_status": update.new_status,

            "comment": update.comment,

            "created_at": (

                update.created_at.isoformat()

                if update.created_at

                else None

            )

        })


    return jsonify(result)


# =========================================================
# DASHBOARD STATISTICS
# =========================================================

@routes.route(
    "/dashboard/stats",
    methods=["GET"]
)
def dashboard_stats():

    user_id = request.args.get(
        "user_id",
        type=int
    )


    if not user_id:

        return jsonify({
            "message": "user_id is required"
        }), 400


    total = Ticket.query.filter_by(
        user_id=user_id
    ).count()


    open_count = Ticket.query.filter_by(
        user_id=user_id,
        status="Open"
    ).count()


    in_progress = Ticket.query.filter_by(
        user_id=user_id,
        status="In Progress"
    ).count()


    resolved = Ticket.query.filter_by(
        user_id=user_id,
        status="Resolved"
    ).count()


    closed = Ticket.query.filter_by(
        user_id=user_id,
        status="Closed"
    ).count()


    return jsonify({

        "total": total,

        "open": open_count,

        "in_progress": in_progress,

        "resolved": resolved,

        "closed": closed

    })


# =========================================================
# GET TECHNICIANS / ADMINS
# =========================================================

@routes.route(
    "/staff",
    methods=["GET"]
)
def get_staff():

    users = User.query.filter(
        User.role.in_([
            "technician",
            "admin"
        ])
    ).all()


    result = []


    for user in users:

        result.append({

            "id": user.id,

            "name": user.name,

            "email": user.email,

            "role": user.role

        })


    return jsonify(result)


# =========================================================
# GET ALL TICKETS — STAFF
# =========================================================

@routes.route(
    "/staff/tickets",
    methods=["GET"]
)
def get_staff_tickets():

    user = get_user_from_request()


    if not user:

        return jsonify({
            "message": "user_id is required"
        }), 400


    if not is_staff(user):

        return jsonify({
            "message": "Access denied. Technician or admin role required."
        }), 403


    tickets = Ticket.query.order_by(
        Ticket.created_at.desc()
    ).all()


    result = []


    for ticket in tickets:

        result.append({

            "id": ticket.id,

            "user_id": ticket.user_id,

            "title": ticket.title,

            "description": ticket.description,

            "category": ticket.category,

            "priority": ticket.priority,

            "status": ticket.status,

            "assigned_to": ticket.assigned_to,

            "created_at": (

                ticket.created_at.isoformat()

                if ticket.created_at

                else None

            ),

            "updated_at": (

                ticket.updated_at.isoformat()

                if ticket.updated_at

                else None

            )

        })


    return jsonify(result)


# =========================================================
# ASSIGN TICKET
# =========================================================

@routes.route(
    "/staff/tickets/<int:ticket_id>/assign",
    methods=["PUT"]
)
def assign_ticket(ticket_id):

    staff_user = get_user_from_request()


    if not staff_user:

        return jsonify({
            "message": "user_id is required"
        }), 400


    if not is_staff(staff_user):

        return jsonify({
            "message": "Access denied"
        }), 403


    ticket = Ticket.query.get(ticket_id)


    if not ticket:

        return jsonify({
            "message": "Ticket not found"
        }), 404


    data = request.get_json() or {}


    technician_id = data.get(
        "assigned_to"
    )


    if not technician_id:

        return jsonify({
            "message": "assigned_to is required"
        }), 400


    technician = User.query.get(
        technician_id
    )


    if not technician:

        return jsonify({
            "message": "Technician not found"
        }), 404


    if technician.role not in [
        "technician",
        "admin"
    ]:

        return jsonify({
            "message": "User is not a technician or admin"
        }), 400


    ticket.assigned_to = technician.id


    update = TicketUpdate(

        ticket_id=ticket.id,

        updated_by=staff_user.id,

        old_status=ticket.status,

        new_status=ticket.status,

        comment=(
            f"Ticket assigned to "
            f"{technician.name}"
        )

    )


    db.session.add(update)

    db.session.commit()


    return jsonify({

        "message": "Ticket assigned successfully",

        "assigned_to": technician.id,

        "assigned_name": technician.name

    })


# =========================================================
# DELETE TICKET
# =========================================================

@routes.route(
    "/tickets/<int:ticket_id>",
    methods=["DELETE"]
)
def delete_ticket(ticket_id):

    ticket = Ticket.query.get(ticket_id)


    if not ticket:

        return jsonify({
            "message": "Ticket not found"
        }), 404


    TicketUpdate.query.filter_by(
        ticket_id=ticket_id
    ).delete()


    db.session.delete(ticket)

    db.session.commit()


    return jsonify({

        "message": "Ticket deleted successfully"

    })
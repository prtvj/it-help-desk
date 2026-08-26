from flask import Blueprint, jsonify, request

from app import db
from app.models import User


auth = Blueprint(
    "auth",
    __name__
)


# ==========================================
# REGISTER
# ==========================================

@auth.route("/register", methods=["POST"])
def register():

    data = request.get_json()

    if not data:

        return jsonify({
            "message": "Request data is missing"
        }), 400


    name = data.get("name", "").strip()

    email = data.get("email", "").strip().lower()

    password = data.get("password", "")


    # ======================================
    # VALIDATION
    # ======================================

    if not name or not email or not password:

        return jsonify({
            "message": "Name, email and password are required"
        }), 400


    if len(name) < 2:

        return jsonify({
            "message": "Name must contain at least 2 characters"
        }), 400


    if len(password) < 6:

        return jsonify({
            "message": "Password must contain at least 6 characters"
        }), 400


    # ======================================
    # CHECK EXISTING USER
    # ======================================

    existing_user = User.query.filter_by(
        email=email
    ).first()


    if existing_user:

        return jsonify({
            "message": "Email is already registered"
        }), 409


    # ======================================
    # CREATE USER
    # ======================================

    user = User(

        name=name,

        email=email

    )


    # Password is hashed here.
    # Plain password is NOT stored.

    user.set_password(password)


    db.session.add(user)

    db.session.commit()


    # ======================================
    # RESPONSE
    # ======================================

    return jsonify({

        "message": "Registration successful",

        "user": {

            "id": user.id,

            "name": user.name,

            "email": user.email,

            "role": user.role

        }

    }), 201


# ==========================================
# LOGIN
# ==========================================

@auth.route("/login", methods=["POST"])
def login():

    data = request.get_json()


    if not data:

        return jsonify({
            "message": "Request data is missing"
        }), 400


    email = data.get(
        "email",
        ""
    ).strip().lower()


    password = data.get(
        "password",
        ""
    )


    # ======================================
    # VALIDATION
    # ======================================

    if not email or not password:

        return jsonify({
            "message": "Email and password are required"
        }), 400


    # ======================================
    # FIND USER
    # ======================================

    user = User.query.filter_by(
        email=email
    ).first()


    if not user:

        return jsonify({
            "message": "Invalid email or password"
        }), 401


    # ======================================
    # CHECK PASSWORD
    # ======================================

    if not user.check_password(password):

        return jsonify({
            "message": "Invalid email or password"
        }), 401


    # ======================================
    # LOGIN SUCCESS
    # ======================================

    return jsonify({

        "message": "Login successful",

        "user": {

            "id": user.id,

            "name": user.name,

            "email": user.email,

            "role": user.role

        }

    }), 200
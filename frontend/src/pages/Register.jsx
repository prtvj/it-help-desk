import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { registerUser } from "../services/api";

function Register() {
    const navigate = useNavigate();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleRegister(event) {
        event.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const result = await registerUser({
                name: name.trim(),
                email: email.trim(),
                password,
            });

            if (result.status === 201) {
                setSuccess(
                    "Registration successful! Redirecting..."
                );

                setTimeout(() => {
                    navigate("/login");
                }, 1500);
            } else {
                setError(
                    result.data?.message ||
                    "Registration failed"
                );
            }

        } catch (error) {
            console.error("Registration error:", error);

            setError(
                error.message ||
                "Could not connect to the server"
            );

        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="auth-page">

            <div className="auth-card">

                {/* Brand */}
                <div
                    style={{
                        textAlign: "center",
                        marginBottom: "30px",
                    }}
                >
                    <div
                        style={{
                            width: "58px",
                            height: "58px",
                            margin: "0 auto 15px",
                            borderRadius: "14px",
                            background: "#2563eb",
                            color: "white",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: "22px",
                            fontWeight: "800",
                        }}
                    >
                        IT
                    </div>

                    <h1>IT Help Desk</h1>

                    <p>
                        Support Management System
                    </p>
                </div>


                {/* Heading */}
                <div
                    style={{
                        marginBottom: "25px",
                    }}
                >
                    <h2
                        style={{
                            fontSize: "24px",
                            color: "#111827",
                            marginBottom: "6px",
                        }}
                    >
                        Create your account
                    </h2>

                    <p
                        style={{
                            color: "#64748b",
                            fontSize: "15px",
                        }}
                    >
                        Register to access the IT Help Desk
                    </p>
                </div>


                {/* Error */}
                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}


                {/* Success */}
                {success && (
                    <div className="form-success">
                        {success}
                    </div>
                )}


                {/* Form */}
                <form
                    className="auth-form"
                    onSubmit={handleRegister}
                >

                    {/* Name */}
                    <div className="form-group">

                        <label htmlFor="name">
                            Full Name
                        </label>

                        <input
                            id="name"
                            type="text"
                            value={name}
                            onChange={(event) =>
                                setName(event.target.value)
                            }
                            placeholder="Enter your full name"
                            required
                        />

                    </div>


                    {/* Email */}
                    <div className="form-group">

                        <label htmlFor="register-email">
                            Email Address
                        </label>

                        <input
                            id="register-email"
                            type="email"
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            placeholder="Enter your email"
                            required
                        />

                    </div>


                    {/* Password */}
                    <div className="form-group">

                        <label htmlFor="register-password">
                            Password
                        </label>

                        <input
                            id="register-password"
                            type="password"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            placeholder="Create a password"
                            minLength="6"
                            required
                        />

                    </div>


                    {/* Button */}
                    <button
                        type="submit"
                        className="primary-button"
                        disabled={loading}
                    >
                        {loading
                            ? "Creating Account..."
                            : "Create Account"
                        }
                    </button>

                </form>


                {/* Login link */}
                <div className="auth-footer">

                    <span>
                        Already have an account?{" "}
                    </span>

                    <Link to="/login">
                        Sign in
                    </Link>

                </div>

            </div>

        </div>
    );
}

export default Register;
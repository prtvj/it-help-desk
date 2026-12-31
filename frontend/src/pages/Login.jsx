import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from "../services/api";

function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleLogin(event) {
        event.preventDefault();

        setLoading(true);
        setError("");

        try {
            const response = await fetch(
                apiUrl("/auth/login"),
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        email: email.trim(),
                        password,
                    }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Login failed"
                );
            }

            localStorage.setItem(
                "user",
                JSON.stringify(data.user)
            );

            navigate("/dashboard");

        } catch (error) {
            console.error("Login error:", error);

            setError(
                error.message || "Unable to login."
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
                        Welcome back
                    </h2>

                    <p
                        style={{
                            color: "#64748b",
                            fontSize: "15px",
                        }}
                    >
                        Sign in to your account to continue
                    </p>
                </div>


                {/* Error */}
                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}


                {/* Login Form */}
                <form
                    className="auth-form"
                    onSubmit={handleLogin}
                >

                    {/* Email */}
                    <div className="form-group">

                        <label htmlFor="email">
                            Email Address
                        </label>

                        <input
                            id="email"
                            type="email"
                            placeholder="Enter your email"
                            value={email}
                            onChange={(event) =>
                                setEmail(event.target.value)
                            }
                            required
                        />

                    </div>


                    {/* Password */}
                    <div className="form-group">

                        <label htmlFor="password">
                            Password
                        </label>

                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            required
                        />

                    </div>


                    {/* Login Button */}
                    <button
                        type="submit"
                        className="primary-button"
                        disabled={loading}
                    >
                        {loading
                            ? "Signing in..."
                            : "Sign In"
                        }
                    </button>

                </form>


                {/* Register */}
                <div className="auth-footer">

                    <span>
                        Don't have an account?{" "}
                    </span>

                    <Link to="/register">
                        Create an account
                    </Link>

                </div>

            </div>

        </div>
    );
}

export default Login;
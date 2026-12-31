import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from "../services/api";

function MyTickets() {
    const navigate = useNavigate();

    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const storedUser = localStorage.getItem("user");

        if (!storedUser) {
            navigate("/login");
            return;
        }

        try {
            const user = JSON.parse(storedUser);
            loadTickets(user.id);
        } catch (error) {
            console.error("User data error:", error);

            localStorage.removeItem("user");
            navigate("/login");
        }
    }, [navigate]);

    async function loadTickets(userId) {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                apiUrl(`/tickets?user_id=${userId}`)
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load tickets"
                );
            }

            const userTickets = data.filter(
                (ticket) => ticket.user_id === userId
            );

            setTickets(userTickets);
        } catch (error) {
            console.error("Tickets error:", error);

            setError(
                error.message || "Unable to load tickets."
            );
        } finally {
            setLoading(false);
        }
    }

    function handleLogout() {
        localStorage.removeItem("user");
        navigate("/login");
    }

    function getStatusClass(status) {
        switch (status) {
            case "Open":
                return "ticket-status open";

            case "In Progress":
                return "ticket-status progress";

            case "Resolved":
                return "ticket-status resolved";

            case "Closed":
                return "ticket-status closed";

            default:
                return "ticket-status";
        }
    }

    function getPriorityClass(priority) {
        switch (priority) {
            case "High":
                return "ticket-priority high";

            case "Medium":
                return "ticket-priority medium";

            case "Low":
                return "ticket-priority low";

            default:
                return "ticket-priority";
        }
    }

    if (loading) {
        return (
            <div className="dashboard-page">

                <nav className="navbar">
                    <div className="navbar-brand">
                        IT Help Desk
                    </div>
                </nav>

                <div className="loading-screen">
                    <div className="loading-spinner"></div>

                    <p>
                        Loading your tickets...
                    </p>
                </div>

            </div>
        );
    }

    return (
        <div className="dashboard-page">

            {/* NAVBAR */}

            <nav className="navbar">

                <div className="navbar-brand">
                    IT Help Desk
                </div>

                <div className="navbar-links">

                    <Link to="/dashboard">
                        Dashboard
                    </Link>

                    <Link
                        to="/my-tickets"
                        className="active-link"
                    >
                        My Tickets
                    </Link>

                    <Link to="/create-ticket">
                        Create Ticket
                    </Link>

                    <button
                        onClick={handleLogout}
                        className="logout-button"
                    >
                        Logout
                    </button>

                </div>

            </nav>


            {/* MAIN */}

            <main className="tickets-container">

                {/* HEADER */}

                <div className="tickets-header">

                    <div>

                        <h1>
                            My Tickets
                        </h1>

                        <p>
                            Track and manage your IT support requests
                        </p>

                    </div>

                    <Link
                        to="/create-ticket"
                        className="primary-button"
                    >
                        + Create Ticket
                    </Link>

                </div>


                {/* ERROR */}

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}


                {/* SUMMARY */}

                <div className="ticket-summary">

                    <div>

                        <span className="summary-number">
                            {tickets.length}
                        </span>

                        <span className="summary-text">
                            Total Tickets
                        </span>

                    </div>

                </div>


                {/* EMPTY */}

                {tickets.length === 0 ? (

                    <div className="empty-tickets">

                        <div className="empty-icon">
                            🎫
                        </div>

                        <h2>
                            No tickets yet
                        </h2>

                        <p>
                            You haven't created any IT support
                            requests yet.
                        </p>

                        <Link
                            to="/create-ticket"
                            className="primary-button"
                        >
                            Create Your First Ticket
                        </Link>

                    </div>

                ) : (

                    /* TICKETS */

                    <div className="tickets-grid">

                        {tickets.map((ticket) => (

                            <div
                                className="ticket-card"
                                key={ticket.id}
                                onClick={() =>
                                    navigate(
                                        `/ticket/${ticket.id}`
                                    )
                                }
                                role="button"
                                tabIndex={0}
                                onKeyDown={(event) => {
                                    if (
                                        event.key === "Enter" ||
                                        event.key === " "
                                    ) {
                                        navigate(
                                            `/ticket/${ticket.id}`
                                        );
                                    }
                                }}
                                style={{
                                    cursor: "pointer"
                                }}
                            >

                                {/* TOP */}

                                <div className="ticket-card-top">

                                    <span className="ticket-number">
                                        #{ticket.id}
                                    </span>

                                    <span
                                        className={getStatusClass(
                                            ticket.status
                                        )}
                                    >
                                        {ticket.status}
                                    </span>

                                </div>


                                {/* TITLE */}

                                <h2 className="ticket-title">
                                    {ticket.title}
                                </h2>


                                {/* DESCRIPTION */}

                                <p className="ticket-description">
                                    {ticket.description}
                                </p>


                                {/* DETAILS */}

                                <div className="ticket-details">

                                    <div className="ticket-detail">

                                        <span className="detail-label">
                                            Category
                                        </span>

                                        <span className="detail-value">
                                            {ticket.category}
                                        </span>

                                    </div>


                                    <div className="ticket-detail">

                                        <span className="detail-label">
                                            Priority
                                        </span>

                                        <span
                                            className={getPriorityClass(
                                                ticket.priority
                                            )}
                                        >
                                            {ticket.priority}
                                        </span>

                                    </div>

                                </div>


                                {/* FOOTER */}

                                <div className="ticket-footer">

                                    <span>
                                        Ticket #{ticket.id}
                                    </span>

                                    <span>
                                        View Details →
                                    </span>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </main>

        </div>
    );
}

export default MyTickets;
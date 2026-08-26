import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

function TicketDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [ticket, setTicket] = useState(null);
    const [history, setHistory] = useState([]);
    const [staff, setStaff] = useState([]);

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("Medium");
    const [status, setStatus] = useState("Open");
    const [assignedTo, setAssignedTo] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // =====================================================
    // LOAD TICKET + HISTORY + STAFF
    // =====================================================

    useEffect(() => {
        const storedUser = localStorage.getItem("user");

        if (!storedUser) {
            navigate("/login");
            return;
        }

        loadTicket();
        loadHistory();
        loadStaff();
    }, [id, navigate]);

    // =====================================================
    // LOAD TICKET
    // =====================================================

    async function loadTicket() {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `http://127.0.0.1:5000/api/tickets/${id}`
            );

            const text = await response.text();

            let data;

            try {
                data = JSON.parse(text);
            } catch {
                throw new Error(
                    "Server returned an invalid response."
                );
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Unable to load ticket"
                );
            }

            setTicket(data);

            setTitle(data.title || "");
            setDescription(data.description || "");
            setPriority(data.priority || "Medium");
            setStatus(data.status || "Open");

            setAssignedTo(
                data.assigned_to
                    ? String(data.assigned_to)
                    : ""
            );

        } catch (error) {
            console.error(
                "Ticket details error:",
                error
            );

            setError(
                error.message ||
                "Unable to load ticket."
            );

        } finally {
            setLoading(false);
        }
    }

    // =====================================================
    // LOAD HISTORY
    // =====================================================

    async function loadHistory() {
        try {
            const response = await fetch(
                `http://127.0.0.1:5000/api/tickets/${id}/updates`
            );

            const text = await response.text();

            let data;

            try {
                data = JSON.parse(text);
            } catch {
                throw new Error(
                    "Invalid history response."
                );
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Unable to load ticket history"
                );
            }

            setHistory(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (error) {
            console.error(
                "History error:",
                error
            );

            // History failure should not
            // prevent ticket details from loading.
            setHistory([]);
        }
    }

    // =====================================================
    // LOAD STAFF
    // =====================================================

    async function loadStaff() {
        try {
            const response = await fetch(
                "http://127.0.0.1:5000/api/staff"
            );

            const text = await response.text();

            let data;

            try {
                data = JSON.parse(text);
            } catch {
                throw new Error(
                    "Invalid staff response."
                );
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Unable to load staff"
                );
            }

            setStaff(
                Array.isArray(data)
                    ? data
                    : []
            );

        } catch (error) {
            console.error(
                "Staff loading error:",
                error
            );

            setStaff([]);
        }
    }

    // =====================================================
    // UPDATE TICKET
    // =====================================================

    async function handleUpdate(event) {
        event.preventDefault();

        setSaving(true);
        setError("");
        setSuccess("");

        try {
            const storedUser =
                localStorage.getItem("user");

            if (!storedUser) {
                navigate("/login");
                return;
            }

            const user =
                JSON.parse(storedUser);

            const response = await fetch(
                `http://127.0.0.1:5000/api/tickets/${id}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({
                        title: title,
                        description: description,
                        priority: priority,
                        status: status,

                        assigned_to: assignedTo
                            ? Number(assignedTo)
                            : null,

                        updated_by: user.id
                    })
                }
            );

            const text =
                await response.text();

            let data;

            try {
                data = JSON.parse(text);
            } catch {
                throw new Error(
                    "Server returned an invalid response."
                );
            }

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Unable to update ticket"
                );
            }

            // Update local ticket state
            setTicket({
                ...ticket,
                title: title,
                description: description,
                priority: priority,
                status: status,
                assigned_to: assignedTo
                    ? Number(assignedTo)
                    : null
            });

            setSuccess(
                "Ticket updated successfully."
            );

            // Reload history
            await loadHistory();

        } catch (error) {
            console.error(
                "Update ticket error:",
                error
            );

            setError(
                error.message ||
                "Unable to update ticket."
            );

        } finally {
            setSaving(false);
        }
    }

    // =====================================================
    // STATUS CLASS
    // =====================================================

    function getStatusClass(statusValue) {
        switch (statusValue) {
            case "Open":
                return "open";

            case "In Progress":
                return "progress";

            case "Resolved":
                return "resolved";

            case "Closed":
                return "closed";

            default:
                return "";
        }
    }

    // =====================================================
    // PRIORITY CLASS
    // =====================================================

    function getPriorityClass(priorityValue) {
        switch (priorityValue) {
            case "High":
                return "high";

            case "Medium":
                return "medium";

            case "Low":
                return "low";

            default:
                return "";
        }
    }

    // =====================================================
    // FORMAT DATE
    // =====================================================

    function formatDate(dateString) {
        if (!dateString) {
            return "Unknown date";
        }

        const date = new Date(dateString);

        if (Number.isNaN(date.getTime())) {
            return "Unknown date";
        }

        return date.toLocaleString();
    }

    // =====================================================
    // LOADING
    // =====================================================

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
                        Loading ticket...
                    </p>

                </div>

            </div>
        );
    }

    // =====================================================
    // TICKET NOT FOUND
    // =====================================================

    if (!ticket) {
        return (
            <div className="dashboard-page">

                <nav className="navbar">

                    <div className="navbar-brand">
                        IT Help Desk
                    </div>

                    <div className="navbar-links">

                        <Link to="/dashboard">
                            Dashboard
                        </Link>

                        <Link to="/my-tickets">
                            My Tickets
                        </Link>

                        <Link to="/create-ticket">
                            Create Ticket
                        </Link>

                    </div>

                </nav>

                <main className="tickets-container">

                    <div className="error-message">
                        {error || "Ticket not found."}
                    </div>

                    <Link
                        to="/my-tickets"
                        className="secondary-button"
                    >
                        ← Back to My Tickets
                    </Link>

                </main>

            </div>
        );
    }

    // =====================================================
    // PAGE
    // =====================================================

    return (
        <div className="dashboard-page">

            {/* =================================================
                NAVBAR
            ================================================= */}

            <nav className="navbar">

                <div className="navbar-brand">
                    IT Help Desk
                </div>

                <div className="navbar-links">

                    <Link to="/dashboard">
                        Dashboard
                    </Link>

                    <Link to="/my-tickets">
                        My Tickets
                    </Link>

                    <Link to="/create-ticket">
                        Create Ticket
                    </Link>

                </div>

            </nav>

            {/* =================================================
                MAIN CONTENT
            ================================================= */}

            <main className="tickets-container">

                {/* =================================================
                    HEADER
                ================================================= */}

                <div className="tickets-header">

                    <div>

                        <h1>
                            Ticket Details
                        </h1>

                        <p>
                            View and update your support ticket.
                        </p>

                    </div>

                    <Link
                        to="/my-tickets"
                        className="secondary-button"
                    >
                        ← Back to My Tickets
                    </Link>

                </div>

                {/* =================================================
                    ERROR
                ================================================= */}

                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                {/* =================================================
                    SUCCESS
                ================================================= */}

                {success && (
                    <div className="form-success">
                        {success}
                    </div>
                )}

                {/* =================================================
                    TICKET FORM
                ================================================= */}

                <form
                    className="ticket-form"
                    onSubmit={handleUpdate}
                >

                    {/* TOP */}

                    <div className="ticket-card-top">

                        <span className="ticket-number">
                            Ticket #{ticket.id}
                        </span>

                        <span
                            className={
                                `ticket-status ${getStatusClass(status)}`
                            }
                        >
                            {status}
                        </span>

                    </div>

                    {/* TITLE */}

                    <div className="form-group">

                        <label htmlFor="ticket-title">
                            Ticket Title
                        </label>

                        <input
                            id="ticket-title"
                            type="text"
                            value={title}
                            onChange={(event) =>
                                setTitle(
                                    event.target.value
                                )
                            }
                            required
                        />

                    </div>

                    {/* DESCRIPTION */}

                    <div className="form-group">

                        <label htmlFor="ticket-description">
                            Description
                        </label>

                        <textarea
                            id="ticket-description"
                            rows="7"
                            value={description}
                            onChange={(event) =>
                                setDescription(
                                    event.target.value
                                )
                            }
                            required
                        />

                    </div>

                    {/* CATEGORY */}

                    <div className="form-group">

                        <label htmlFor="ticket-category">
                            Category
                        </label>

                        <input
                            id="ticket-category"
                            type="text"
                            value={
                                ticket.category || ""
                            }
                            disabled
                        />

                    </div>

                    {/* PRIORITY */}

                    <div className="form-group">

                        <label htmlFor="ticket-priority">
                            Priority
                        </label>

                        <select
                            id="ticket-priority"
                            value={priority}
                            onChange={(event) =>
                                setPriority(
                                    event.target.value
                                )
                            }
                        >

                            <option value="Low">
                                Low
                            </option>

                            <option value="Medium">
                                Medium
                            </option>

                            <option value="High">
                                High
                            </option>

                        </select>

                    </div>

                    {/* STATUS */}

                    <div className="form-group">

                        <label htmlFor="ticket-status">
                            Status
                        </label>

                        <select
                            id="ticket-status"
                            value={status}
                            onChange={(event) =>
                                setStatus(
                                    event.target.value
                                )
                            }
                        >

                            <option value="Open">
                                Open
                            </option>

                            <option value="In Progress">
                                In Progress
                            </option>

                            <option value="Resolved">
                                Resolved
                            </option>

                            <option value="Closed">
                                Closed
                            </option>

                        </select>

                    </div>

                    {/* ASSIGNED TO */}

                    <div className="form-group">

                        <label htmlFor="ticket-assigned">
                            Assigned To
                        </label>

                        <select
                            id="ticket-assigned"
                            value={assignedTo}
                            onChange={(event) =>
                                setAssignedTo(
                                    event.target.value
                                )
                            }
                        >

                            <option value="">
                                Not assigned
                            </option>

                            {staff.map((user) => (
                                <option
                                    key={user.id}
                                    value={user.id}
                                >
                                    {user.name} ({user.role})
                                </option>
                            ))}

                        </select>

                    </div>

                    {/* ACTIONS */}

                    <div className="form-actions">

                        <Link
                            to="/my-tickets"
                            className="secondary-button"
                        >
                            Cancel
                        </Link>

                        <button
                            type="submit"
                            className="primary-button"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : "Save Changes"
                            }
                        </button>

                    </div>

                </form>

                {/* =================================================
                    TICKET HISTORY
                ================================================= */}

                <section className="ticket-history">

                    <div className="ticket-history-header">

                        <div>

                            <h2>
                                Ticket History
                            </h2>

                            <p>
                                Track changes made to this ticket.
                            </p>

                        </div>

                    </div>

                    {history.length === 0 ? (

                        <div className="history-empty">

                            <div className="empty-icon">
                                📋
                            </div>

                            <h3>
                                No history yet
                            </h3>

                            <p>
                                Changes made to this ticket
                                will appear here.
                            </p>

                        </div>

                    ) : (

                        <div className="history-list">

                            {history.map((update) => (

                                <div
                                    className="history-item"
                                    key={update.id}
                                >

                                    <div className="history-item-top">

                                        <strong>

                                            {update.old_status
                                                ? `${update.old_status} → ${update.new_status}`
                                                : update.new_status ||
                                                  "Ticket updated"
                                            }

                                        </strong>

                                        <span>
                                            {formatDate(
                                                update.created_at
                                            )}
                                        </span>

                                    </div>

                                    <p>
                                        {update.comment ||
                                            "Ticket updated."
                                        }
                                    </p>

                                    <small>
                                        Updated by User #
                                        {update.updated_by}
                                    </small>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

            </main>

        </div>
    );
}

export default TicketDetails;
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from "../services/api";


function CreateTicket() {

    const navigate = useNavigate();

    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [category, setCategory] = useState("");
    const [priority, setPriority] = useState("Medium");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");


    async function handleSubmit(event) {

        event.preventDefault();

        setError("");
        setSuccess("");


        const storedUser =
            localStorage.getItem("user");


        if (!storedUser) {

            navigate("/login");

            return;

        }


        let user;

        try {

            user = JSON.parse(storedUser);

        } catch {

            localStorage.removeItem("user");

            navigate("/login");

            return;

        }


        if (
            !title.trim() ||
            !description.trim() ||
            !category
        ) {

            setError(
                "Please fill in all required fields."
            );

            return;

        }


        try {

            setLoading(true);


            const response = await fetch(
                apiUrl("/tickets"),
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        user_id: user.id,

                        title: title.trim(),

                        description: description.trim(),

                        category: category,

                        priority: priority

                    })
                }
            );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Unable to create ticket."
                );

            }


            setSuccess(
                "Ticket created successfully! Redirecting..."
            );


            setTitle("");
            setDescription("");
            setCategory("");
            setPriority("Medium");


            setTimeout(() => {

                navigate("/my-tickets");

            }, 1000);


        } catch (error) {

            console.error(
                "Create ticket error:",
                error
            );


            setError(
                error.message ||
                "Unable to create ticket."
            );

        } finally {

            setLoading(false);

        }

    }


    return (

        <div className="dashboard-page">


            {/* =====================================
                NAVBAR
            ===================================== */}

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

                    <Link
                        to="/create-ticket"
                        className="active-link"
                    >
                        Create Ticket
                    </Link>

                </div>

            </nav>


            {/* =====================================
                MAIN
            ===================================== */}

            <main className="tickets-container">


                {/* HEADER */}

                <div className="tickets-header">

                    <div>

                        <h1>
                            Create Support Ticket
                        </h1>

                        <p>
                            Tell us about the IT problem
                            you're experiencing.
                        </p>

                    </div>


                    <Link
                        to="/my-tickets"
                        className="secondary-button"
                    >
                        ← My Tickets
                    </Link>

                </div>


                {/* =================================
                    FORM
                ================================= */}

                <form
                    className="ticket-form"
                    onSubmit={handleSubmit}
                >


                    {/* ERROR */}

                    {error && (

                        <div className="error-message">
                            {error}
                        </div>

                    )}


                    {/* SUCCESS */}

                    {success && (

                        <div className="form-success">
                            {success}
                        </div>

                    )}


                    {/* TITLE */}

                    <div className="form-group">

                        <label htmlFor="title">
                            Ticket Title
                        </label>

                        <input
                            id="title"
                            type="text"
                            placeholder="Example: Laptop WiFi not working"
                            value={title}
                            onChange={(event) =>
                                setTitle(event.target.value)
                            }
                            required
                        />

                    </div>


                    {/* CATEGORY */}

                    <div className="form-group">

                        <label htmlFor="category">
                            Category
                        </label>

                        <select
                            id="category"
                            value={category}
                            onChange={(event) =>
                                setCategory(event.target.value)
                            }
                            required
                        >

                            <option value="">
                                Select a category
                            </option>

                            <option value="Hardware">
                                Hardware
                            </option>

                            <option value="Software">
                                Software
                            </option>

                            <option value="Network">
                                Network
                            </option>

                            <option value="Account">
                                Account
                            </option>

                            <option value="Security">
                                Security
                            </option>

                            <option value="Other">
                                Other
                            </option>

                        </select>

                    </div>


                    {/* PRIORITY */}

                    <div className="form-group">

                        <label htmlFor="priority">
                            Priority
                        </label>

                        <select
                            id="priority"
                            value={priority}
                            onChange={(event) =>
                                setPriority(event.target.value)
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


                    {/* DESCRIPTION */}

                    <div className="form-group">

                        <label htmlFor="description">
                            Description
                        </label>

                        <textarea
                            id="description"
                            rows="7"
                            placeholder="Describe the problem in detail..."
                            value={description}
                            onChange={(event) =>
                                setDescription(event.target.value)
                            }
                            required
                        />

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
                            disabled={loading}
                        >

                            {loading
                                ? "Creating..."
                                : "Create Ticket"
                            }

                        </button>

                    </div>


                </form>

            </main>

        </div>

    );

}


export default CreateTicket;
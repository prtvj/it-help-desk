import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from "../services/api";


function Dashboard() {

    const navigate = useNavigate();


    const [user, setUser] = useState(null);

    const [stats, setStats] = useState({
        total: 0,
        open: 0,
        in_progress: 0,
        resolved: 0,
        closed: 0
    });

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");


    // =========================================
    // LOAD USER + DASHBOARD
    // =========================================

    useEffect(() => {

        const storedUser =
            localStorage.getItem("user");


        if (!storedUser) {

            navigate("/login");

            return;

        }


        const currentUser =
            JSON.parse(storedUser);


        setUser(currentUser);


        loadDashboard(currentUser.id);

    }, [navigate]);


    // =========================================
    // LOAD DASHBOARD STATISTICS
    // =========================================

    async function loadDashboard(userId) {

        try {

            setLoading(true);

            setError("");


            const response = await fetch(
                apiUrl(`/dashboard/stats?user_id=${userId}`)
            );


            const data =
                await response.json();


            if (!response.ok) {

                throw new Error(
                    data.message ||
                    "Unable to load dashboard"
                );

            }


            setStats(data);


        } catch (error) {

            console.error(
                "Dashboard error:",
                error
            );


            setError(
                error.message ||
                "Unable to load dashboard."
            );


        } finally {

            setLoading(false);

        }

    }


    // =========================================
    // LOGOUT
    // =========================================

    function handleLogout() {

        localStorage.removeItem("user");

        navigate("/login");

    }


    // =========================================
    // LOADING
    // =========================================

    if (loading) {

        return (

            <div className="dashboard-container">

                <div className="loading-card">

                    Loading dashboard...

                </div>

            </div>

        );

    }


    // =========================================
    // PAGE
    // =========================================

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


            {/* =====================================
                MAIN
            ===================================== */}

            <main className="dashboard-container">


                {/* HEADER */}

                <div className="dashboard-header">


                    <div>

                        <h1>

                            IT Help Desk Dashboard

                        </h1>


                        <p>

                            Welcome, {user?.name}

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


                {/* =================================
                    STATISTICS
                ================================= */}

                <div className="stats-grid">


                    <div className="stat-card">

                        <h3>

                            Total Tickets

                        </h3>

                        <p>

                            {stats.total}

                        </p>

                    </div>


                    <div className="stat-card">

                        <h3>

                            Open

                        </h3>

                        <p>

                            {stats.open}

                        </p>

                    </div>


                    <div className="stat-card">

                        <h3>

                            In Progress

                        </h3>

                        <p>

                            {stats.in_progress}

                        </p>

                    </div>


                    <div className="stat-card">

                        <h3>

                            Resolved

                        </h3>

                        <p>

                            {stats.resolved}

                        </p>

                    </div>


                </div>


                {/* =================================
                    QUICK ACTIONS
                ================================= */}

                <div className="quick-actions-section">


                    <h2>

                        Quick Actions

                    </h2>


                    <div className="quick-actions">


                        <Link

                            to="/create-ticket"

                            className="action-card"

                        >

                            <div className="action-icon">

                                🎫

                            </div>


                            <div>

                                <h3>

                                    Create Ticket

                                </h3>


                                <p>

                                    Report a new IT problem

                                </p>

                            </div>

                        </Link>


                        <Link

                            to="/my-tickets"

                            className="action-card"

                        >

                            <div className="action-icon">

                                📋

                            </div>


                            <div>

                                <h3>

                                    My Tickets

                                </h3>


                                <p>

                                    View and manage your tickets

                                </p>

                            </div>

                        </Link>


                    </div>


                </div>


            </main>


        </div>

    );

}


export default Dashboard;
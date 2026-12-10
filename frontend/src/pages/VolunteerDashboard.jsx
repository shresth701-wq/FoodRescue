
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    LayoutDashboard,
    Package,
    Truck,
    MapPin,
    Clock,
    CheckCircle,
    RefreshCw,
    LogOut,
    Leaf,
    ArrowRight,
    ClipboardList,
    AlertCircle,
    Utensils,
} from "lucide-react";
import "./VolunteerDashboard.css";

const API_URL = "http://https://foodrescue-m4jm.onrender.com/api";

const getToken = () => localStorage.getItem("foodrescueToken");

const getHeaders = () => ({
    headers: {
        Authorization: `Bearer ${getToken()}`,
    },
});

const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
    });
};

const statusLabels = {
    assigned: "Assigned",
    collected: "Collected",
    in_transit: "In Transit",
    delivered: "Delivered",
    cancelled: "Cancelled",
};

const nextStatus = {
    assigned: "collected",
    collected: "in_transit",
    in_transit: "delivered",
};

function VolunteerDashboard() {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);
    const [availableDeliveries, setAvailableDeliveries] = useState([]);
    const [myDeliveries, setMyDeliveries] = useState([]);
    const [activeTab, setActiveTab] = useState("overview");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const loadDashboard = useCallback(async () => {
        if (!getToken()) {
            navigate("/login");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const storedUser = JSON.parse(
                localStorage.getItem("foodrescueUser") || "null"
            );

            if (storedUser?.role !== "volunteer") {
                navigate("/login");
                return;
            }

            setUser(storedUser);

            const [availableResult, myResult] = await Promise.allSettled([
                axios.get(`${API_URL}/deliveries/available`, getHeaders()),
                axios.get(`${API_URL}/deliveries/my-deliveries`, getHeaders()),
            ]);

            if (availableResult.status === "fulfilled") {
                setAvailableDeliveries(
                    availableResult.value.data.requests || []
                );
            } else {
                setAvailableDeliveries([]);
                console.error(
                    "Available deliveries error:",
                    availableResult.reason
                );
            }

            if (myResult.status === "fulfilled") {
                setMyDeliveries(myResult.value.data.deliveries || []);
            } else {
                setMyDeliveries([]);
                console.error("My deliveries error:", myResult.reason);
            }

            if (
                availableResult.status === "rejected" &&
                myResult.status === "rejected"
            ) {
                const message =
                    availableResult.reason?.response?.data?.message ||
                    myResult.reason?.response?.data?.message ||
                    "Unable to load deliveries. Please log in again.";

                setError(message);
            }
        } catch (err) {
            console.error("Volunteer dashboard error:", err);
            setError("Unable to load your dashboard.");
        } finally {
            setLoading(false);
        }
    }, [navigate]);

    useEffect(() => {
        loadDashboard();
    }, [loadDashboard]);

    const handleClaim = async (requestId) => {
        try {
            setError("");
            setSuccess("");

            const response = await axios.post(
                `${API_URL}/deliveries/claim`,
                { requestId },
                getHeaders()
            );

            setSuccess(
                response.data.message || "Delivery claimed successfully!"
            );

            setActiveTab("my-deliveries");
            await loadDashboard();
        } catch (err) {
            setError(
                err.response?.data?.message || "Unable to claim this delivery."
            );
        }
    };

    const handleStatusUpdate = async (deliveryId, status) => {
        try {
            setError("");
            setSuccess("");

            const notes = window.prompt(
                "Add an optional delivery note:",
                ""
            );

            if (notes === null) return;

            const response = await axios.put(
                `${API_URL}/deliveries/${deliveryId}/status`,
                { status, notes },
                getHeaders()
            );

            setSuccess(
                response.data.message || "Delivery status updated!"
            );

            await loadDashboard();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                    "Unable to update delivery status."
            );
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("foodrescueToken");
        localStorage.removeItem("foodrescueUser");
        navigate("/login");
    };

    const completedCount = myDeliveries.filter(
        (delivery) => delivery.status === "delivered"
    ).length;

    const activeCount = myDeliveries.filter(
        (delivery) =>
            ["assigned", "collected", "in_transit"].includes(delivery.status)
    ).length;

    const renderAvailableCard = (request) => {
        const food = request.food || {};
        const restaurant = request.restaurant || {};
        const ngo = request.ngo || {};

        return (
            <article className="volunteer-card" key={request._id}>
                <div className="volunteer-card-image">
                    <span className="volunteer-status available">
                        Available
                    </span>
                    <div className="volunteer-food-icon">
                        <Utensils size={42} />
                    </div>
                </div>

                <div className="volunteer-card-content">
                    <span className="volunteer-category">
                        {food.category || "Food Donation"}
                    </span>

                    <h3>{food.title || "Food donation"}</h3>

                    <p className="volunteer-description">
                        {food.description || "Help deliver surplus food."}
                    </p>

                    <div className="volunteer-detail">
                        <Package size={17} />
                        <span>
                            {request.requestedQuantity || 0}{" "}
                            {food.unit || "servings"}
                        </span>
                    </div>

                    <div className="volunteer-detail">
                        <MapPin size={17} />
                        <span>
                            Pickup: {food.pickupAddress || "Not provided"}
                        </span>
                    </div>

                    <div className="volunteer-detail">
                        <MapPin size={17} />
                        <span>
                            NGO: {ngo.name || "NGO"} —{" "}
                            {ngo.address || "Address not provided"}
                        </span>
                    </div>

                    <div className="volunteer-detail">
                        <Utensils size={17} />
                        <span>
                            Restaurant: {restaurant.name || "Restaurant"}
                        </span>
                    </div>

                    <div className="volunteer-detail">
                        <Clock size={17} />
                        <span>Requested: {formatDate(request.createdAt)}</span>
                    </div>

                    <button
                        className="volunteer-primary-button"
                        onClick={() => handleClaim(request._id)}
                    >
                        <Truck size={18} />
                        Claim Delivery
                    </button>
                </div>
            </article>
        );
    };

    const renderMyDeliveryCard = (delivery) => {
        const request = delivery.donationRequest || {};
        const food = request.food || {};
        const next = nextStatus[delivery.status];

        return (
            <article className="volunteer-delivery-card" key={delivery._id}>
                <div className="volunteer-delivery-top">
                    <div>
                        <span className="volunteer-category">
                            MY DELIVERY
                        </span>
                        <h3>{food.title || "Food delivery"}</h3>
                    </div>

                    <span
                        className={`volunteer-status ${delivery.status}`}
                    >
                        {statusLabels[delivery.status] || delivery.status}
                    </span>
                </div>

                <div className="volunteer-delivery-grid">
                    <div>
                        <span className="volunteer-muted-label">
                            Pickup Address
                        </span>
                        <p>
                            <MapPin size={16} />
                            {delivery.pickupAddress || "Not provided"}
                        </p>
                    </div>

                    <div>
                        <span className="volunteer-muted-label">
                            Delivery Address
                        </span>
                        <p>
                            <MapPin size={16} />
                            {delivery.deliveryAddress || "Not provided"}
                        </p>
                    </div>

                    <div>
                        <span className="volunteer-muted-label">
                            Requested Quantity
                        </span>
                        <p>
                            <Package size={16} />
                            {request.requestedQuantity || 0}{" "}
                            {food.unit || "servings"}
                        </p>
                    </div>

                    <div>
                        <span className="volunteer-muted-label">
                            Assigned On
                        </span>
                        <p>
                            <Clock size={16} />
                            {formatDate(delivery.createdAt)}
                        </p>
                    </div>
                </div>

                {delivery.notes && (
                    <p className="volunteer-delivery-notes">
                        Note: {delivery.notes}
                    </p>
                )}

                {next && (
                    <button
                        className="volunteer-primary-button status-button"
                        onClick={() =>
                            handleStatusUpdate(delivery._id, next)
                        }
                    >
                        <CheckCircle size={18} />
                        Mark as {statusLabels[next]}
                        <ArrowRight size={17} />
                    </button>
                )}

                {delivery.status === "delivered" && (
                    <div className="volunteer-completed-message">
                        <CheckCircle size={18} />
                        Successfully delivered on{" "}
                        {formatDate(delivery.deliveredTime)}
                    </div>
                )}
            </article>
        );
    };

    if (loading) {
        return (
            <div className="volunteer-loading">
                <RefreshCw className="volunteer-spin" size={30} />
                <p>Loading Volunteer Dashboard...</p>
            </div>
        );
    }

    return (
        <div className="volunteer-dashboard">
            <aside className="volunteer-sidebar">
                <div className="volunteer-brand">
                    <div className="volunteer-brand-icon">
                        <Leaf size={27} />
                    </div>
                    <span>FoodRescue</span>
                </div>

                <p className="volunteer-menu-label">MENU</p>

                <nav className="volunteer-navigation">
                    <button
                        className={activeTab === "overview" ? "active" : ""}
                        onClick={() => setActiveTab("overview")}
                    >
                        <LayoutDashboard size={20} />
                        Overview
                    </button>

                    <button
                        className={
                            activeTab === "available" ? "active" : ""
                        }
                        onClick={() => setActiveTab("available")}
                    >
                        <Package size={20} />
                        Available Deliveries
                        <span className="volunteer-nav-count">
                            {availableDeliveries.length}
                        </span>
                    </button>

                    <button
                        className={
                            activeTab === "my-deliveries" ? "active" : ""
                        }
                        onClick={() => setActiveTab("my-deliveries")}
                    >
                        <Truck size={20} />
                        My Deliveries
                        <span className="volunteer-nav-count">
                            {myDeliveries.length}
                        </span>
                    </button>
                </nav>

                <div className="volunteer-profile">
                    <div className="volunteer-avatar">
                        {(user?.name || "V").charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <strong>{user?.name || "Volunteer"}</strong>
                        <span>Volunteer Account</span>
                    </div>
                </div>

                <button
                    className="volunteer-logout"
                    onClick={handleLogout}
                >
                    <LogOut size={19} />
                    Logout
                </button>
            </aside>

            <main className="volunteer-main">
                <header className="volunteer-header">
                    <div>
                        <span>VOLUNTEER PORTAL</span>
                        <h1>
                            {activeTab === "overview"
                                ? "Dashboard"
                                : activeTab === "available"
                                  ? "Available Deliveries"
                                  : "My Deliveries"}
                        </h1>
                    </div>

                    <button
                        className="volunteer-refresh"
                        onClick={loadDashboard}
                    >
                        <RefreshCw size={18} />
                        Refresh
                    </button>
                </header>

                <section className="volunteer-welcome">
                    <div>
                        <span>WELCOME TO FOODRESCUE</span>
                        <h2>Hello, {user?.name || "Volunteer"}! 👋</h2>
                        <p>
                            Deliver surplus food and help bring meals to
                            communities that need them.
                        </p>
                    </div>

                    <div className="volunteer-welcome-icon">
                        <Truck size={48} />
                    </div>
                </section>

                {error && (
                    <div className="volunteer-alert error">
                        <AlertCircle size={19} />
                        {error}
                    </div>
                )}

                {success && (
                    <div className="volunteer-alert success">
                        <CheckCircle size={19} />
                        {success}
                    </div>
                )}

                <section className="volunteer-stats">
                    <div className="volunteer-stat-card">
                        <div className="stat-icon green">
                            <Package size={25} />
                        </div>
                        <div>
                            <span>Available Deliveries</span>
                            <strong>{availableDeliveries.length}</strong>
                        </div>
                    </div>

                    <div className="volunteer-stat-card">
                        <div className="stat-icon orange">
                            <Truck size={25} />
                        </div>
                        <div>
                            <span>Active Deliveries</span>
                            <strong>{activeCount}</strong>
                        </div>
                    </div>

                    <div className="volunteer-stat-card">
                        <div className="stat-icon blue">
                            <CheckCircle size={25} />
                        </div>
                        <div>
                            <span>Completed Deliveries</span>
                            <strong>{completedCount}</strong>
                        </div>
                    </div>
                </section>

                {activeTab === "overview" && (
                    <>
                        <section className="volunteer-section-heading">
                            <div>
                                <h2>Available delivery assignments</h2>
                                <p>
                                    Claim an accepted donation and deliver it
                                    to the NGO.
                                </p>
                            </div>

                            <button
                                className="volunteer-text-button"
                                onClick={() => setActiveTab("available")}
                            >
                                View all <ArrowRight size={17} />
                            </button>
                        </section>

                        {availableDeliveries.length > 0 ? (
                            <div className="volunteer-card-grid">
                                {availableDeliveries
                                    .slice(0, 3)
                                    .map(renderAvailableCard)}
                            </div>
                        ) : (
                            <div className="volunteer-empty">
                                <Package size={42} />
                                <h3>No available deliveries</h3>
                                <p>
                                    Accepted donation requests will appear
                                    here when they are ready for pickup.
                                </p>
                            </div>
                        )}

                        <section className="volunteer-section-heading">
                            <div>
                                <h2>My recent deliveries</h2>
                                <p>Track the deliveries assigned to you.</p>
                            </div>

                            <button
                                className="volunteer-text-button"
                                onClick={() =>
                                    setActiveTab("my-deliveries")
                                }
                            >
                                View all <ArrowRight size={17} />
                            </button>
                        </section>

                        {myDeliveries.length > 0 ? (
                            <div className="volunteer-my-list">
                                {myDeliveries
                                    .slice(0, 3)
                                    .map(renderMyDeliveryCard)}
                            </div>
                        ) : (
                            <div className="volunteer-empty compact">
                                <Truck size={38} />
                                <h3>You have no assigned deliveries yet</h3>
                                <p>
                                    Claim an available delivery to get started.
                                </p>
                            </div>
                        )}
                    </>
                )}

                {activeTab === "available" && (
                    <section className="volunteer-page-section">
                        <div className="volunteer-section-heading">
                            <div>
                                <h2>Available deliveries</h2>
                                <p>
                                    These requests have been accepted by
                                    restaurants and are waiting for a
                                    volunteer.
                                </p>
                            </div>
                        </div>

                        {availableDeliveries.length > 0 ? (
                            <div className="volunteer-card-grid">
                                {availableDeliveries.map(renderAvailableCard)}
                            </div>
                        ) : (
                            <div className="volunteer-empty">
                                <Package size={42} />
                                <h3>No available deliveries</h3>
                                <p>
                                    Check again later for new assignments.
                                </p>
                            </div>
                        )}
                    </section>
                )}

                {activeTab === "my-deliveries" && (
                    <section className="volunteer-page-section">
                        <div className="volunteer-section-heading">
                            <div>
                                <h2>My deliveries</h2>
                                <p>
                                    Update each delivery as you complete its
                                    stages.
                                </p>
                            </div>
                        </div>

                        {myDeliveries.length > 0 ? (
                            <div className="volunteer-my-list">
                                {myDeliveries.map(renderMyDeliveryCard)}
                            </div>
                        ) : (
                            <div className="volunteer-empty">
                                <ClipboardList size={42} />
                                <h3>No deliveries assigned yet</h3>
                                <p>
                                    Visit Available Deliveries to claim an
                                    assignment.
                                </p>
                                <button
                                    className="volunteer-primary-button empty-action"
                                    onClick={() => setActiveTab("available")}
                                >
                                    Find Deliveries
                                </button>
                            </div>
                        )}
                    </section>
                )}

                <footer className="volunteer-footer">
                    FoodRescue © 2026 · Rescue food. Restore hope.
                </footer>
            </main>
        </div>
    );
}

export default VolunteerDashboard;

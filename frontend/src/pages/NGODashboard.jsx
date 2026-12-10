
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
    Leaf,
    LayoutDashboard,
    Utensils,
    ClipboardList,
    LogOut,
    Search,
    MapPin,
    Clock,
    Package,
    RefreshCw,
    X,
    CheckCircle,
    AlertCircle
} from "lucide-react";
import "./NGODashboard.css";

const API = "http://https://foodrescue-m4jm.onrender.com/api";

function NGODashboard() {
    const navigate = useNavigate();

    const token = localStorage.getItem("foodrescueToken");
    const user = JSON.parse(localStorage.getItem("foodrescueUser") || "{}");

    const [foods, setFoods] = useState([]);
    const [requests, setRequests] = useState([]);
    const [activeTab, setActiveTab] = useState("available");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [submittingId, setSubmittingId] = useState("");
    const [notice, setNotice] = useState({ type: "", message: "" });
    const [quantities, setQuantities] = useState({});
    const [messages, setMessages] = useState({});

    const headers = {
        Authorization: `Bearer ${token}`
    };

    const loadDashboard = async () => {
        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setLoading(true);
            setNotice({ type: "", message: "" });

            const [foodResponse, requestResponse] = await Promise.all([
                axios.get(`${API}/food`, { headers }),
                axios.get(`${API}/donation-requests/my-requests`, { headers })
            ]);

            setFoods(foodResponse.data.foods || []);
            setRequests(requestResponse.data.requests || []);
        } catch (error) {
            console.error("NGO dashboard error:", error);

            setNotice({
                type: "error",
                message:
                    error.response?.data?.message ||
                    "Unable to load dashboard. Please check your backend connection."
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token) {
            navigate("/login");
            return;
        }

        loadDashboard();
    }, []);

    const handleRequest = async (food) => {
        const quantity = Number(quantities[food._id] || 1);
        const message = messages[food._id] || "";

        if (!Number.isInteger(quantity) || quantity <= 0) {
            setNotice({
                type: "error",
                message: "Please enter a valid quantity."
            });
            return;
        }

        if (quantity > food.quantity) {
            setNotice({
                type: "error",
                message: `Only ${food.quantity} ${food.unit || "units"} are available.`
            });
            return;
        }

        try {
            setSubmittingId(food._id);
            setNotice({ type: "", message: "" });

            const response = await axios.post(
                `${API}/donation-requests`,
                {
                    foodId: food._id,
                    requestedQuantity: quantity,
                    message
                },
                { headers }
            );

            setNotice({
                type: "success",
                message: response.data.message || "Donation request submitted successfully."
            });

            setQuantities((previous) => ({
                ...previous,
                [food._id]: ""
            }));

            setMessages((previous) => ({
                ...previous,
                [food._id]: ""
            }));

            await loadDashboard();
            setActiveTab("requests");
        } catch (error) {
            setNotice({
                type: "error",
                message:
                    error.response?.data?.message ||
                    "Could not submit your request. Please try again."
            });
        } finally {
            setSubmittingId("");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("foodrescueToken");
        localStorage.removeItem("foodrescueUser");
        navigate("/login");
    };

    const filteredFoods = foods.filter((food) => {
        const searchText = search.toLowerCase();

        return (
            food.status === "available" &&
            new Date(food.expiryDate) > new Date() &&
            (
                food.title?.toLowerCase().includes(searchText) ||
                food.category?.toLowerCase().includes(searchText) ||
                food.pickupAddress?.toLowerCase().includes(searchText)
            )
        );
    });

    const pendingCount = requests.filter(
        (request) => request.status === "pending"
    ).length;

    const acceptedCount = requests.filter(
        (request) => request.status === "accepted"
    ).length;

    const rejectedCount = requests.filter(
        (request) => request.status === "rejected"
    ).length;

    const formatDate = (date) => {
        if (!date) return "Not scheduled";

        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    if (loading) {
        return (
            <div className="ngo-loading">
                <div className="ngo-spinner"></div>
                <p>Loading your FoodRescue dashboard...</p>
            </div>
        );
    }

    return (
        <div className="ngo-layout">
            <aside className="ngo-sidebar">
                <div className="ngo-brand">
                    <span><Leaf /></span>
                    <strong>FoodRescue</strong>
                </div>

                <div className="ngo-sidebar-label">MENU</div>

                <button
                    className={`ngo-nav-item ${activeTab === "available" ? "active" : ""}`}
                    onClick={() => setActiveTab("available")}
                >
                    <LayoutDashboard size={19} />
                    Available Food
                </button>

                <button
                    className={`ngo-nav-item ${activeTab === "requests" ? "active" : ""}`}
                    onClick={() => setActiveTab("requests")}
                >
                    <ClipboardList size={19} />
                    My Requests
                    {pendingCount > 0 && (
                        <span className="ngo-nav-count">{pendingCount}</span>
                    )}
                </button>

                <div className="ngo-sidebar-bottom">
                    <div className="ngo-profile">
                        <div className="ngo-avatar">
                            {(user.name || "N").charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <strong>{user.name || "NGO User"}</strong>
                            <small>NGO Account</small>
                        </div>
                    </div>

                    <button className="ngo-logout" onClick={handleLogout}>
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            <main className="ngo-main">
                <header className="ngo-topbar">
                    <div>
                        <span className="ngo-eyebrow">NGO PORTAL</span>
                        <h1>
                            {activeTab === "available"
                                ? "Available Food"
                                : "My Donation Requests"}
                        </h1>
                    </div>

                    <button
                        className="ngo-refresh"
                        onClick={loadDashboard}
                        title="Refresh dashboard"
                    >
                        <RefreshCw size={17} />
                        Refresh
                    </button>
                </header>

                <section className="ngo-welcome">
                    <div>
                        <span>WELCOME TO FOODRESCUE</span>
                        <h2>Hello, {user.name || "there"}! 👋</h2>
                        <p>
                            Discover surplus food and help bring meals to
                            communities that need them.
                        </p>
                    </div>
                    <div className="ngo-welcome-icon">💚</div>
                </section>

                {notice.message && (
                    <div className={`ngo-notice ${notice.type}`}>
                        {notice.type === "success" ? (
                            <CheckCircle size={19} />
                        ) : (
                            <AlertCircle size={19} />
                        )}
                        <span>{notice.message}</span>
                        <button
                            onClick={() => setNotice({ type: "", message: "" })}
                            aria-label="Dismiss message"
                        >
                            <X size={17} />
                        </button>
                    </div>
                )}

                <section className="ngo-stats">
                    <div className="ngo-stat-card">
                        <div className="ngo-stat-icon green">
                            <Utensils />
                        </div>
                        <div>
                            <span>Available Food</span>
                            <strong>{filteredFoods.length}</strong>
                        </div>
                    </div>

                    <div className="ngo-stat-card">
                        <div className="ngo-stat-icon orange">
                            <Clock />
                        </div>
                        <div>
                            <span>Pending Requests</span>
                            <strong>{pendingCount}</strong>
                        </div>
                    </div>

                    <div className="ngo-stat-card">
                        <div className="ngo-stat-icon blue">
                            <CheckCircle />
                        </div>
                        <div>
                            <span>Accepted Requests</span>
                            <strong>{acceptedCount}</strong>
                        </div>
                    </div>

                    <div className="ngo-stat-card">
                        <div className="ngo-stat-icon purple">
                            <Package />
                        </div>
                        <div>
                            <span>Rejected Requests</span>
                            <strong>{rejectedCount}</strong>
                        </div>
                    </div>
                </section>

                {activeTab === "available" && (
                    <section className="ngo-content-section">
                        <div className="ngo-section-heading">
                            <div>
                                <h2>Discover food donations</h2>
                                <p>Find available food shared by restaurants.</p>
                            </div>

                            <div className="ngo-search">
                                <Search size={18} />
                                <input
                                    type="text"
                                    placeholder="Search food, category or location..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>

                        {filteredFoods.length === 0 ? (
                            <div className="ngo-empty">
                                <div>🍲</div>
                                <h3>No food donations found</h3>
                                <p>
                                    Try another search or check again later
                                    for new donations.
                                </p>
                            </div>
                        ) : (
                            <div className="ngo-food-grid">
                                {filteredFoods.map((food) => (
                                    <article className="ngo-food-card" key={food._id}>
                                        <div className="ngo-food-image">
                                            {food.image ? (
                                                <img
                                                    src={food.image}
                                                    alt={food.title}
                                                />
                                            ) : (
                                                <span>🍱</span>
                                            )}
                                            <span className="ngo-available-badge">
                                                Available
                                            </span>
                                        </div>

                                        <div className="ngo-food-body">
                                            <span className="ngo-food-category">
                                                {food.category || "Food Donation"}
                                            </span>

                                            <h3>{food.title}</h3>

                                            <p className="ngo-food-description">
                                                {food.description ||
                                                    "Fresh surplus food available for redistribution."}
                                            </p>

                                            <div className="ngo-food-details">
                                                <span>
                                                    <Package size={16} />
                                                    {food.quantity} {food.unit || "units"}
                                                </span>
                                                <span>
                                                    <MapPin size={16} />
                                                    {food.pickupAddress || "Address not provided"}
                                                </span>
                                                <span>
                                                    <Clock size={16} />
                                                    Expires: {formatDate(food.expiryDate)}
                                                </span>
                                            </div>

                                            <div className="ngo-request-form">
                                                <label>Requested quantity</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    max={food.quantity}
                                                    value={quantities[food._id] ?? ""}
                                                    placeholder="Enter quantity"
                                                    onChange={(e) =>
                                                        setQuantities((previous) => ({
                                                            ...previous,
                                                            [food._id]: e.target.value
                                                        }))
                                                    }
                                                />

                                                <label>Message to restaurant</label>
                                                <textarea
                                                    rows="2"
                                                    placeholder="Tell the restaurant why you need this food..."
                                                    value={messages[food._id] || ""}
                                                    onChange={(e) =>
                                                        setMessages((previous) => ({
                                                            ...previous,
                                                            [food._id]: e.target.value
                                                        }))
                                                    }
                                                />

                                                <button
                                                    className="ngo-request-btn"
                                                    onClick={() => handleRequest(food)}
                                                    disabled={submittingId === food._id}
                                                >
                                                    {submittingId === food._id
                                                        ? "Sending request..."
                                                        : "Request Food"}
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {activeTab === "requests" && (
                    <section className="ngo-content-section">
                        <div className="ngo-section-heading">
                            <div>
                                <h2>Your donation requests</h2>
                                <p>Monitor the status of your food requests.</p>
                            </div>
                        </div>

                        {requests.length === 0 ? (
                            <div className="ngo-empty">
                                <div>📋</div>
                                <h3>No requests yet</h3>
                                <p>
                                    Browse available food and submit your
                                    first donation request.
                                </p>
                                <button
                                    className="ngo-request-btn"
                                    onClick={() => setActiveTab("available")}
                                >
                                    Browse Available Food
                                </button>
                            </div>
                        ) : (
                            <div className="ngo-requests-list">
                                {requests.map((request) => (
                                    <article
                                        className="ngo-request-card"
                                        key={request._id}
                                    >
                                        <div className="ngo-request-info">
                                            <div className="ngo-request-food-icon">
                                                🍱
                                            </div>

                                            <div>
                                                <h3>
                                                    {request.food?.title ||
                                                        "Food donation"}
                                                </h3>
                                                <p>
                                                    Restaurant:{" "}
                                                    {request.restaurant?.organizationName ||
                                                        request.restaurant?.name ||
                                                        "Restaurant"}
                                                </p>
                                                <small>
                                                    Requested on:{" "}
                                                    {formatDate(request.createdAt)}
                                                </small>
                                            </div>
                                        </div>

                                        <div className="ngo-request-meta">
                                            <span>Requested quantity</span>
                                            <strong>
                                                {request.requestedQuantity}{" "}
                                                {request.food?.unit || "units"}
                                            </strong>
                                        </div>

                                        <div className="ngo-request-meta">
                                            <span>Request status</span>
                                            <strong
                                                className={`ngo-status ${request.status}`}
                                            >
                                                {request.status}
                                            </strong>
                                        </div>

                                        {request.message && (
                                            <p className="ngo-request-message">
                                                "{request.message}"
                                            </p>
                                        )}

                                        {request.rejectionReason && (
                                            <p className="ngo-rejection-reason">
                                                Reason: {request.rejectionReason}
                                            </p>
                                        )}

                                        {request.volunteer && (
                                            <div className="ngo-volunteer-info">
                                                <strong>Assigned volunteer:</strong>{" "}
                                                {request.volunteer.name}
                                                {request.volunteer.phone
                                                    ? ` • ${request.volunteer.phone}`
                                                    : ""}
                                            </div>
                                        )}

                                        {request.pickupDate && (
                                            <p className="ngo-date-info">
                                                Pickup: {formatDate(request.pickupDate)}
                                            </p>
                                        )}

                                        {request.deliveryDate && (
                                            <p className="ngo-date-info">
                                                Delivery: {formatDate(request.deliveryDate)}
                                            </p>
                                        )}
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                <footer className="ngo-footer">
                    FoodRescue © 2026 · Rescue food. Restore hope.
                </footer>
            </main>
        </div>
    );
}

export default NGODashboard;

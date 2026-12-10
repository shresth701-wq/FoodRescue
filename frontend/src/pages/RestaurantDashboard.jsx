
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
    Leaf, LayoutDashboard, Utensils, ClipboardList, LogOut,
    RefreshCw, Plus, Edit, Trash2, CheckCircle, XCircle,
    Clock, Package, MapPin, X, AlertCircle
} from "lucide-react";
import "./RestaurantDashboard.css";

const API = "http://https://foodrescue-m4jm.onrender.com/api";

const emptyForm = {
    title: "",
    description: "",
    category: "Cooked Food",
    quantity: "",
    unit: "servings",
    expiryDate: "",
    pickupAddress: "",
    image: ""
};

function RestaurantDashboard() {
    const navigate = useNavigate();
    const token = localStorage.getItem("foodrescueToken");
    const user = JSON.parse(localStorage.getItem("foodrescueUser") || "{}");

    const headers = { Authorization: `Bearer ${token}` };

    const [activeTab, setActiveTab] = useState("overview");
    const [foods, setFoods] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [notice, setNotice] = useState({ type: "", message: "" });
    const [processingId, setProcessingId] = useState("");

    const loadDashboard = async () => {
        if (!token) {
            navigate("/login");
            return;
        }

        try {
            setLoading(true);

            const [foodRes, requestRes] = await Promise.all([
                axios.get(`${API}/food/my-listings`, { headers }),
                axios.get(`${API}/donation-requests/restaurant-requests`, { headers })
            ]);

            setFoods(foodRes.data.foods || []);
            setRequests(requestRes.data.requests || []);
        } catch (error) {
            setNotice({
                type: "error",
                message: error.response?.data?.message || "Unable to load restaurant dashboard."
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!token || user.role !== "restaurant") {
            navigate("/login");
            return;
        }
        loadDashboard();
    }, []);

    const notify = (type, message) => setNotice({ type, message });

    const handleFormChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const openAddForm = () => {
        setEditingId(null);
        setForm(emptyForm);
        setShowForm(true);
    };

    const openEditForm = (food) => {
        setEditingId(food._id);
        setForm({
            title: food.title || "",
            description: food.description || "",
            category: food.category || "Cooked Food",
            quantity: food.quantity || "",
            unit: food.unit || "servings",
            expiryDate: food.expiryDate
                ? new Date(food.expiryDate).toISOString().slice(0, 16)
                : "",
            pickupAddress: food.pickupAddress || "",
            image: food.image || ""
        });
        setShowForm(true);
    };

    const handleSaveFood = async (e) => {
        e.preventDefault();
        setSaving(true);
        setNotice({ type: "", message: "" });

        try {
            if (editingId) {
                await axios.put(`${API}/food/${editingId}`, form, { headers });
                notify("success", "Food listing updated successfully.");
            } else {
                await axios.post(`${API}/food`, form, { headers });
                notify("success", "Food donation added successfully.");
            }

            setShowForm(false);
            setForm(emptyForm);
            setEditingId(null);
            await loadDashboard();
        } catch (error) {
            notify("error", error.response?.data?.message || "Could not save food listing.");
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteFood = async (id) => {
        if (!window.confirm("Are you sure you want to delete this food listing?")) return;

        try {
            await axios.delete(`${API}/food/${id}`, { headers });
            notify("success", "Food listing deleted successfully.");
            await loadDashboard();
        } catch (error) {
            notify("error", error.response?.data?.message || "Could not delete listing.");
        }
    };

    const handleRequestStatus = async (id, status) => {
        const reason = status === "rejected"
            ? window.prompt("Enter a reason for rejection (optional):") || ""
            : "";

        try {
            setProcessingId(id);

            await axios.put(
                `${API}/donation-requests/${id}/status`,
                { status, rejectionReason: reason },
                { headers }
            );

            notify("success", `Request ${status} successfully.`);
            await loadDashboard();
        } catch (error) {
            notify("error", error.response?.data?.message || "Could not update request.");
        } finally {
            setProcessingId("");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("foodrescueToken");
        localStorage.removeItem("foodrescueUser");
        navigate("/login");
    };

    const formatDate = (date) => date
        ? new Date(date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
        : "Not available";

    const availableCount = foods.filter(f => f.status === "available").length;
    const pendingCount = requests.filter(r => r.status === "pending").length;
    const acceptedCount = requests.filter(r => r.status === "accepted").length;
    const rejectedCount = requests.filter(r => r.status === "rejected").length;

    if (loading) {
        return <div className="restaurant-loading">Loading your FoodRescue dashboard...</div>;
    }

    return (
        <div className="restaurant-layout">
            <aside className="restaurant-sidebar">
                <div className="restaurant-brand">
                    <span><Leaf /></span>
                    <strong>FoodRescue</strong>
                </div>

                <p className="restaurant-menu-label">MENU</p>

                {[
                    ["overview", "Overview", LayoutDashboard],
                    ["foods", "My Food Listings", Utensils],
                    ["requests", "Incoming Requests", ClipboardList]
                ].map(([tab, label, Icon]) => (
                    <button
                        key={tab}
                        className={`restaurant-nav ${activeTab === tab ? "active" : ""}`}
                        onClick={() => setActiveTab(tab)}
                    >
                        <Icon size={19} />
                        {label}
                        {tab === "requests" && pendingCount > 0 && (
                            <span className="restaurant-count">{pendingCount}</span>
                        )}
                    </button>
                ))}

                <div className="restaurant-sidebar-bottom">
                    <div className="restaurant-profile">
                        <div className="restaurant-avatar">
                            {(user.name || "R").charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <strong>{user.name || "Restaurant User"}</strong>
                            <small>Restaurant Account</small>
                        </div>
                    </div>

                    <button className="restaurant-logout" onClick={handleLogout}>
                        <LogOut size={18} /> Logout
                    </button>
                </div>
            </aside>

            <main className="restaurant-main">
                <header className="restaurant-topbar">
                    <div>
                        <span>RESTAURANT PORTAL</span>
                        <h1>
                            {activeTab === "overview" ? "Dashboard" :
                                activeTab === "foods" ? "My Food Listings" : "Incoming Requests"}
                        </h1>
                    </div>
                    <button className="restaurant-refresh" onClick={loadDashboard}>
                        <RefreshCw size={17} /> Refresh
                    </button>
                </header>

                {notice.message && (
                    <div className={`restaurant-notice ${notice.type}`}>
                        {notice.type === "success" ? <CheckCircle /> : <AlertCircle />}
                        {notice.message}
                        <button onClick={() => setNotice({ type: "", message: "" })}>
                            <X size={17} />
                        </button>
                    </div>
                )}

                <section className="restaurant-welcome">
                    <div>
                        <span>WELCOME TO FOODRESCUE</span>
                        <h2>Hello, {user.name || "there"}! 👋</h2>
                        <p>Manage surplus food donations and help connect meals with communities.</p>
                    </div>
                    <div className="restaurant-welcome-icon">🍱</div>
                </section>

                <section className="restaurant-stats">
                    <div className="restaurant-stat">
                        <Utensils />
                        <div><span>Available Listings</span><strong>{availableCount}</strong></div>
                    </div>
                    <div className="restaurant-stat">
                        <Clock />
                        <div><span>Pending Requests</span><strong>{pendingCount}</strong></div>
                    </div>
                    <div className="restaurant-stat">
                        <CheckCircle />
                        <div><span>Accepted Requests</span><strong>{acceptedCount}</strong></div>
                    </div>
                    <div className="restaurant-stat">
                        <Package />
                        <div><span>Rejected Requests</span><strong>{rejectedCount}</strong></div>
                    </div>
                </section>

                {activeTab === "overview" && (
                    <section className="restaurant-section">
                        <div className="restaurant-section-heading">
                            <div>
                                <h2>Recent food listings</h2>
                                <p>Manage the food you have shared with the community.</p>
                            </div>
                            <button className="restaurant-primary-btn" onClick={openAddForm}>
                                <Plus size={18} /> Add Food
                            </button>
                        </div>

                        {foods.length === 0 ? (
                            <div className="restaurant-empty">
                                <div>🍲</div>
                                <h3>No food listings yet</h3>
                                <p>Add your first surplus food donation.</p>
                            </div>
                        ) : (
                            <div className="restaurant-food-grid">
                                {foods.slice(0, 4).map(food => (
                                    <FoodCard
                                        key={food._id}
                                        food={food}
                                        onEdit={openEditForm}
                                        onDelete={handleDeleteFood}
                                        formatDate={formatDate}
                                    />
                                ))}
                            </div>
                        )}

                        <div className="restaurant-section-heading request-heading">
                            <div>
                                <h2>Recent NGO requests</h2>
                                <p>Respond to organizations requesting your food.</p>
                            </div>
                            <button className="restaurant-secondary-btn" onClick={() => setActiveTab("requests")}>
                                View All
                            </button>
                        </div>

                        <RequestList
                            requests={requests.slice(0, 3)}
                            formatDate={formatDate}
                            processingId={processingId}
                            onStatus={handleRequestStatus}
                        />
                    </section>
                )}

                {activeTab === "foods" && (
                    <section className="restaurant-section">
                        <div className="restaurant-section-heading">
                            <div>
                                <h2>Manage your donations</h2>
                                <p>Add, update or remove your surplus food listings.</p>
                            </div>
                            <button className="restaurant-primary-btn" onClick={openAddForm}>
                                <Plus size={18} /> Add Food
                            </button>
                        </div>

                        {foods.length === 0 ? (
                            <div className="restaurant-empty">
                                <div>🍲</div>
                                <h3>No food listings found</h3>
                                <p>Click Add Food to publish your first donation.</p>
                            </div>
                        ) : (
                            <div className="restaurant-food-grid">
                                {foods.map(food => (
                                    <FoodCard
                                        key={food._id}
                                        food={food}
                                        onEdit={openEditForm}
                                        onDelete={handleDeleteFood}
                                        formatDate={formatDate}
                                    />
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {activeTab === "requests" && (
                    <section className="restaurant-section">
                        <div className="restaurant-section-heading">
                            <div>
                                <h2>NGO donation requests</h2>
                                <p>Review requests and decide whether to accept or reject them.</p>
                            </div>
                        </div>
                        <RequestList
                            requests={requests}
                            formatDate={formatDate}
                            processingId={processingId}
                            onStatus={handleRequestStatus}
                        />
                    </section>
                )}

                <footer className="restaurant-footer">
                    FoodRescue © 2026 · Rescue food. Restore hope.
                </footer>
            </main>

            {showForm && (
                <div className="restaurant-modal-backdrop">
                    <div className="restaurant-modal">
                        <div className="restaurant-modal-heading">
                            <div>
                                <span>FOOD DONATION</span>
                                <h2>{editingId ? "Edit Food Listing" : "Add Food Donation"}</h2>
                            </div>
                            <button onClick={() => setShowForm(false)}><X /></button>
                        </div>

                        <form onSubmit={handleSaveFood}>
                            <label>Food Title *</label>
                            <input name="title" value={form.title} onChange={handleFormChange} placeholder="e.g. Fresh Vegetable Rice" required />

                            <label>Description *</label>
                            <textarea name="description" value={form.description} onChange={handleFormChange} placeholder="Describe the food..." required />

                            <div className="restaurant-form-row">
                                <div>
                                    <label>Category *</label>
                                    <select name="category" value={form.category} onChange={handleFormChange}>
                                        <option>Cooked Food</option>
                                        <option>Vegetables</option>
                                        <option>Fruits</option>
                                        <option>Bakery</option>
                                        <option>Packaged Food</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label>Quantity *</label>
                                    <input type="number" min="1" name="quantity" value={form.quantity} onChange={handleFormChange} required />
                                </div>
                            </div>

                            <label>Unit</label>
                            <select name="unit" value={form.unit} onChange={handleFormChange}>
                                <option value="servings">Servings</option>
                                <option value="kg">Kilograms</option>
                                <option value="packets">Packets</option>
                                <option value="boxes">Boxes</option>
                                <option value="pieces">Pieces</option>
                            </select>

                            <label>Expiry Date and Time *</label>
                            <input type="datetime-local" name="expiryDate" value={form.expiryDate} onChange={handleFormChange} min={new Date().toISOString().slice(0, 16)} required />

                            <label>Pickup Address *</label>
                            <input name="pickupAddress" value={form.pickupAddress} onChange={handleFormChange} placeholder="Enter pickup address" required />

                            <label>Image URL (optional)</label>
                            <input name="image" value={form.image} onChange={handleFormChange} placeholder="https://example.com/food.jpg" />

                            <button className="restaurant-primary-btn restaurant-save-btn" disabled={saving}>
                                {saving ? "Saving..." : editingId ? "Update Listing" : "Publish Donation"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function FoodCard({ food, onEdit, onDelete, formatDate }) {
    return (
        <article className="restaurant-food-card">
            <div className="restaurant-food-image">
                {food.image ? <img src={food.image} alt={food.title} /> : <span>🍱</span>}
                <span className={`restaurant-food-status ${food.status}`}>{food.status}</span>
            </div>
            <div className="restaurant-food-body">
                <span className="restaurant-category">{food.category}</span>
                <h3>{food.title}</h3>
                <p>{food.description}</p>
                <div className="restaurant-food-detail">
                    <span><Package size={15} /> {food.quantity} {food.unit}</span>
                    <span><MapPin size={15} /> {food.pickupAddress}</span>
                    <span><Clock size={15} /> Expires: {formatDate(food.expiryDate)}</span>
                </div>
                <div className="restaurant-card-actions">
                    <button onClick={() => onEdit(food)}><Edit size={15} /> Edit</button>
                    <button className="delete" onClick={() => onDelete(food._id)}><Trash2 size={15} /> Delete</button>
                </div>
            </div>
        </article>
    );
}

function RequestList({ requests, formatDate, processingId, onStatus }) {
    if (!requests.length) {
        return (
            <div className="restaurant-empty">
                <div>📋</div>
                <h3>No donation requests yet</h3>
                <p>NGO requests will appear here when they request your food.</p>
            </div>
        );
    }

    return (
        <div className="restaurant-requests-list">
            {requests.map(request => (
                <article className="restaurant-request-card" key={request._id}>
                    <div className="restaurant-request-info">
                        <div className="restaurant-request-icon">🤝</div>
                        <div>
                            <h3>{request.food?.title || "Food donation"}</h3>
                            <p>NGO: {request.ngo?.organizationName || request.ngo?.name || "NGO"}</p>
                            <small>Requested: {formatDate(request.createdAt)}</small>
                            {request.message && <p className="restaurant-message">"{request.message}"</p>}
                        </div>
                    </div>

                    <div className="restaurant-request-quantity">
                        <span>Requested quantity</span>
                        <strong>{request.requestedQuantity} {request.food?.unit || "units"}</strong>
                    </div>

                    <div className="restaurant-request-status">
                        <span>Status</span>
                        <strong className={`restaurant-status ${request.status}`}>{request.status}</strong>
                    </div>

                    {request.status === "pending" ? (
                        <div className="restaurant-request-actions">
                            <button
                                className="accept"
                                disabled={processingId === request._id}
                                onClick={() => onStatus(request._id, "accepted")}
                            >
                                <CheckCircle size={16} /> Accept
                            </button>
                            <button
                                className="reject"
                                disabled={processingId === request._id}
                                onClick={() => onStatus(request._id, "rejected")}
                            >
                                <XCircle size={16} /> Reject
                            </button>
                        </div>
                    ) : request.rejectionReason ? (
                        <p className="restaurant-message">Reason: {request.rejectionReason}</p>
                    ) : null}
                </article>
            ))}
        </div>
    );
}

export default RestaurantDashboard;

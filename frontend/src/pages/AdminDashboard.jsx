
import { useEffect, useState } from "react";
import axios from "axios";
import "./AdminDashboard.css";

const API = "http://https://foodrescue-m4jm.onrender.com/api";

function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [food, setFood] = useState([]);
    const [requests, setRequests] = useState([]);
    const [deliveries, setDeliveries] = useState([]);

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);
    const [userLoading, setUserLoading] = useState(false);
    const [dataLoading, setDataLoading] = useState(false);
    const [updatingUser, setUpdatingUser] = useState("");

    const token = localStorage.getItem("foodrescueToken");

    const authConfig = {
        headers: {
            Authorization: `Bearer ${token}`
        }
    };

    // FETCH USERS
    const fetchUsers = async () => {
        try {
            setUserLoading(true);

            const response = await axios.get(
                `${API}/admin/users`,
                authConfig
            );

            setUsers(response.data.users || []);
        } catch (err) {
            console.error("Users fetch error:", err);
        } finally {
            setUserLoading(false);
        }
    };

    // FETCH FOOD, REQUESTS AND DELIVERIES
    const fetchManagementData = async () => {
        try {
            setDataLoading(true);

            const [foodResponse, requestResponse, deliveryResponse] =
                await Promise.all([
                    axios.get(`${API}/admin/food`, authConfig),
                    axios.get(`${API}/admin/requests`, authConfig),
                    axios.get(`${API}/admin/deliveries`, authConfig)
                ]);

            setFood(foodResponse.data.food || []);
            setRequests(requestResponse.data.requests || []);
            setDeliveries(deliveryResponse.data.deliveries || []);

        } catch (err) {
            console.error("Management data error:", err);
        } finally {
            setDataLoading(false);
        }
    };

    // FETCH DASHBOARD STATISTICS
    useEffect(() => {
        const fetchStats = async () => {
            try {
                if (!token) {
                    setError("Please log in as Admin.");
                    return;
                }

                const response = await axios.get(
                    `${API}/admin/dashboard`,
                    authConfig
                );

                setStats(response.data.stats || response.data);

            } catch (err) {
                console.error("Dashboard Error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard statistics."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
        fetchUsers();
        fetchManagementData();
    }, []);

    // ACTIVATE / DEACTIVATE USER
    const updateUserStatus = async (user) => {
        try {
            setUpdatingUser(user._id);

            const response = await axios.put(
                `${API}/admin/users/${user._id}/status`,
                {
                    isActive: !user.isActive
                },
                authConfig
            );

            setUsers((previousUsers) =>
                previousUsers.map((item) =>
                    item._id === user._id
                        ? response.data.user
                        : item
                )
            );

        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to update user status."
            );
        } finally {
            setUpdatingUser("");
        }
    };

    // LOGOUT
    const logout = () => {
        localStorage.removeItem("foodrescueToken");
        localStorage.removeItem("foodrescueUser");
        window.location.href = "/login";
    };

    if (loading) return <p>Loading dashboard...</p>;
    if (error) return <p>{error}</p>;
    if (!stats) return <p>No dashboard statistics available.</p>;

    const cards = [
        { title: "Total Users", value: stats.totalUsers },
        { title: "Restaurants", value: stats.restaurants },
        { title: "NGOs", value: stats.ngos },
        { title: "Volunteers", value: stats.volunteers },
        { title: "Food Listings", value: stats.totalFood },
        { title: "Available Food", value: stats.availableFood },
        { title: "Donation Requests", value: stats.totalRequests },
        { title: "Pending Requests", value: stats.pendingRequests },
        { title: "Completed Deliveries", value: stats.completedDeliveries },
        { title: "Active Deliveries", value: stats.activeDeliveries }
    ];

    // SAFE DISPLAY HELPERS
    const getFoodName = (item) =>
        item?.name ||
        item?.foodName ||
        item?.title ||
        item?.food?.name ||
        item?.food?.foodName ||
        "Food item";

    const getPersonName = (person) =>
        person?.name || "Not assigned";

    const getStatus = (status) =>
        status
            ? status.replaceAll("_", " ").replace(/\b\w/g, char =>
                char.toUpperCase()
            )
            : "Not available";

    const getRequestFood = (request) =>
        getFoodName(request.food);

    const getDeliveryRequest = (delivery) =>
        delivery.donationRequest || {};

    return (
        <div className="admin-dashboard">

            {/* HEADER */}
            <header className="admin-header">
                <div>
                    <h1>FoodRescue</h1>
                    <p>Administration Panel</p>
                </div>

                <button onClick={logout}>
                    Logout
                </button>
            </header>

            <main className="admin-content">

                {/* DASHBOARD STATISTICS */}
                <h2>Dashboard Overview</h2>

                <p>
                    Monitor and manage the FoodRescue platform.
                </p>

                <div className="admin-stats-grid">
                    {cards.map((card) => (
                        <div
                            className="admin-stat-card"
                            key={card.title}
                        >
                            <h3>{card.title}</h3>
                            <strong>{card.value ?? 0}</strong>
                        </div>
                    ))}
                </div>

                {/* USER MANAGEMENT */}
                <section className="admin-users-section">

                    <h2>User Management</h2>

                    <p>
                        View and manage registered platform users.
                    </p>

                    {userLoading ? (
                        <p>Loading users...</p>
                    ) : (
                        <div className="admin-table-wrapper">
                            <table className="admin-users-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Role</th>
                                        <th>Status</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {users.map((user) => (
                                        <tr key={user._id}>
                                            <td>{user.name}</td>
                                            <td>{user.email}</td>
                                            <td>{user.role}</td>

                                            <td>
                                                <span className={
                                                    user.isActive
                                                        ? "user-active"
                                                        : "user-inactive"
                                                }>
                                                    {user.isActive
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </td>

                                            <td>
                                                {user.role === "admin" ? (
                                                    <span>Protected</span>
                                                ) : (
                                                    <button
                                                        className={
                                                            user.isActive
                                                                ? "deactivate-btn"
                                                                : "activate-btn"
                                                        }
                                                        disabled={
                                                            updatingUser === user._id
                                                        }
                                                        onClick={() =>
                                                            updateUserStatus(user)
                                                        }
                                                    >
                                                        {updatingUser === user._id
                                                            ? "Updating..."
                                                            : user.isActive
                                                                ? "Deactivate"
                                                                : "Activate"}
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {users.length === 0 && (
                                <p>No users registered yet.</p>
                            )}
                        </div>
                    )}
                </section>

                {/* FOOD MANAGEMENT */}
                <section className="admin-users-section">

                    <h2>Food Management</h2>

                    <p>
                        Monitor all food listings submitted by restaurants.
                    </p>

                    {dataLoading ? (
                        <p>Loading food listings...</p>
                    ) : (
                        <div className="admin-table-wrapper">
                            <table className="admin-users-table">
                                <thead>
                                    <tr>
                                        <th>Food Name</th>
                                        <th>Restaurant</th>
                                        <th>Quantity</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {food.map((item) => (
                                        <tr key={item._id}>
                                            <td>{getFoodName(item)}</td>

                                            <td>
                                                {getPersonName(item.restaurant)}
                                            </td>

                                            <td>
                                                {item.quantity ??
                                                    item.availableQuantity ??
                                                    item.stock ??
                                                    "—"}
                                            </td>

                                            <td>
                                                {getStatus(item.status)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {food.length === 0 && (
                                <p>No food listings found.</p>
                            )}
                        </div>
                    )}
                </section>

                {/* DONATION REQUEST MANAGEMENT */}
                <section className="admin-users-section">

                    <h2>Donation Request Management</h2>

                    <p>
                        Monitor donation requests from NGOs.
                    </p>

                    {dataLoading ? (
                        <p>Loading donation requests...</p>
                    ) : (
                        <div className="admin-table-wrapper">
                            <table className="admin-users-table">
                                <thead>
                                    <tr>
                                        <th>Food</th>
                                        <th>NGO</th>
                                        <th>Restaurant</th>
                                        <th>Quantity</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {requests.map((request) => (
                                        <tr key={request._id}>
                                            <td>{getRequestFood(request)}</td>

                                            <td>
                                                {getPersonName(request.ngo)}
                                            </td>

                                            <td>
                                                {getPersonName(request.restaurant)}
                                            </td>

                                            <td>
                                                {request.quantity ??
                                                    request.requestedQuantity ??
                                                    "—"}
                                            </td>

                                            <td>
                                                {getStatus(request.status)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {requests.length === 0 && (
                                <p>No donation requests found.</p>
                            )}
                        </div>
                    )}
                </section>

                {/* DELIVERY MANAGEMENT */}
                <section className="admin-users-section">

                    <h2>Delivery Management</h2>

                    <p>
                        Monitor volunteers and delivery progress.
                    </p>

                    {dataLoading ? (
                        <p>Loading deliveries...</p>
                    ) : (
                        <div className="admin-table-wrapper">
                            <table className="admin-users-table">
                                <thead>
                                    <tr>
                                        <th>Food</th>
                                        <th>NGO</th>
                                        <th>Volunteer</th>
                                        <th>Quantity</th>
                                        <th>Delivery Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {deliveries.map((delivery) => {
                                        const request =
                                            getDeliveryRequest(delivery);

                                        return (
                                            <tr key={delivery._id}>
                                                <td>
                                                    {getRequestFood(request)}
                                                </td>

                                                <td>
                                                    {getPersonName(request.ngo)}
                                                </td>

                                                <td>
                                                    {getPersonName(
                                                        delivery.volunteer
                                                    )}
                                                </td>

                                                <td>
                                                    {request.quantity ??
                                                        request.requestedQuantity ??
                                                        "—"}
                                                </td>

                                                <td>
                                                    {getStatus(delivery.status)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>

                            {deliveries.length === 0 && (
                                <p>No deliveries found.</p>
                            )}
                        </div>
                    )}
                </section>

            </main>
        </div>
    );
}

export default AdminDashboard;

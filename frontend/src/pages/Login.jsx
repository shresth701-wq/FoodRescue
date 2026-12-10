
import { useState } from "react";
import {
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";
import axios from "axios";
import {
    Leaf,
    Mail,
    Lock,
    ArrowRight
} from "lucide-react";
import "./Auth.css";

const API = "http://https://foodrescue-m4jm.onrender.com/api";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const [form, setForm] = useState({
        email: location.state?.email || "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [successMessage, setSuccessMessage] = useState(
        location.state?.registered
            ? "Account created successfully! Please sign in."
            : ""
    );

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccessMessage("");
        setLoading(true);

        try {
            const response = await axios.post(
                `${API}/auth/login`,
                form
            );

            const { token, user } = response.data;

            localStorage.setItem("foodrescueToken", token);
            localStorage.setItem(
                "foodrescueUser",
                JSON.stringify(user)
            );

            const dashboards = {
                restaurant: "/restaurant-dashboard",
                ngo: "/ngo-dashboard",
                volunteer: "/volunteer-dashboard",
                admin: "/admin-dashboard"
            };

            navigate(dashboards[user.role] || "/");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Login failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">

                <Link to="/" className="auth-logo">
                    <span><Leaf /></span>
                    FoodRescue
                </Link>

                <div className="auth-heading">
                    <h1>Welcome back!</h1>
                    <p>Sign in to continue making a difference.</p>
                </div>

                {successMessage && (
                    <div className="auth-success">
                        ✓ {successMessage}
                    </div>
                )}

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <label>Email Address</label>

                    <div className="auth-input">
                        <Mail />
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <label>Password</label>

                    <div className="auth-input">
                        <Lock />
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter your password"
                            value={form.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? "Signing in..." : "Sign In"}
                        <ArrowRight size={18} />
                    </button>

                </form>

                <p className="auth-switch">
                    Don't have an account?{" "}
                    <Link to="/register">Create account</Link>
                </p>

                <Link to="/" className="back-home">
                    ← Back to Home
                </Link>

            </div>
        </div>
    );
}

export default Login;


import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
    Leaf,
    User,
    Mail,
    Lock,
    Phone,
    MapPin,
    Building2
} from "lucide-react";
import "./Auth.css";

const API = "http://https://foodrescue-m4jm.onrender.com/api";

function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        role: "restaurant",
        phone: "",
        organizationName: "",
        address: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await axios.post(`${API}/auth/register`, form);

            alert("Account created successfully! Please login to continue.");

            navigate("/login", {
                state: {
                    registered: true,
                    email: form.email
                }
            });

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card register-card">

                <Link to="/" className="auth-logo">
                    <span><Leaf /></span>
                    FoodRescue
                </Link>

                <div className="auth-heading">
                    <h1>Create your account</h1>
                    <p>Join our mission to rescue surplus food.</p>
                </div>

                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <label>Full Name</label>
                    <div className="auth-input">
                        <User />
                        <input
                            name="name"
                            placeholder="Your name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <label>Email Address</label>
                    <div className="auth-input">
                        <Mail />
                        <input
                            type="email"
                            name="email"
                            placeholder="Your email"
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
                            placeholder="Minimum 8 characters"
                            minLength={8}
                            value={form.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <label>Account Type</label>
                    <select
                        name="role"
                        value={form.role}
                        onChange={handleChange}
                        className="auth-select"
                    >
                        <option value="restaurant">Restaurant</option>
                        <option value="ngo">NGO</option>
                        <option value="volunteer">Volunteer</option>
                    </select>

                    <label>Phone Number</label>
                    <div className="auth-input">
                        <Phone />
                        <input
                            name="phone"
                            placeholder="Phone number"
                            value={form.phone}
                            onChange={handleChange}
                        />
                    </div>

                    <label>Organization Name</label>
                    <div className="auth-input">
                        <Building2 />
                        <input
                            name="organizationName"
                            placeholder="Restaurant or NGO name"
                            value={form.organizationName}
                            onChange={handleChange}
                        />
                    </div>

                    <label>Address</label>
                    <div className="auth-input">
                        <MapPin />
                        <input
                            name="address"
                            placeholder="Your location"
                            value={form.address}
                            onChange={handleChange}
                        />
                    </div>

                    <button
                        className="auth-submit"
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? "Creating account..." : "Create Account"}
                    </button>

                </form>

                <p className="auth-switch">
                    Already registered? <Link to="/login">Sign in</Link>
                </p>

                <Link to="/" className="back-home">
                    ← Back to Home
                </Link>

            </div>
        </div>
    );
}

export default Register;

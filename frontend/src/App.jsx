import AdminDashboard from "./pages/AdminDashboard";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import VolunteerDashboard from "./pages/VolunteerDashboard";
import Home from "./Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import RestaurantDashboard from "./pages/RestaurantDashboard";
import NGODashboard from "./pages/NGODashboard";

function App() {
    return (
        <BrowserRouter>
            
<Routes>
    <Route path="/" element={<Home />} />

    <Route path="/login" element={<Login />} />

    <Route path="/register" element={<Register />} />

    <Route
        path="/restaurant-dashboard"
        element={<RestaurantDashboard />}
    />
    <Route
    path="/admin-dashboard"
    element={<AdminDashboard />}
/>

    <Route
        path="/ngo-dashboard"
        element={<NGODashboard />}
    />

    <Route
        path="/volunteer-dashboard"
        element={<VolunteerDashboard />}
    />
</Routes>

        </BrowserRouter>
    );
}

export default App;

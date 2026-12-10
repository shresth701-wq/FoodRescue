import { Link } from "react-router-dom";
import {
  ArrowRight,
  Heart,
  Utensils,
  Truck,
  Users,
  Leaf,
  ShieldCheck,
  Clock,
  Menu
} from "lucide-react";
import "./App.css";

function App() {
  const features = [
    {
      icon: <Utensils />,
      title: "Food Donations",
      description: "Restaurants can list surplus food and make it available to organizations."
    },
    {
      icon: <Heart />,
      title: "NGO Connections",
      description: "NGOs can discover available food and request donations easily."
    },
    {
      icon: <Truck />,
      title: "Smart Delivery",
      description: "Volunteers help collect and deliver food to those who need it."
    },
    {
      icon: <ShieldCheck />,
      title: "Transparent Tracking",
      description: "Track every donation from restaurant collection to final delivery."
    }
  ];

  return (
    <div className="website">

      <nav className="navbar">
        <a href="#home" className="logo">
          <span className="logo-icon"><Leaf /></span>
          FoodRescue
        </a>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#about">About</a>
          <a href="#features">Features</a>
          <a href="#how-it-works">How it works</a>
        </div>

        <div className="nav-actions">
         <Link to="/login" className="login-btn">Login</Link>
          <Link to="/register" className="register-btn">Get Started <ArrowRight size={16} /></Link>
        </div>

        <button className="mobile-menu" aria-label="Open menu">
          <Menu />
        </button>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="hero-tag">
              <Heart size={15} /> Together against food waste
            </div>

            <h1>
              Save Food.<br />
              <span>Share Hope.</span><br />
              Change Lives.
            </h1>

            <p>
              Connecting restaurants, NGOs and volunteers to rescue surplus
              food and deliver it to communities that need it most.
            </p>

            <div className="hero-buttons">
              <Link to="/register" className="primary-btn">
                Start Donating <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="secondary-btn">
              Explore Platform
              </Link>
            </div>

            <div className="hero-trust">
              <div className="trust-icon"><Users /></div>
              <div>
                <strong>One community. One mission.</strong>
                <span>Making every meal count.</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image">
              <div className="food-illustration">🥗</div>
              <div className="image-caption">
                <span className="caption-icon"><Heart size={18} /></span>
                <div>
                  <strong>Food deserves a second chance.</strong>
                  <small>Rescue • Redistribute • Reconnect</small>
                </div>
              </div>
            </div>

            <div className="floating-card floating-top">
              <span>🌱</span>
              <div><strong>Zero Waste</strong><small>Better tomorrow</small></div>
            </div>

            <div className="floating-card floating-bottom">
              <span>❤️</span>
              <div><strong>Share More</strong><small>Care for everyone</small></div>
            </div>
          </div>
        </section>

        <section className="mission-strip" id="about">
          <div>
            <span className="strip-icon"><Leaf /></span>
            <strong>Reduce Food Waste</strong>
            <small>Give surplus food a purpose.</small>
          </div>
          <div>
            <span className="strip-icon"><Heart /></span>
            <strong>Fight Hunger</strong>
            <small>Connect food with people.</small>
          </div>
          <div>
            <span className="strip-icon"><Users /></span>
            <strong>Build Community</strong>
            <small>Make a difference together.</small>
          </div>
        </section>

        <section className="features-section" id="features">
          <div className="section-heading">
            <span>WHAT WE DO</span>
            <h2>One platform. Four powerful solutions.</h2>
            <p>Everything needed to make food redistribution simpler, faster and more transparent.</p>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => (
              <article className="feature-card" key={index}>
                <div className="feature-icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
                <a href="#how-it-works">Learn more <ArrowRight size={15} /></a>
              </article>
            ))}
          </div>
        </section>

        <section className="how-section" id="how-it-works">
          <div className="section-heading">
            <span>SIMPLE PROCESS</span>
            <h2>From surplus to someone’s smile.</h2>
            <p>Four simple steps create a meaningful impact.</p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <span>01</span><div>🍲</div>
              <h3>Restaurant lists food</h3>
              <p>Restaurants publish available surplus food.</p>
            </div>
            <div className="step-card">
              <span>02</span><div>🤝</div>
              <h3>NGO requests food</h3>
              <p>Organizations request food for their communities.</p>
            </div>
            <div className="step-card">
              <span>03</span><div>🚴</div>
              <h3>Volunteer collects</h3>
              <p>Volunteers collect and transport the donation.</p>
            </div>
            <div className="step-card">
              <span>04</span><div>💚</div>
              <h3>Food reaches people</h3>
              <p>Donations reach the people who need them.</p>
            </div>
          </div>
        </section>

        <section className="cta-section">
          <div>
            <span>BE PART OF THE CHANGE</span>
            <h2>Small actions. A bigger impact.</h2>
            <p>Join restaurants, NGOs and volunteers working towards a world with less food waste.</p>
          </div>
        <Link to="/register" className="cta-button">
          Join FoodRescue <ArrowRight size={18} />
         </Link>
        </section>
      </main>

      <footer>
        <a href="#home" className="logo">
          <span className="logo-icon"><Leaf /></span>
          FoodRescue
        </a>
        <p>Rescue food. Restore hope. Build a better future.</p>
        <span>© 2026 FoodRescue. All rights reserved.</span>
      </footer>

    </div>
  );
}

export default App;

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  Code,
  FolderKanban,
  Globe,
  GraduationCap,
  Rocket,
  ShoppingCart,
  Star,
  Users,
} from "lucide-react";
import apiClient from "../../services/apiClient";
import { Button, Card, Skeleton } from "../../components";

const ICON_MAP = {
  globe: Globe,
  "shopping-cart": ShoppingCart,
  code: Code,
  briefcase: Briefcase,
  "graduation-cap": GraduationCap,
  rocket: Rocket,
};

const WHY_POINTS = [
  "Custom designs tailored to your brand identity",
  "Mobile-responsive & fast-loading pages",
  "SEO-optimized structure & clean code",
  "Dedicated project tracking & live status updates",
  "Transparent pricing with zero hidden fees",
  "Ongoing maintenance & technical support",
];

export default function LandingPage() {
  const [stats, setStats] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([apiClient.get("/public/stats"), apiClient.get("/public/services")])
      .then(([statsRes, servicesRes]) => {
        if (!active) return;
        setStats(statsRes.data);
        setServices(servicesRes.data.items || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const statItems = [
    {
      icon: FolderKanban,
      value: stats ? `${stats.projects_completed}+` : "120+",
      label: "Projects Completed",
    },
    { icon: Users, value: stats ? `${stats.happy_clients}+` : "85+", label: "Happy Clients" },
    { icon: Star, value: stats ? `${stats.avg_rating}` : "4.9", label: "Average Rating" },
    { icon: Award, value: stats ? `${stats.years_experience}+` : "5+", label: "Years Experience" },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="hero__inner">
          <div className="hero__pill">
            <span className="hero__dot" />
            <span>Accepting new projects</span>
          </div>
          <h1 className="hero__title">
            Professional Websites
            <span className="hero__title-accent">Built for Your Business</span>
          </h1>
          <p className="hero__subtitle">
            We design and build modern, responsive websites, e-commerce stores, and custom web
            applications that turn visitors into loyal customers.
          </p>
          <div className="hero__actions">
            <Link to="/request-quote">
              <Button variant="white-solid" size="lg">
                <span>Request a Quote</span>
                <ArrowRight size={20} />
              </Button>
            </Link>
            <Link to="/client/login">
              <Button variant="outline-ghost" size="lg">
                Client Login
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="stats-strip" aria-label="Company highlights">
        <div className="stats-strip__grid">
          {statItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label}>
                <div className="stats-strip__icon">
                  <Icon size={20} />
                </div>
                <div className="stats-strip__value">{item.value}</div>
                <div className="stats-strip__label">{item.label}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* What We Build */}
      <section className="services-section">
        <div className="section-header">
          <h2>What We Build</h2>
          <p>Explore our full range of web development and digital product services.</p>
        </div>

        <div className="services-grid">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}>
                  <Skeleton height="3rem" width="3rem" />
                  <div
                    style={{
                      marginTop: "1rem",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.5rem",
                    }}
                  >
                    <Skeleton height="1.25rem" width="60%" />
                    <Skeleton height="3rem" />
                  </div>
                </Card>
              ))
            : services.map((svc) => {
                const Icon = ICON_MAP[svc.icon_name] || Globe;
                return (
                  <Card key={svc.id} hoverable>
                    <div className="service-card__icon">
                      <Icon size={22} />
                    </div>
                    <h3
                      style={{
                        fontSize: "var(--text-lg)",
                        fontWeight: 700,
                        marginBottom: "0.5rem",
                      }}
                    >
                      {svc.name}
                    </h3>
                    <p
                      style={{
                        fontSize: "var(--text-sm)",
                        color: "var(--color-gray-600)",
                        lineHeight: 1.6,
                      }}
                    >
                      {svc.description}
                    </p>
                  </Card>
                );
              })}
        </div>
      </section>

      {/* Why Choose ServiceHub */}
      <section className="why-section">
        <div className="why-grid">
          <div>
            <h2 style={{ fontSize: "var(--text-3xl)", fontWeight: 700 }}>Why Choose ServiceHub?</h2>
            <p style={{ color: "var(--color-gray-600)", marginTop: "0.75rem", lineHeight: 1.6 }}>
              From initial quote to final launch, our team gives you complete visibility into every
              milestone.
            </p>
            <ul className="why-list">
              {WHY_POINTS.map((point) => (
                <li key={point}>
                  <CheckCircle2
                    size={18}
                    color="var(--color-green-500)"
                    style={{ flexShrink: 0 }}
                  />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="why-cta-card">
            <h3 style={{ fontSize: "var(--text-2xl)", fontWeight: 700, marginBottom: "0.75rem" }}>
              Start Your Project Today
            </h3>
            <p
              style={{
                color: "var(--color-purple-100)",
                fontSize: "var(--text-sm)",
                marginBottom: "1.5rem",
              }}
            >
              Complete our guided 8-step questionnaire and receive a tailored project plan.
            </p>
            <ul
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.5rem",
                marginBottom: "1.75rem",
                fontSize: "var(--text-sm)",
              }}
            >
              {[
                "Free consultation & scope review",
                "Clear timeline & milestone breakdown",
                "Direct portal access for live tracking",
              ].map((b) => (
                <li key={b} style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <CheckCircle2 size={15} color="var(--color-green-400)" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
            <Link to="/request-quote">
              <Button variant="white-solid" fullWidth>
                Request a Free Quote
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bottom-cta">
        <div style={{ maxWidth: "var(--container-2xl)", margin: "0 auto" }}>
          <h2 style={{ fontSize: "var(--text-3xl)", fontWeight: 700, marginBottom: "0.75rem" }}>
            Ready to Build Something Great?
          </h2>
          <p style={{ color: "var(--color-purple-200)", marginBottom: "2rem" }}>
            Tell us about your project and get started in minutes.
          </p>
          <Link to="/request-quote">
            <Button variant="white-solid" size="lg">
              <span>Get Started Now</span>
              <ArrowRight size={18} />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

import { useState } from "react";
import {
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Mail,
  MapPin,
  Pen,
  Phone,
  Upload,
  User,
} from "lucide-react";
import apiClient, { extractApiError } from "../../services/apiClient";
import { AlertBanner, Button, Card, Input, Textarea } from "../../components";

const STEPS = [
  "Personal",
  "Website",
  "Design",
  "Content",
  "Hosting",
  "Extras",
  "Planning",
  "Review",
];

const WEBSITE_TYPES = [
  "Business Website",
  "E-commerce Store",
  "Web Application",
  "Portfolio",
  "Educational Platform",
  "Landing Page",
  "Blog / Media",
  "Non-Profit",
];
const PURPOSES = [
  "Lead Generation",
  "Online Sales",
  "Brand Awareness",
  "Customer Portal",
  "Showcase Work",
  "Information Hub",
];
const PAGE_OPTIONS = [
  "Home",
  "About",
  "Services",
  "Products",
  "Portfolio",
  "Blog",
  "Contact",
  "FAQ",
  "Pricing",
  "Testimonials",
  "Careers",
  "Login / Portal",
];
const FEATURE_OPTIONS = [
  "Contact Form",
  "Online Payments",
  "Booking System",
  "User Accounts",
  "Live Chat",
  "Blog / CMS",
  "Analytics",
  "SEO Optimization",
  "Newsletter",
  "Multi-language",
];
const DESIGN_STYLES = [
  "Modern Minimalist",
  "Corporate & Clean",
  "Bold & Creative",
  "Dark & Sleek",
  "Playful & Vibrant",
  "Editorial / Magazine",
  "Luxury / High-end",
  "Tech / SaaS",
];
const TIMELINES = [
  { label: "Within 2 weeks", sub: "Express delivery" },
  { label: "2-4 weeks", sub: "Standard launch" },
  { label: "1-2 months", sub: "Custom build" },
  { label: "3-6 months", sub: "Large platform" },
  { label: "Flexible", sub: "No fixed deadline" },
];

const INITIAL_FORM = {
  full_name: "",
  email: "",
  phone: "",
  company_name: "",
  location: "",
  website_type: "",
  main_purpose: "",
  pages_needed: [],
  features_needed: [],
  color_preference: "",
  design_style: "",
  reference_url: "",
  has_logo: null,
  has_content: null,
  has_images: null,
  has_product_details: null,
  needs_content_assistance: null,
  has_domain: null,
  has_hosting: null,
  needs_setup_help: null,
  special_functionality: "",
  integrations: "",
  redesign_notes: "",
  attachment_paths: [],
  expected_timeline: "",
  project_description: "",
};

function YesNoField({ label, value, onChange, error }) {
  return (
    <div
      className="summary-box"
      style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}
    >
      <div style={{ fontSize: "var(--text-sm)", fontWeight: 500, color: "var(--color-gray-800)" }}>
        {label} <span className="field__required">*</span>
      </div>
      <div style={{ display: "flex", gap: "0.75rem" }}>
        {[
          { val: true, text: "✓ Yes" },
          { val: false, text: "✗ No" },
        ].map((opt) => (
          <button
            key={opt.text}
            type="button"
            onClick={() => onChange(opt.val)}
            className={`option-card ${value === opt.val ? "option-card--selected" : ""}`}
            style={{ flex: 1, textAlign: "center" }}
          >
            {opt.text}
          </button>
        ))}
      </div>
      {error && <span className="field__error">{error}</span>}
    </div>
  );
}

export default function RequestQuotePage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [submittedQuote, setSubmittedQuote] = useState(null);

  const setField = (key, val) => {
    setForm((prev) => ({ ...prev, [key]: val }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const toggleArrayItem = (key, item) => {
    setForm((prev) => {
      const list = prev[key];
      const next = list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
      return { ...prev, [key]: next };
    });
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validateStep = (currentStep) => {
    const nextErrors = {};
    if (currentStep === 1) {
      if (!form.full_name.trim()) nextErrors.full_name = "Full name is required.";
      if (!form.email.trim() || !form.email.includes("@"))
        nextErrors.email = "Valid email is required.";
      if (!form.phone.trim()) nextErrors.phone = "Phone number is required.";
      if (!form.location.trim()) nextErrors.location = "Location is required.";
    } else if (currentStep === 2) {
      if (!form.website_type) nextErrors.website_type = "Please select a website type.";
      if (!form.main_purpose) nextErrors.main_purpose = "Please select a main purpose.";
      if (!form.pages_needed.length) nextErrors.pages_needed = "Select at least one page.";
      if (!form.features_needed.length) nextErrors.features_needed = "Select at least one feature.";
    } else if (currentStep === 3) {
      if (!form.color_preference.trim())
        nextErrors.color_preference = "Preferred colour combination is required.";
      if (!form.design_style) nextErrors.design_style = "Please choose a design style.";
      if (form.has_logo === null) nextErrors.has_logo = "Please answer this question.";
    } else if (currentStep === 4) {
      if (form.has_content === null) nextErrors.has_content = "Please answer this question.";
      if (form.has_images === null) nextErrors.has_images = "Please answer this question.";
      if (form.has_product_details === null)
        nextErrors.has_product_details = "Please answer this question.";
      if (form.needs_content_assistance === null)
        nextErrors.needs_content_assistance = "Please answer this question.";
    } else if (currentStep === 5) {
      if (form.has_domain === null) nextErrors.has_domain = "Please answer this question.";
      if (form.has_hosting === null) nextErrors.has_hosting = "Please answer this question.";
      if (form.needs_setup_help === null)
        nextErrors.needs_setup_help = "Please answer this question.";
    } else if (currentStep === 7) {
      if (!form.expected_timeline) nextErrors.expected_timeline = "Please select a timeline.";
      if (form.project_description.trim().length < 10) {
        nextErrors.project_description =
          "Please provide at least 10 characters describing your project.";
      }
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(8, s + 1));
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setServerError("");
    try {
      const res = await apiClient.post("/public/quotes", form);
      setSubmittedQuote(res.data.quote);
    } catch (err) {
      setServerError(extractApiError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedQuote) {
    return (
      <div className="quote-page">
        <div className="quote-container">
          <Card style={{ textAlign: "center", padding: "3rem 2rem" }}>
            <div
              className="stats-strip__icon"
              style={{
                width: 56,
                height: 56,
                background: "var(--color-green-50)",
                color: "var(--color-green-700)",
              }}
            >
              <Check size={28} />
            </div>
            <h1 style={{ fontSize: "var(--text-3xl)", fontWeight: 700, marginBottom: "0.5rem" }}>
              Enquiry Submitted!
            </h1>
            <p style={{ color: "var(--color-gray-600)", marginBottom: "1rem" }}>
              Reference Code: <strong>{submittedQuote.reference_code}</strong>
            </p>
            <p
              style={{
                fontSize: "var(--text-sm)",
                color: "var(--color-gray-500)",
                marginBottom: "2rem",
              }}
            >
              Our team will review your requirements and contact you at {submittedQuote.email}.
            </p>
            <Button
              variant="primary-purple"
              onClick={() => {
                setForm(INITIAL_FORM);
                setStep(1);
                setSubmittedQuote(null);
              }}
            >
              Submit Another Quote
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="quote-page">
      <div className="quote-container">
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h1 style={{ fontSize: "var(--text-3xl)", fontWeight: 700 }}>Request a Website</h1>
          <p style={{ color: "var(--color-gray-600)", marginTop: "0.25rem" }}>
            Tell us about your project in 8 quick steps
          </p>
        </div>

        <Card>
          {/* Stepper */}
          <div className="stepper-mobile">
            <span>Step {step} of 8</span>
            <span>{STEPS[step - 1]}</span>
          </div>
          <div className="stepper-desktop">
            {STEPS.map((label, idx) => {
              const num = idx + 1;
              const done = num < step;
              const active = num === step;
              return (
                <div key={label} className="stepper-node">
                  <div
                    className={`stepper-circle ${
                      active ? "stepper-circle--active" : done ? "stepper-circle--done" : ""
                    }`}
                  >
                    {done ? <Check size={14} /> : num}
                  </div>
                  <span className="stepper-label">{label}</span>
                </div>
              );
            })}
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${((step - 1) / 7) * 100}%` }} />
          </div>

          {serverError && (
            <div style={{ marginBottom: "1rem" }}>
              <AlertBanner variant="error">{serverError}</AlertBanner>
            </div>
          )}

          {/* Step 1 */}
          {step === 1 && (
            <div className="form-grid-2">
              <Input
                theme="purple"
                label="Full Name"
                required
                icon={<User size={16} />}
                value={form.full_name}
                onChange={(e) => setField("full_name", e.target.value)}
                error={errors.full_name}
                placeholder="John Doe"
              />
              <Input
                theme="purple"
                label="Email Address"
                required
                type="email"
                icon={<Mail size={16} />}
                value={form.email}
                onChange={(e) => setField("email", e.target.value)}
                error={errors.email}
                placeholder="you@company.com"
              />
              <Input
                theme="purple"
                label="Phone Number"
                required
                icon={<Phone size={16} />}
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                error={errors.phone}
                placeholder="+1 (555) 123-4567"
              />
              <Input
                theme="purple"
                label="Company Name"
                icon={<Building2 size={16} />}
                value={form.company_name}
                onChange={(e) => setField("company_name", e.target.value)}
                placeholder="Acme Inc (Optional)"
              />
              <Input
                theme="purple"
                label="Location"
                required
                icon={<MapPin size={16} />}
                value={form.location}
                onChange={(e) => setField("location", e.target.value)}
                error={errors.location}
                placeholder="City, Country"
              />
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div>
                <div className="field__label" style={{ marginBottom: "0.5rem" }}>
                  What type of website do you need? <span className="field__required">*</span>
                </div>
                <div className="form-grid-2">
                  {WEBSITE_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setField("website_type", t)}
                      className={`option-card ${form.website_type === t ? "option-card--selected" : ""}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                {errors.website_type && <span className="field__error">{errors.website_type}</span>}
              </div>
              <div>
                <div className="field__label" style={{ marginBottom: "0.5rem" }}>
                  What is the main purpose of your website?{" "}
                  <span className="field__required">*</span>
                </div>
                <div className="form-grid-2">
                  {PURPOSES.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setField("main_purpose", p)}
                      className={`option-card ${form.main_purpose === p ? "option-card--selected" : ""}`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                {errors.main_purpose && <span className="field__error">{errors.main_purpose}</span>}
              </div>
              <div>
                <div className="field__label" style={{ marginBottom: "0.5rem" }}>
                  Which pages do you need? <span className="field__required">*</span>
                </div>
                <div className="chip-group">
                  {PAGE_OPTIONS.map((pg) => (
                    <button
                      key={pg}
                      type="button"
                      onClick={() => toggleArrayItem("pages_needed", pg)}
                      className={`chip ${form.pages_needed.includes(pg) ? "chip--selected" : ""}`}
                    >
                      {pg}
                    </button>
                  ))}
                </div>
                {errors.pages_needed && <span className="field__error">{errors.pages_needed}</span>}
              </div>
              <div>
                <div className="field__label" style={{ marginBottom: "0.5rem" }}>
                  Which features do you need? <span className="field__required">*</span>
                </div>
                <div className="chip-group">
                  {FEATURE_OPTIONS.map((ft) => (
                    <button
                      key={ft}
                      type="button"
                      onClick={() => toggleArrayItem("features_needed", ft)}
                      className={`chip ${form.features_needed.includes(ft) ? "chip--selected" : ""}`}
                    >
                      {ft}
                    </button>
                  ))}
                </div>
                {errors.features_needed && (
                  <span className="field__error">{errors.features_needed}</span>
                )}
              </div>
            </div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <Input
                theme="purple"
                label="Preferred Colour Combination"
                required
                value={form.color_preference}
                onChange={(e) => setField("color_preference", e.target.value)}
                error={errors.color_preference}
                placeholder="e.g., Purple & White"
              />
              <div>
                <div className="field__label" style={{ marginBottom: "0.5rem" }}>
                  Preferred Design Style <span className="field__required">*</span>
                </div>
                <div className="form-grid-2">
                  {DESIGN_STYLES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setField("design_style", st)}
                      className={`option-card ${form.design_style === st ? "option-card--selected" : ""}`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                {errors.design_style && <span className="field__error">{errors.design_style}</span>}
              </div>
              <Input
                theme="purple"
                label="Reference Website URL"
                value={form.reference_url}
                onChange={(e) => setField("reference_url", e.target.value)}
                placeholder="https://example.com"
              />
              <YesNoField
                label="Do you have a company logo?"
                value={form.has_logo}
                onChange={(v) => setField("has_logo", v)}
                error={errors.has_logo}
              />
            </div>
          )}

          {/* Step 4 */}
          {step === 4 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <YesNoField
                label="Do you have the website content ready?"
                value={form.has_content}
                onChange={(v) => setField("has_content", v)}
                error={errors.has_content}
              />
              <YesNoField
                label="Do you have images or photos ready?"
                value={form.has_images}
                onChange={(v) => setField("has_images", v)}
                error={errors.has_images}
              />
              <YesNoField
                label="Do you have product/service details ready?"
                value={form.has_product_details}
                onChange={(v) => setField("has_product_details", v)}
                error={errors.has_product_details}
              />
              <YesNoField
                label="Do you need content creation assistance?"
                value={form.needs_content_assistance}
                onChange={(v) => setField("needs_content_assistance", v)}
                error={errors.needs_content_assistance}
              />
            </div>
          )}

          {/* Step 5 */}
          {step === 5 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <YesNoField
                label="Do you already have a domain name?"
                value={form.has_domain}
                onChange={(v) => setField("has_domain", v)}
                error={errors.has_domain}
              />
              <YesNoField
                label="Do you already have web hosting?"
                value={form.has_hosting}
                onChange={(v) => setField("has_hosting", v)}
                error={errors.has_hosting}
              />
              <YesNoField
                label="Do you need domain or hosting setup help?"
                value={form.needs_setup_help}
                onChange={(v) => setField("needs_setup_help", v)}
                error={errors.needs_setup_help}
              />
            </div>
          )}

          {/* Step 6 */}
          {step === 6 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <Textarea
                theme="purple"
                label="Special Functionality"
                rows={3}
                value={form.special_functionality}
                onChange={(e) => setField("special_functionality", e.target.value)}
                placeholder="Any custom workflows or calculators?"
              />
              <Textarea
                theme="purple"
                label="Third-Party Integrations"
                rows={3}
                value={form.integrations}
                onChange={(e) => setField("integrations", e.target.value)}
                placeholder="CRM, Stripe, Mailchimp, etc."
              />
              <Textarea
                theme="purple"
                label="Existing Website Redesign Notes"
                rows={3}
                value={form.redesign_notes}
                onChange={(e) => setField("redesign_notes", e.target.value)}
                placeholder="Current URL and what you want improved"
              />
              <label
                className="summary-box"
                style={{ borderStyle: "dashed", textAlign: "center", cursor: "pointer" }}
              >
                <Upload size={20} color="var(--color-purple-600)" />
                <div style={{ fontSize: "var(--text-sm)", fontWeight: 500, marginTop: "0.25rem" }}>
                  Click to attach reference filenames (optional)
                </div>
                <input
                  type="file"
                  multiple
                  className="sr-only"
                  onChange={(e) =>
                    setField(
                      "attachment_paths",
                      Array.from(e.target.files || []).map((f) => f.name),
                    )
                  }
                />
                {form.attachment_paths.length > 0 && (
                  <div
                    style={{
                      fontSize: "var(--text-xs)",
                      color: "var(--color-purple-700)",
                      marginTop: "0.5rem",
                    }}
                  >
                    {form.attachment_paths.join(", ")}
                  </div>
                )}
              </label>
            </div>
          )}

          {/* Step 7 */}
          {step === 7 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div>
                <div className="field__label" style={{ marginBottom: "0.5rem" }}>
                  Expected Completion Time <span className="field__required">*</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                  {TIMELINES.map((t) => (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => setField("expected_timeline", t.label)}
                      className={`option-card ${form.expected_timeline === t.label ? "option-card--selected" : ""}`}
                      style={{ display: "flex", justifyContent: "space-between" }}
                    >
                      <span>{t.label}</span>
                      <span style={{ fontSize: "var(--text-xs)", color: "var(--color-gray-500)" }}>
                        {t.sub}
                      </span>
                    </button>
                  ))}
                </div>
                {errors.expected_timeline && (
                  <span className="field__error">{errors.expected_timeline}</span>
                )}
              </div>
              <div>
                <Textarea
                  theme="purple"
                  label="Detailed Project Description"
                  required
                  rows={5}
                  value={form.project_description}
                  onChange={(e) => setField("project_description", e.target.value)}
                  error={errors.project_description}
                  placeholder="Describe your goals, target audience, and key deliverables..."
                />
                <div
                  style={{
                    fontSize: "var(--text-xs)",
                    color: "var(--color-gray-500)",
                    textAlign: "right",
                    marginTop: "0.25rem",
                  }}
                >
                  {form.project_description.length} characters
                </div>
              </div>
            </div>
          )}

          {/* Step 8 */}
          {step === 8 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <h2 style={{ fontSize: "var(--text-lg)", fontWeight: 700 }}>Review Your Enquiry</h2>
              {[
                {
                  s: 1,
                  title: "A. Personal Details",
                  text: `${form.full_name} • ${form.email} • ${form.phone} • ${form.location}`,
                },
                {
                  s: 2,
                  title: "B. Website Requirements",
                  text: `${form.website_type} (${form.main_purpose}) • Pages: ${form.pages_needed.join(", ")}`,
                },
                {
                  s: 3,
                  title: "C. Design Preferences",
                  text: `${form.design_style} • Colors: ${form.color_preference}`,
                },
                {
                  s: 4,
                  title: "D. Content Requirements",
                  text: `Content: ${form.has_content ? "Yes" : "No"} • Images: ${form.has_images ? "Yes" : "No"}`,
                },
                {
                  s: 5,
                  title: "E. Domain & Hosting",
                  text: `Domain: ${form.has_domain ? "Yes" : "No"} • Hosting: ${form.has_hosting ? "Yes" : "No"}`,
                },
                {
                  s: 6,
                  title: "F. Additional Requirements",
                  text: form.special_functionality || "None specified",
                },
                {
                  s: 7,
                  title: "G. Project Planning",
                  text: `${form.expected_timeline} — ${form.project_description}`,
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="summary-box"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "1rem",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        fontSize: "var(--text-sm)",
                        marginBottom: "0.25rem",
                      }}
                    >
                      {item.title}
                    </div>
                    <div style={{ fontSize: "var(--text-xs)", color: "var(--color-gray-600)" }}>
                      {item.text}
                    </div>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => setStep(item.s)}>
                    <Pen size={13} />
                    <span>Edit</span>
                  </Button>
                </div>
              ))}
              <AlertBanner variant="info">
                Ready to submit? Click <strong>Submit Enquiry</strong> below to send your project
                brief.
              </AlertBanner>
            </div>
          )}

          {/* Footer Navigation */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "2rem",
              paddingTop: "1rem",
              borderTop: "1px solid var(--color-gray-100)",
            }}
          >
            <Button
              variant="secondary"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              <ChevronLeft size={16} />
              <span>Previous</span>
            </Button>

            {step < 8 ? (
              <Button variant="primary-purple" onClick={handleNext}>
                <span>Next</span>
                <ChevronRight size={16} />
              </Button>
            ) : (
              <Button variant="primary-purple" loading={submitting} onClick={handleSubmit}>
                <span>Submit Enquiry</span>
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

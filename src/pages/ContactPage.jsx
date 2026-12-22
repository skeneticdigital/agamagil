import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, Mail, Phone } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import './ContactPage.css';

export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setSubmitted(false);

    if (!form.name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!form.message.trim()) {
      setError('Please enter your message.');
      return;
    }

    setSubmitted(true);
    setForm({ name: '', email: '', phone: '', message: '' });
  };

  const { contact } = siteConfig;

  return (
    <div className="page-enter">
      <section className="section contact-page">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">Contact Us</span>
          </nav>

          <div className="contact-page__intro">
            <span className="eyebrow">Get in Touch</span>
            <h1 className="contact-page__title">Contact Us</h1>
            <p className="contact-page__subtitle">
              Have a question about our products, orders, or support? Reach out directly
              by phone or email, or send us a message using the form below.
            </p>
          </div>

          <div className="contact-grid">
            {/* Left: Verified Contact Details */}
            <div className="contact-info">
              <h2 className="contact-info__heading">Direct Support</h2>
              <p className="contact-info__intro">
                Connect with the {siteConfig.brand.legalName} team for order enquiries,
                product questions, or customer support.
              </p>

              <ul className="contact-info__list">
                <li>
                  <Mail size={18} strokeWidth={1.6} aria-hidden="true" />
                  <div>
                    <span className="contact-info__label">Email</span>
                    <a href={`mailto:${contact.email}`} className="contact-info__value">
                      {contact.email}
                    </a>
                  </div>
                </li>

                <li>
                  <Phone size={18} strokeWidth={1.6} aria-hidden="true" />
                  <div>
                    <span className="contact-info__label">Phone</span>
                    <a href={`tel:${contact.phoneHref}`} className="contact-info__value tabular-nums">
                      {contact.phone}
                    </a>
                  </div>
                </li>

                <li>
                  <Globe size={18} strokeWidth={1.6} aria-hidden="true" />
                  <div>
                    <span className="contact-info__label">Website</span>
                    <a
                      href={contact.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-info__value"
                    >
                      {contact.website}
                    </a>
                  </div>
                </li>
              </ul>
            </div>

            {/* Right: Contact Form */}
            <div className="contact-form-panel">
              <h2 className="contact-form-panel__title">Send a Message</h2>

              <form className="contact-form" onSubmit={handleSubmit} noValidate>
                <div className="form-field">
                  <label htmlFor="contact-name" className="form-label">
                    Name <span className="form-required">*</span>
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    className="form-input contact-form__input"
                    value={form.name}
                    onChange={handleChange('name')}
                    placeholder="Your full name"
                    required
                  />
                </div>

                <div className="contact-form__row">
                  <div className="form-field">
                    <label htmlFor="contact-email" className="form-label">
                      Email <span className="form-required">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      className="form-input contact-form__input"
                      value={form.email}
                      onChange={handleChange('email')}
                      placeholder="you@example.com"
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="contact-phone" className="form-label">
                      Phone Number
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      className="form-input contact-form__input"
                      value={form.phone}
                      onChange={handleChange('phone')}
                      placeholder="Your phone number"
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="contact-message" className="form-label">
                    Message <span className="form-required">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    className="form-textarea contact-form__input"
                    value={form.message}
                    onChange={handleChange('message')}
                    placeholder="How can we help you?"
                    required
                  />
                </div>

                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}

                {submitted && (
                  <p className="form-notice" role="status">
                    Thank you for your message. For immediate assistance, you may also
                    email us directly at {contact.email} or call {contact.phone}.
                  </p>
                )}

                <div>
                  <button type="submit" className="btn btn-primary">
                    Submit Message
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

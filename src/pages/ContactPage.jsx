import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, Mail, MessageSquare, Phone } from 'lucide-react';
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
  const [submittedUrl, setSubmittedUrl] = useState('');

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setSubmittedUrl('');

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

    const messageLines = [
      'Hello Agamagil Team,',
      '',
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      form.phone.trim() ? `Phone: ${form.phone.trim()}` : null,
      `Message: ${form.message.trim()}`,
    ].filter(Boolean);

    const whatsappUrl = `https://wa.me/919894768496?text=${encodeURIComponent(
      messageLines.join('\n')
    )}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    setSubmittedUrl(whatsappUrl);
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

          <div className="contact-split">
            {/* Left Column — Dribbble-Inspired Editorial Contact Info */}
            <div className="contact-left">
              <span className="contact-badge">
                <span className="contact-badge__dot" aria-hidden="true" />
                <span>Contact</span>
              </span>

              <h1 className="contact-title">
                Let&apos;s talk about
                <br />
                your kitchen
              </h1>

              <p className="contact-lead">
                Have questions about our products, orders, or sourcing? Send us a
                message — our team will get back to you promptly.
              </p>

              <div className="contact-divider" aria-hidden="true" />

              <ul className="contact-channels">
                <li className="contact-channel">
                  <span className="contact-channel__icon" aria-hidden="true">
                    <Mail size={19} strokeWidth={1.65} />
                  </span>
                  <div className="contact-channel__body">
                    <h2 className="contact-channel__title">Email us</h2>
                    <a
                      href={`mailto:${contact.email}`}
                      className="contact-channel__link"
                    >
                      {contact.email}
                    </a>
                  </div>
                </li>

                <li className="contact-channel">
                  <span className="contact-channel__icon" aria-hidden="true">
                    <Phone size={19} strokeWidth={1.65} />
                  </span>
                  <div className="contact-channel__body">
                    <h2 className="contact-channel__title">Call us</h2>
                    <a
                      href={`tel:${contact.phoneHref}`}
                      className="contact-channel__link tabular-nums"
                    >
                      {contact.phone}
                    </a>
                  </div>
                </li>

                <li className="contact-channel">
                  <span className="contact-channel__icon" aria-hidden="true">
                    <MessageSquare size={19} strokeWidth={1.65} />
                  </span>
                  <div className="contact-channel__body">
                    <h2 className="contact-channel__title">Customer Care</h2>
                    <p className="contact-channel__text">
                      Reach our team directly for bulk enquiries, gifting, or product guidance
                    </p>
                  </div>
                </li>

                <li className="contact-channel">
                  <span className="contact-channel__icon" aria-hidden="true">
                    <Clock size={19} strokeWidth={1.65} />
                  </span>
                  <div className="contact-channel__body">
                    <h2 className="contact-channel__title">Response Time</h2>
                    <p className="contact-channel__text">
                      We reply to every message within 24 hours
                    </p>
                  </div>
                </li>
              </ul>
            </div>

            {/* Right Column — Clean Elevated Form Card */}
            <div className="contact-card">
              <form className="contact-form" onSubmit={handleSubmit} noValidate>
                <div className="form-field">
                  <label htmlFor="contact-name" className="contact-form__label">
                    Name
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

                <div className="form-field">
                  <label htmlFor="contact-email" className="contact-form__label">
                    Email address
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
                  <label htmlFor="contact-phone" className="contact-form__label">
                    Phone number <span className="contact-form__optional">(optional)</span>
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

                <div className="form-field">
                  <label htmlFor="contact-message" className="contact-form__label">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    className="form-textarea contact-form__input contact-form__textarea"
                    value={form.message}
                    onChange={handleChange('message')}
                    placeholder="How can we help?"
                    required
                  />
                </div>

                {error && (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                )}

                {submittedUrl && (
                  <p className="form-notice" role="status">
                    Opening WhatsApp to send your message to {contact.phone}. If it did not
                    open automatically,{' '}
                    <a
                      href={submittedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ textDecoration: 'underline', fontWeight: 600 }}
                    >
                      click here to send on WhatsApp
                    </a>
                    .
                  </p>
                )}

                <button type="submit" className="btn btn-primary btn-full contact-form__submit">
                  <span>Send message</span>
                  <ArrowRight size={16} strokeWidth={1.75} aria-hidden="true" />
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

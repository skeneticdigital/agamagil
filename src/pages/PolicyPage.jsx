import { Link } from 'react-router-dom';
import { siteConfig } from '../config/siteConfig';
import Reveal from '../components/Reveal';
import './SupportPages.css';

const LAST_UPDATED = '22 December 2026';

function PolicyContactBlock() {
  const { brand, contact } = siteConfig;
  return (
    <dl className="policy-contact-box">
      <div>
        <dt>Business Name</dt>
        <dd>{brand.legalName}</dd>
      </div>
      <div>
        <dt>Website</dt>
        <dd>
          <a href={contact.website} target="_blank" rel="noopener noreferrer">
            {contact.website}
          </a>
        </dd>
      </div>
      <div>
        <dt>Email</dt>
        <dd>
          <a href={`mailto:${contact.email}`}>{contact.email}</a>
        </dd>
      </div>
      <div>
        <dt>Phone</dt>
        <dd>
          <a href={`tel:${contact.phoneHref}`} className="tabular-nums">
            {contact.phone}
          </a>
        </dd>
      </div>
    </dl>
  );
}

function PrivacyPolicyContent() {
  return (
    <>
      <div className="policy-intro">
        <p>
          Welcome to AGAMAGIL (
          <a
            href={siteConfig.contact.website}
            target="_blank"
            rel="noopener noreferrer"
            className="policy-inline-link"
          >
            https://agamagil.com
          </a>
          ). We respect your privacy and are committed to protecting the personal
          information of our customers.
        </p>
        <p>
          This Privacy Policy explains how we collect, use, store, and protect your
          personal information when you visit our website or purchase products from us.
        </p>
      </div>

      <div className="policy-sections">
        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">1. Information We Collect</h2>
          <p>
            When you visit or make a purchase from our website, we may collect the
            following information:
          </p>
          <ul className="policy-list">
            <li>Full name</li>
            <li>Mobile number</li>
            <li>Email address</li>
            <li>Billing and shipping address</li>
            <li>Order and purchase details</li>
            <li>Payment transaction details and status</li>
            <li>Information voluntarily submitted through contact forms.</li>
          </ul>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">2. How We Use Your Information</h2>
          <p>We use the collected information for the following purposes:</p>
          <ul className="policy-list">
            <li>To process and deliver customer orders.</li>
            <li>To verify customer details.</li>
            <li>To communicate order confirmations and shipping updates.</li>
            <li>To process payments and refunds.</li>
            <li>To respond to customer queries and complaints.</li>
            <li>To improve our website and customer experience.</li>
            <li>To prevent fraudulent transactions and unauthorized activities.</li>
            <li>To comply with applicable legal and regulatory requirements.</li>
          </ul>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">3. Payment Information</h2>
          <p>
            AGAMAGIL may use third-party payment gateway providers, including Razorpay, to
            process online payments.
          </p>
          <p>
            Customers can make payments using the payment methods supported by the payment
            gateway.
          </p>
          <p>
            We do not store customers&apos; complete debit card, credit card, UPI PIN, or
            banking passwords on our website. Payment information is handled by the
            payment gateway according to its security practices and applicable
            requirements.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">4. Sharing of Information</h2>
          <p>
            We do not sell, rent, or trade customers&apos; personal information to third
            parties.
          </p>
          <p>
            However, information may be shared with trusted service providers when
            necessary, including:
          </p>
          <ul className="policy-list">
            <li>Payment gateway providers.</li>
            <li>Courier and logistics partners.</li>
            <li>Website hosting and technical service providers.</li>
            <li>Government authorities when legally required.</li>
          </ul>
          <p>
            Such information is shared only for legitimate business and legal purposes.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">5. Cookies</h2>
          <p>
            Our website may use cookies and similar technologies to improve website
            functionality, remember customer preferences, and understand website usage.
          </p>
          <p>
            Customers can manage or disable cookies through their browser settings. Some
            website features may not function properly if cookies are disabled.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">6. Data Security</h2>
          <p>
            We take reasonable technical and organizational measures to protect customer
            information against unauthorized access, disclosure, alteration, or misuse.
          </p>
          <p>
            However, no online transmission or electronic storage method can be guaranteed
            to be completely secure.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">7. Third-Party Links</h2>
          <p>
            Our website may contain links to third-party websites or payment services.
            AGAMAGIL is not responsible for the privacy practices or content of external
            websites.
          </p>
          <p>
            Customers are encouraged to review the privacy policies of those websites.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">8. Customer Rights</h2>
          <p>Customers may contact us to:</p>
          <ul className="policy-list">
            <li>Request access to their personal information.</li>
            <li>Request correction of inaccurate information.</li>
            <li>
              Request deletion of personal information, subject to applicable legal and
              record-retention requirements.
            </li>
            <li>Withdraw consent where applicable.</li>
            <li>
              Raise concerns regarding the processing of their personal information.
            </li>
          </ul>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">9. Children&apos;s Privacy</h2>
          <p>
            Our website is not intended to knowingly collect personal information from
            children without appropriate consent from a parent or legal guardian.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">10. Changes to This Privacy Policy</h2>
          <p>
            AGAMAGIL reserves the right to update or modify this Privacy Policy whenever
            necessary. Any changes will be published on this page with an updated revision
            date.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">11. Contact Us</h2>
          <p>For privacy-related questions or requests, please contact:</p>
          <PolicyContactBlock />
          <p className="policy-closing-note">
            By using our website, you acknowledge that you have read and understood this
            Privacy Policy.
          </p>
          </section>
        </Reveal>
      </div>
    </>
  );
}

function RefundReturnPolicyContent() {
  const { contact } = siteConfig;
  return (
    <>
      <div className="policy-intro">
        <p>
          At AGAMAGIL, we aim to provide customers with a smooth and satisfactory shopping
          experience. This Refund and Return Policy explains the conditions for order
          cancellations, product returns, replacements, and refunds.
        </p>
      </div>

      <div className="policy-sections">
        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">1. Order Cancellation</h2>
          <p>
            Customers may request cancellation of an order before it has been dispatched.
          </p>
          <p>
            Once an order has been shipped or handed over to the courier partner,
            cancellation may not be possible.
          </p>
          <p>To request cancellation, customers should contact us immediately:</p>
          <dl className="policy-contact-box">
            <div>
              <dt>Email</dt>
              <dd>
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>
                <a href={`tel:${contact.phoneHref}`} className="tabular-nums">
                  {contact.phone}
                </a>
              </dd>
            </div>
          </dl>
          <p>
            Cancellation requests will be reviewed based on the current order status.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">2. Return Eligibility</h2>
          <p>
            Customers may request a return or replacement in the following circumstances:
          </p>
          <ul className="policy-list">
            <li>The product received is damaged.</li>
            <li>The product received is defective or not functioning as described.</li>
            <li>The wrong product has been delivered.</li>
            <li>
              The product is significantly different from the description provided on our
              website.
            </li>
          </ul>
          <p>Customers should notify us within 7 days of receiving the product.</p>
          <p>
            Products must be returned with their original packaging, accessories, tags,
            and invoice wherever applicable.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">3. Non-Returnable Products</h2>
          <p>
            The following items may not be eligible for return unless they are defective,
            damaged, incorrect, or otherwise covered by applicable consumer protection
            laws:
          </p>
          <ul className="policy-list">
            <li>Products damaged due to customer misuse.</li>
            <li>
              Products without their original packaging, where packaging is necessary for
              verification.
            </li>
            <li>Products showing signs of unauthorized modification.</li>
            <li>Products specifically identified as non-returnable on the product page.</li>
          </ul>
          <p>
            This policy does not affect any mandatory rights available to customers under
            applicable Indian consumer protection laws.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">4. How to Request a Return</h2>
          <p>
            Customers who wish to request a return or replacement should follow these
            steps:
          </p>
          <ol className="policy-ordered-list">
            <li>Contact our customer support team through email or phone.</li>
            <li>Provide your order number and registered mobile number.</li>
            <li>Explain the reason for the return.</li>
            <li>
              Share photographs or videos of the damaged, defective, or incorrect product,
              if applicable.
            </li>
            <li>Our team will review the request and provide further instructions.</li>
          </ol>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">5. Refund Process</h2>
          <p>
            Once a return or cancellation request is approved, the refund will be
            initiated through the original payment method wherever supported and
            appropriate.
          </p>
          <p>
            Refund processing time may depend on the payment gateway, bank, or financial
            institution.
          </p>
          <p>
            In general, refunds may take 5–10 business days after approval and initiation.
            Actual credit time may vary.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">6. Refund for Failed Transactions</h2>
          <p>
            If a payment amount is debited from your bank account but the order is not
            successfully confirmed, customers should contact us with the transaction
            reference number.
          </p>
          <p>
            We will verify the payment status with the payment gateway and initiate the
            appropriate refund or resolution where applicable.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">7. Replacement Policy</h2>
          <p>
            If a product is delivered damaged, defective, or incorrect, AGAMAGIL may offer
            a replacement or refund after verification.
          </p>
          <p>
            Replacement availability will depend on stock availability and the nature of
            the issue.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">8. Shipping Charges</h2>
          <p>
            Original shipping charges may not be refundable for customer-initiated returns
            unless the return is due to an incorrect, defective, or damaged product, or
            otherwise required by applicable law.
          </p>
          <p>
            Where a return is approved because of an error attributable to AGAMAGIL,
            applicable return shipping costs will be handled by us.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">9. Refund Status and Support</h2>
          <p>
            Customers can contact our support team for updates regarding return requests
            and refunds.
          </p>
          <PolicyContactBlock />
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">10. Policy Updates</h2>
          <p>
            AGAMAGIL reserves the right to update this policy from time to time. Changes
            will be published on this page.
          </p>
          <p className="policy-closing-note">
            By placing an order on our website, customers acknowledge that they have read
            this Refund and Return Policy.
          </p>
          </section>
        </Reveal>
      </div>
    </>
  );
}

function TermsConditionsContent() {
  return (
    <>
      <div className="policy-intro">
        <p>
          Welcome to AGAMAGIL. These Terms and Conditions govern your access to and use of
          our website,{' '}
          <a
            href={siteConfig.contact.website}
            target="_blank"
            rel="noopener noreferrer"
            className="policy-inline-link"
          >
            https://agamagil.com
          </a>
          , and the purchase of products through our online store.
        </p>
        <p>
          By accessing our website or placing an order, you agree to comply with the
          following Terms and Conditions.
        </p>
      </div>

      <div className="policy-sections">
        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">1. General Information</h2>
          <p>
            AGAMAGIL operates an online shopping platform offering physical products to
            customers.
          </p>
          <p>
            For any questions regarding our website, products, orders, or services,
            customers can contact us using the details provided below.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">2. Website Usage</h2>
          <p>By using this website, you agree:</p>
          <ul className="policy-list">
            <li>To provide accurate and complete information when placing an order.</li>
            <li>Not to use the website for unlawful activities.</li>
            <li>Not to attempt unauthorized access to the website or its systems.</li>
            <li>Not to misuse website content, features, or services.</li>
            <li>
              To maintain the confidentiality of your account credentials, where
              applicable.
            </li>
          </ul>
          <p>
            AGAMAGIL reserves the right to restrict access to users who violate these
            conditions or applicable laws.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">3. Product Information</h2>
          <p>
            We make reasonable efforts to ensure that product descriptions, images,
            prices, and other details displayed on our website are accurate.
          </p>
          <p>
            However, minor variations in product appearance, colour, packaging, or
            presentation may occur.
          </p>
          <p>
            Customers are advised to review product information carefully before placing
            an order.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">4. Pricing and Payment</h2>
          <p>
            All product prices displayed on our website are in Indian Rupees (INR), unless
            otherwise stated.
          </p>
          <p>
            Applicable taxes, delivery charges, and other fees will be displayed during
            checkout wherever applicable.
          </p>
          <p>
            We accept online payments through supported payment methods, including those
            made available by our payment gateway partner Razorpay.
          </p>
          <p>
            AGAMAGIL does not request customers to share their UPI PIN, OTP, card PIN, or
            banking passwords with our customer support team.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">5. Order Confirmation</h2>
          <p>
            After placing an order, customers may receive an order confirmation through
            the contact information provided during checkout.
          </p>
          <p>
            Order acceptance is subject to product availability, successful payment
            verification where applicable, and order validation.
          </p>
          <p>
            AGAMAGIL reserves the right to cancel an order in cases of stock
            unavailability, incorrect pricing, suspected fraudulent activity, or other
            legitimate reasons. Any applicable refund will be processed according to our{' '}
            <Link to="/return-refund-policy" className="policy-inline-link">
              Refund and Return Policy
            </Link>
            .
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">6. Shipping and Delivery</h2>
          <p>
            Orders will be shipped to the delivery address provided by the customer.
          </p>
          <p>
            Delivery timelines may vary depending on the customer&apos;s location, product
            availability, courier service, weather conditions, and other logistical
            factors.
          </p>
          <p>
            Customers are responsible for providing accurate shipping information.
          </p>
          <p>
            AGAMAGIL is not responsible for delivery delays caused by incorrect customer
            details or circumstances beyond our reasonable control. This does not affect
            any rights available under applicable consumer protection laws.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">
            7. Cancellation, Returns and Refunds
          </h2>
          <p>
            Order cancellations, product returns, replacements, and refunds are governed
            by our{' '}
            <Link to="/return-refund-policy" className="policy-inline-link">
              Refund and Return Policy
            </Link>
            .
          </p>
          <p>
            Customers are requested to review that policy before making a purchase.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">8. Intellectual Property</h2>
          <p>
            All website content, including text, images, logos, graphics, design elements,
            and other materials, belongs to AGAMAGIL or its respective licensors unless
            otherwise stated.
          </p>
          <p>
            Unauthorized copying, reproduction, distribution, or commercial use of website
            content is prohibited without prior written permission.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">9. Limitation of Liability</h2>
          <p>
            AGAMAGIL will make reasonable efforts to maintain website availability and
            provide accurate product information.
          </p>
          <p>
            To the extent permitted by applicable law, AGAMAGIL shall not be liable for
            indirect or incidental losses arising from temporary website interruptions or
            circumstances beyond our reasonable control.
          </p>
          <p>
            Nothing in these Terms excludes liability that cannot legally be excluded
            under applicable Indian law.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">10. Third-Party Services</h2>
          <p>
            Our website may use third-party services, including payment gateways, courier
            partners, and hosting providers.
          </p>
          <p>
            The use of these services may also be governed by the respective third-party
            terms and policies.
          </p>
          <p>
            AGAMAGIL is not responsible for the independent policies of third-party
            providers.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">11. Privacy</h2>
          <p>
            Customer information is collected and processed in accordance with our{' '}
            <Link to="/privacy-policy" className="policy-inline-link">
              Privacy Policy
            </Link>
            .
          </p>
          <p>
            By using our website, you acknowledge that you have reviewed our Privacy
            Policy.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">12. Changes to Terms and Conditions</h2>
          <p>
            AGAMAGIL reserves the right to modify these Terms and Conditions when
            necessary.
          </p>
          <p>
            Updated terms will be published on this website. Continued use of the website
            after such updates constitutes acceptance of the revised terms to the extent
            permitted by law.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">13. Governing Law and Jurisdiction</h2>
          <p>These Terms and Conditions shall be governed by the laws of India.</p>
          <p>
            Any disputes shall be subject to the jurisdiction of the competent courts in
            the appropriate jurisdiction in India, without affecting any statutory rights
            available to consumers.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">14. Contact Information</h2>
          <p>
            For questions, complaints, or support regarding these Terms and Conditions,
            please contact:
          </p>
          <PolicyContactBlock />
          <p className="policy-closing-note">
            By accessing or purchasing products through our website, you acknowledge that
            you have read and agreed to these Terms and Conditions.
          </p>
          </section>
        </Reveal>
      </div>
    </>
  );
}

function ShippingPolicyContent() {
  return (
    <>
      <div className="policy-intro">
        <p>
          This page outlines the general shipping and delivery terms applicable to orders
          placed on AGAMAGIL.
        </p>
      </div>

      <div className="policy-sections">
        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">1. Delivery Address & Accuracy</h2>
          <p>
            Orders are shipped to the delivery address provided by the customer during
            checkout. Customers are responsible for providing accurate shipping details
            and reachable contact information.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">2. Delivery Timelines</h2>
          <p>
            Delivery timelines may vary depending on the customer&apos;s location, product
            availability, courier service, weather conditions, and other logistical
            factors.
          </p>
          <p>
            AGAMAGIL is not responsible for delivery delays caused by incorrect customer
            details or circumstances beyond our reasonable control. This does not affect
            any rights available under applicable consumer protection laws.
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">3. Shipping Charges</h2>
          <p>
            Applicable delivery charges are displayed during checkout wherever applicable.
            For return shipping eligibility on damaged, defective, or incorrect items,
            please review our{' '}
            <Link to="/return-refund-policy" className="policy-inline-link">
              Refund and Return Policy
            </Link>
            .
          </p>
          </section>
        </Reveal>

        <Reveal>
          <section className="policy-section">
          <h2 className="policy-section__heading">4. Shipping Support</h2>
          <p>For questions regarding dispatch or delivery status, please contact:</p>
          <PolicyContactBlock />
          </section>
        </Reveal>
      </div>
    </>
  );
}

const POLICY_META = {
  privacy: {
    title: 'Privacy Policy',
    updated: LAST_UPDATED,
    render: PrivacyPolicyContent,
  },
  returns: {
    title: 'Refund and Return Policy',
    updated: LAST_UPDATED,
    render: RefundReturnPolicyContent,
  },
  terms: {
    title: 'Terms and Conditions',
    updated: LAST_UPDATED,
    render: TermsConditionsContent,
  },
  shipping: {
    title: 'Shipping Policy',
    updated: LAST_UPDATED,
    render: ShippingPolicyContent,
  },
};

export default function PolicyPage({ type = 'privacy' }) {
  const meta = POLICY_META[type] || POLICY_META.privacy;
  const ContentComponent = meta.render;

  return (
    <div className="page-enter">
      <section className="section support-page">
        <div className="container-narrow">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-current">{meta.title}</span>
          </nav>

          <span className="eyebrow">Legal</span>
          <h1 className="support-page__title">{meta.title}</h1>
          <p className="policy-updated">Last Updated: {meta.updated}</p>

          <article className="policy-card">
            <ContentComponent />
          </article>

          <div className="support-page__cta">
            <Link to="/shop" className="text-link">
              Return to Shop
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

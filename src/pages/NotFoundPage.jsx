import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="section page-enter">
      <div className="container-narrow" style={{ textAlign: 'center', paddingBlock: '3rem' }}>
        <span className="eyebrow">Page Not Found</span>
        <h1 className="section-title" style={{ marginTop: '0.5rem' }}>
          This page could not be found.
        </h1>
        <p style={{ margin: '1rem auto 2rem', maxWidth: '42ch' }}>
          The link you followed may be outdated. Return home or browse our pantry
          collection in the shop.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
          <Link to="/shop" className="btn btn-secondary">
            Visit Shop
          </Link>
        </div>
      </div>
    </section>
  );
}

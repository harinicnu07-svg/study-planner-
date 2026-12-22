import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <main className="full-page-loader">
      <div className="card" style={{ maxWidth: '28rem', textAlign: 'center', padding: '2.5rem' }}>
        <p className="mono-num" style={{ color: 'var(--brand-600)', fontWeight: 700, fontSize: '0.88rem', letterSpacing: '0.08em' }}>
          ARCHIVE 404
        </p>
        <h1 style={{ fontSize: '1.6rem', marginTop: '0.4rem', marginBottom: '0.6rem', color: 'var(--brand-600)' }}>
          Entry Not Found
        </h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          The requested ledger page does not exist or may have been moved.
        </p>
        <Link to="/dashboard" className="btn btn--primary">
          Return to Dashboard
        </Link>
      </div>
    </main>
  );
}

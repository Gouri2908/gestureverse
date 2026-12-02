import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="bg-aurora grid min-h-dvh place-items-center px-5 text-center">
      <div>
        <p className="font-display text-7xl font-bold text-gradient">404</p>
        <p className="mt-3 text-muted">This canvas doesn’t exist (yet).</p>
        <Link to="/" className="btn-primary mt-8">Back home</Link>
      </div>
    </div>
  );
}

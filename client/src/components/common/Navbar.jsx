import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navLinks = [
  { label: 'Home',       to: '/' },
  { label: 'Services',   to: '/#services' },
  { label: 'Doctors',    to: '/#doctors' },
  { label: 'About',      to: '/#about' },
  { label: 'Contact',    to: '/#contact' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-white shadow-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">K</span>
          </div>
          <span className="font-display font-bold text-xl text-primary">KavithaH</span>
          <span className="hidden sm:block text-gray-500 text-sm font-medium">Hospitals</span>
        </Link>

        {/* Nav links */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} className="text-sm font-medium text-gray-600 hover:text-primary transition-colors">
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Auth buttons */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <button onClick={() => navigate('/dashboard')} className="btn-outline text-sm py-2 px-4">
                Dashboard
              </button>
              <button onClick={logout} className="text-sm text-gray-500 hover:text-red-500 transition-colors">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login"    className="text-sm font-medium text-gray-600 hover:text-primary">Login</Link>
              <Link to="/register" className="btn-primary text-sm py-2 px-5">Book Appointment</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

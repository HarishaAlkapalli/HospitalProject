import { useAuth } from '../../context/AuthContext';

export default function DashboardNav({ onMenuClick }) {
  const { user } = useAuth();

  return (
    <header className="bg-white shadow-nav px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="md:hidden p-2 rounded-lg hover:bg-gray-100">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <h1 className="text-lg font-semibold text-gray-800">
          KavithaH Hospital Management System
        </h1>
      </div>
      <div className="flex items-center gap-3 text-sm text-gray-600">
        <span>Welcome, <strong>{user?.name}</strong></span>
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}

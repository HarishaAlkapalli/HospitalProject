import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { label: 'Dashboard',    to: '/dashboard',              icon: '🏠', roles: ['admin','doctor','receptionist','nurse','patient','pharmacist','lab_technician'] },
  { label: 'Patients',     to: '/dashboard/patients',     icon: '👥', roles: ['admin','doctor','receptionist','nurse'] },
  { label: 'Doctors',      to: '/dashboard/doctors',      icon: '👨‍⚕️', roles: ['admin','receptionist'] },
  { label: 'Appointments', to: '/dashboard/appointments', icon: '📅', roles: ['admin','doctor','receptionist','patient'] },
  { label: 'OPD',          to: '/dashboard/opd',          icon: '🏥', roles: ['admin','doctor','receptionist','nurse'] },
  { label: 'IPD',          to: '/dashboard/ipd',          icon: '🛏️',  roles: ['admin','doctor','receptionist','nurse'] },
  { label: 'Billing',      to: '/dashboard/billing',      icon: '💰', roles: ['admin','receptionist','patient'] },
  { label: 'Pharmacy',     to: '/dashboard/pharmacy',     icon: '💊', roles: ['admin','pharmacist'] },
  { label: 'Laboratory',   to: '/dashboard/lab',          icon: '🔬', roles: ['admin','lab_technician','doctor'] },
  { label: 'Admin',        to: '/dashboard/admin',        icon: '⚙️',  roles: ['admin'] },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const visible = navItems.filter(item => !item.roles || item.roles.includes(user?.role));

  return (
    <>
      {/* Mobile overlay */}
      {open && <div className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden" onClick={onClose} />}

      <aside className={`fixed md:static inset-y-0 left-0 z-30 w-64 bg-gray-900 text-white flex flex-col
        transform transition-transform duration-200 ease-in-out
        ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-800">
          <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold">K</span>
          </div>
          <div>
            <p className="font-display font-bold text-white leading-tight">KavithaH</p>
            <p className="text-xs text-gray-400">Hospitals</p>
          </div>
        </div>

        {/* User chip */}
        <div className="px-4 py-3 border-b border-gray-800">
          <div className="bg-gray-800 rounded-lg px-3 py-2">
            <p className="text-sm font-medium truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 capitalize">{user?.role?.replace('_', ' ')}</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {visible.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${isActive ? 'bg-primary text-white' : 'text-gray-300 hover:bg-gray-800 hover:text-white'}`
              }
            >
              <span>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-4 pb-5">
          <button
            onClick={() => { logout(); navigate('/'); }}
            className="w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-400 hover:bg-red-900 hover:text-red-200 transition-colors"
          >
            <span>🚪</span> Logout
          </button>
        </div>
      </aside>
    </>
  );
}


import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

export default function DashboardHome() {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    try {
      setError('');
      const { data } = await api.get('/patients/me/dashboard');
      setDashboard(data);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load dashboard'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role === 'patient') {
      fetchDashboard();
    } else {
      setLoading(false);
    }
  }, [user, fetchDashboard]);

  if (loading) {
    return <div className="card">Loading dashboard...</div>;
  }

  if (user?.role !== 'patient') {
    return (
      <div className="card">
        Welcome to the KavithaH Hospitals dashboard.
      </div>
    );
  }

  const stats = dashboard?.stats || {};
  const patient = dashboard?.patient || {};

  const cards = [
    {
      label: 'Total Appointments',
      value: stats.totalAppointments ?? 0,
      icon: '📅',
      color: 'text-blue-600'
    },
    {
      label: 'Upcoming Appointments',
      value: stats.upcomingAppointments ?? 0,
      icon: '🗓️',
      color: 'text-green-600'
    },
    {
      label: 'Completed Appointments',
      value: stats.completedAppointments ?? 0,
      icon: '🏥',
      color: 'text-purple-600'
    },
    {
      label: 'Pending Bills',
      value: stats.pendingBills ?? 0,
      icon: '💰',
      color: 'text-red-600'
    }
  ];

  return (
    <div className="space-y-6">

      {/* Welcome section */}
      <div className="bg-accent rounded-2xl p-6 text-white">
        <h1 className="text-2xl font-bold">
          My Health Portal
        </h1>

        <p className="mt-2">
          Welcome back, <strong>{user?.name}</strong>!
          KavithaH Hospitals, Karimnagar.
        </p>

        {patient.patientId && (
          <p className="text-sm mt-2">
            Patient ID: {patient.patientId}
          </p>
        )}
      </div>

      {error && (
        <div className="card text-red-600">
          {error}
        </div>
      )}

      {/* Dashboard statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(card => (
          <div
            key={card.label}
            className="card flex items-center gap-4"
          >
            <span className="text-3xl">
              {card.icon}
            </span>

            <div>
              <p className={`text-2xl font-bold ${card.color}`}>
                {card.value}
              </p>

              <p className="text-xs text-gray-500">
                {card.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Pending payment */}
      <div className="card">
        <h2 className="font-semibold text-gray-800">
          Pending Payment Amount
        </h2>

        <p className="text-2xl font-bold text-red-600 mt-2">
          ₹{(stats.pendingAmount ?? 0).toLocaleString('en-IN')}
        </p>
      </div>

      {/* Medical information */}
      <section className="card">
        <h2 className="text-lg font-semibold mb-4">
          My Medical Information
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

          <div className="bg-blue-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">
              Blood Group
            </p>
            <p className="text-lg font-bold text-blue-700 mt-1">
              {patient.bloodGroup || 'Not provided'}
            </p>
          </div>

          <div className="bg-purple-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">
              Allergies
            </p>
            <p className="text-lg font-semibold text-purple-700 mt-1">
              {patient.allergies?.length
                ? patient.allergies.join(', ')
                : 'None recorded'}
            </p>
          </div>

          <div className="bg-green-50 rounded-xl p-4">
            <p className="text-sm text-gray-500">
              Chronic Diseases
            </p>
            <p className="text-lg font-semibold text-green-700 mt-1">
              {patient.chronicDisease?.length
                ? patient.chronicDisease.join(', ')
                : 'None recorded'}
            </p>
          </div>

        </div>

        <h3 className="font-semibold text-gray-800 mb-3">
          Medical History
        </h3>

        {!patient.medicalHistory?.length ? (
          <p className="text-sm text-gray-500">
            No medical history has been added to your patient record yet.
          </p>
        ) : (
          <div className="space-y-3">
            {patient.medicalHistory.map((entry, index) => (
              <div
                key={entry._id || index}
                className="border rounded-xl p-4 text-sm"
              >
                <p className="font-semibold text-gray-800">
                  {entry.diagnosis || 'Diagnosis not specified'}
                </p>

                <p className="text-gray-600 mt-1">
                  {entry.treatment || 'Treatment details not added'}
                </p>

                <p className="text-xs text-gray-500 mt-2">
                  {entry.date
                    ? new Date(entry.date).toLocaleDateString('en-IN')
                    : 'Date not specified'}

                  {entry.doctor?.user?.name
                    ? ` · Dr. ${entry.doctor.user.name}`
                    : ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}


import { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function PatientAppointments() { const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  // Fetch logged-in patient's appointments
  const fetchAppointments = useCallback(async () => {
    try {
      setError('');

      const { data } = await api.get('/appointments/mine');

      setAppointments(data.appointments || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to load appointments.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // Cancel appointment
  const cancelAppointment = async () => {
    if (!selectedAppointment) return;

    try {
      setCancelling(true);

      const { data } = await api.delete(
        `/appointments/${selectedAppointment._id}`
      );

      toast.success(data.message || 'Appointment cancelled successfully.');

      setSelectedAppointment(null);

      await fetchAppointments();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
        'Unable to cancel appointment.'
      );
    } finally {
      setCancelling(false);
    }
  };

  // Filter appointments
  const filteredAppointments = appointments.filter(item => {
    if (filter === 'All') return true;
    if (filter === 'Upcoming') {
      return ['Pending', 'Confirmed'].includes(item.status);
    }
    return item.status === filter;
  });

  const getStatusStyle = status => {
    switch (status) {
      case 'Confirmed':
        return 'bg-green-100 text-green-700';

      case 'Pending':
        return 'bg-yellow-100 text-yellow-700';

      case 'Completed':
        return 'bg-blue-100 text-blue-700';

      case 'Cancelled':
        return 'bg-red-100 text-red-700';

      case 'No-Show':
        return 'bg-gray-100 text-gray-700';

      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const formatDate = date => {
    return new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const filters = [
    'All',
    'Upcoming',
    'Completed',
    'Cancelled'
  ];

  if (loading) {
    return (
      <div className="card text-center py-10">
        Loading your appointments...
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Page heading */}
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            My Appointments
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            View and manage all your hospital appointments.
          </p>
        </div>

        <div className="flex gap-2">
          <button onClick={() => navigate('/doctors')} className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 text-sm font-semibold">+ Book Appointment</button>
          <button onClick={fetchAppointments} className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm">↻ Refresh</button>
        </div>
      </div>

      {/* Appointment summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">

        {[
          {
            label: 'Total',
            value: appointments.length,
            color: 'text-blue-600'
          },
          {
            label: 'Upcoming',
            value: appointments.filter(a =>
              ['Pending', 'Confirmed'].includes(a.status)
            ).length,
            color: 'text-green-600'
          },
          {
            label: 'Completed',
            value: appointments.filter(a =>
              a.status === 'Completed'
            ).length,
            color: 'text-purple-600'
          },
          {
            label: 'Cancelled',
            value: appointments.filter(a =>
              a.status === 'Cancelled'
            ).length,
            color: 'text-red-600'
          }
        ].map(item => (
          <div key={item.label} className="card">
            <p className={`text-2xl font-bold ${item.color}`}>
              {item.value}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {item.label} Appointments
            </p>
          </div>
        ))}

      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-wrap gap-2">
          {filters.map(item => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                filter === item
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="card text-red-600">
          {error}
          <button
            onClick={fetchAppointments}
            className="ml-2 underline font-semibold"
          >
            Try again
          </button>
        </div>
      )}

      {/* Appointment records */}
      {!error && filteredAppointments.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">📅</div>

          <h2 className="text-lg font-semibold text-gray-800">
            No {filter === 'All' ? '' : filter.toLowerCase()} appointments found
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Your appointment records will appear here after booking.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map(item => (
            <article
              key={item._id}
              className="card border border-gray-100"
            >

              {/* Doctor information */}
              <div className="flex flex-wrap justify-between items-start gap-3">

                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    {item.doctor?.user?.name
                      ? `Dr. ${item.doctor.user.name}`
                      : 'Doctor details unavailable'}
                  </h2>

                  <p className="text-sm text-blue-600 mt-1">
                    {item.department?.name ||
                      item.doctor?.department?.name ||
                      item.doctor?.specialization ||
                      'Department not available'}
                  </p>
                </div>

                <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${getStatusStyle(item.status)}`}>
                  {item.status}
                </span>

              </div>

              {/* Appointment details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-5 text-sm">

                <div>
                  <p className="text-gray-500">Appointment ID</p>
                  <p className="font-semibold mt-1">
                    {item.appointmentId || item._id}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Appointment Date</p>
                  <p className="font-semibold mt-1">
                    {formatDate(item.date)}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Time Slot</p>
                  <p className="font-semibold mt-1">
                    {item.timeSlot}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Appointment Type</p>
                  <p className="font-semibold mt-1">
                    {item.type || 'OPD'}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Consultation Fee</p>
                  <p className="font-semibold mt-1">
                    ₹{item.fee ?? 0}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Payment Status</p>
                  <p className="font-semibold mt-1">
                    {item.paymentStatus || 'Pending'}
                  </p>
                </div>

              </div>

              {item.symptoms && (
                <div className="mt-4 text-sm">
                  <p className="text-gray-500">Reason for Visit</p>
                  <p className="mt-1">{item.symptoms}</p>
                </div>
              )}

              {/* Cancel button */}
              {['Pending', 'Confirmed'].includes(item.status) && (
                <div className="mt-5 pt-4 border-t flex justify-end">
                  <button
                    onClick={() => setSelectedAppointment(item)}
                    className="px-4 py-2 rounded-lg border border-red-500 text-red-600 text-sm font-semibold hover:bg-red-50"
                  >
                    Cancel Appointment
                  </button>
                </div>
              )}

            </article>
          ))}
        </div>
      )}

      {/* Cancellation confirmation popup */}
      {selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

          <div className="bg-white rounded-2xl shadow-xl p-6 w-full max-w-md">

            <div className="text-center">
              <div className="text-4xl mb-3">⚠️</div>

              <h2 className="text-xl font-bold text-gray-800">
                Cancel Appointment?
              </h2>

              <p className="text-sm text-gray-500 mt-3">
                Are you sure you want to cancel your appointment with
                {' '}
                <strong>
                  Dr. {selectedAppointment.doctor?.user?.name || 'Doctor'}
                </strong>
                {' '}on{' '}
                <strong>
                  {formatDate(selectedAppointment.date)}
                </strong>?
              </p>
            </div>

            <div className="flex gap-3 mt-6">

              <button
                onClick={() => setSelectedAppointment(null)}
                disabled={cancelling}
                className="flex-1 px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-100"
              >
                Go Back
              </button>

              <button
                onClick={cancelAppointment}
                disabled={cancelling}
                className="flex-1 px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              >
                {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
              </button>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}

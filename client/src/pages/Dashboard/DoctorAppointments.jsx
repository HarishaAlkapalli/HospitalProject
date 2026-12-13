
import { useCallback, useEffect, useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [completingId, setCompletingId] = useState(null);
  const [filter, setFilter] = useState('All');

  // Fetch appointments belonging to the logged-in doctor
  const fetchAppointments = useCallback(async () => {
    try {
      const { data } = await api.get('/appointments/doctor/mine');
      setAppointments(data.appointments || []);
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Unable to load appointments.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  // Mark appointment as completed
  const completeAppointment = async (appointment) => {
    const patientName =
      appointment.patient?.user?.name || 'this patient';

    const confirmed = window.confirm(
      `Have you completed the check-up for ${patientName}?`
    );

    if (!confirmed) return;

    try {
      setCompletingId(appointment._id);

      const { data } = await api.patch(
        `/appointments/${appointment._id}/complete`
      );

      toast.success(
        data.message || 'Appointment completed successfully.'
      );

      await fetchAppointments();
    } catch (err) {
      toast.error(
        err.response?.data?.message || 'Unable to complete appointment.'
      );
    } finally {
      setCompletingId(null);
    }
  };

  // Status colors
  const getStatusStyle = (status) => {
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

  // Format date
  const formatDate = (date) =>
    new Date(date).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });

  // Filter appointments
  const filteredAppointments = appointments.filter((item) => {
    if (filter === 'All') return true;
    if (filter === 'Upcoming') {
      return ['Pending', 'Confirmed'].includes(item.status);
    }
    return item.status === filter;
  });

  const filters = ['All', 'Upcoming', 'Completed', 'Cancelled'];

  if (loading) {
    return (
      <div className="card text-center py-10">
        Loading doctor appointments...
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Heading */}
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Doctor Appointments
          </h1>

          <p className="text-sm text-gray-500 mt-1">
            View patients and update check-up status.
          </p>
        </div>

        <button
          onClick={fetchAppointments}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm"
        >
          ↻ Refresh
        </button>
      </div>

      {/* Summary */}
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
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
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

      {/* Appointment list */}
      {filteredAppointments.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-5xl mb-4">📅</div>

          <h2 className="text-lg font-semibold text-gray-800">
            No {filter === 'All' ? '' : filter.toLowerCase()} appointments
          </h2>

          <p className="text-sm text-gray-500 mt-2">
            Patient appointments will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredAppointments.map(item => (
            <article
              key={item._id}
              className="card border border-gray-100"
            >
              {/* Patient information */}
              <div className="flex flex-wrap justify-between items-start gap-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-800">
                    {item.patient?.user?.name || 'Patient details unavailable'}
                  </h2>

                  <p className="text-sm text-gray-500 mt-1">
                    {item.patient?.patientId || 'Patient'}
                  </p>
                </div>

                <span
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full ${getStatusStyle(item.status)}`}
                >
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
                  <p className="text-gray-500">Date</p>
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

                {item.patient?.user?.email && (
                  <div>
                    <p className="text-gray-500">Patient Email</p>
                    <p className="font-semibold mt-1 break-all">
                      {item.patient.user.email}
                    </p>
                  </div>
                )}

                {item.patient?.user?.phone && (
                  <div>
                    <p className="text-gray-500">Patient Phone</p>
                    <p className="font-semibold mt-1">
                      {item.patient.user.phone}
                    </p>
                  </div>
                )}
              </div>

              {/* Symptoms */}
              {item.symptoms && (
                <div className="mt-4 text-sm">
                  <p className="text-gray-500">Reason for Visit</p>
                  <p className="mt-1">{item.symptoms}</p>
                </div>
              )}

            {/* Complete button */}
{!['Completed', 'Cancelled', 'No-Show'].includes(item.status) && (
  <div className="mt-5 pt-4 border-t flex justify-end">
    <button
      onClick={() => completeAppointment(item)}
      disabled={completingId === item._id}
      className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700 disabled:opacity-50"
    >
      {completingId === item._id
        ? 'Updating...'
        : '✓ Mark as Completed'}
    </button>
  </div>
)}

              {/* Completed information */}
              {item.status === 'Completed' && (
                <div className="mt-5 pt-4 border-t">
                  <span className="inline-flex items-center gap-2 text-green-700 font-semibold">
                    ✓ Check-up Completed
                  </span>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

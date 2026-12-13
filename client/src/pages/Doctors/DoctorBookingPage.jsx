import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const todayString = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

export default function DoctorBookingPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [date, setDate] = useState(todayString());
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api.get(`/doctors/${id}`)
      .then(({ data }) => { if (active) setDoctor(data.doctor); })
      .catch(err => { if (active) setError(err.response?.data?.message || 'Unable to load doctor profile.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const loadSlots = useCallback(async () => {
    if (!date) return;
    setSlotsLoading(true);
    setSelectedSlot('');
    try {
      const { data } = await api.get(`/appointments/availability/${id}`, { params: { date } });
      setSlots(data.slots || []);
    } catch (err) {
      setSlots([]);
      toast.error(err.response?.data?.message || 'Unable to load appointment slots.');
    } finally {
      setSlotsLoading(false);
    }
  }, [id, date]);

  useEffect(() => { loadSlots(); }, [loadSlots]);

  const handleBook = async e => {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: `/doctors/${id}` } });
      return;
    }
    if (user.role !== 'patient') {
      toast.error('Please sign in with a patient account to book.');
      return;
    }
    if (!selectedSlot) return toast.error('Please select an available time slot.');

    setBooking(true);
    try {
      const { data } = await api.post('/appointments', {
        doctorId: id, date, timeSlot: selectedSlot, symptoms
      });
      toast.success(`Appointment confirmed. ID: ${data.appointment.appointmentId}`);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed. Please select another slot.');
      await loadSlots();
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="card m-8">Loading doctor profile...</div>;
  if (error || !doctor) return <div className="card m-8 text-red-600">{error || 'Doctor not found.'}</div>;

  return (
    <section className="min-h-screen bg-surface py-10">
      <div className="max-w-5xl mx-auto px-4">
        <Link to={`/specialties/${encodeURIComponent(doctor.department?.name || doctor.specialization)}`} className="text-primary hover:underline">← Back to doctors</Link>

        <div className="card mt-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-5xl">🧑‍⚕️</div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">Dr. {doctor.user?.name}</h1>
              <p className="text-primary font-semibold">{doctor.specialization}</p>
              <p className="text-sm text-gray-600 mt-2">{doctor.department?.name} · {doctor.experience || 0} years experience</p>
              <p className="text-sm text-gray-600 mt-1">Qualification: {doctor.qualification?.join(', ') || 'Not updated'}</p>
              <p className="text-sm text-gray-600 mt-1">Consultation fee: ₹{doctor.consultationFee ?? 0}</p>
              <p className="text-sm text-gray-600 mt-3">{doctor.bio || 'Please contact the hospital for additional doctor information.'}</p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mt-6">
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Doctor's Weekly Schedule</h2>
            {doctor.availability?.length ? doctor.availability.map((item, index) => (
              <div key={`${item.day}-${index}`} className="flex justify-between border-b py-2 text-sm">
                <span>{item.day}</span><span>{item.startTime} – {item.endTime}</span>
              </div>
            )) : <p className="text-gray-500">Schedule not added yet.</p>}
            <p className="text-xs text-gray-500 mt-3">Appointments are arranged in 30-minute slots. The listed schedule is demo data and should be confirmed by hospital staff.</p>
          </div>

          <form className="card" onSubmit={handleBook}>
            <h2 className="text-xl font-bold mb-4">Book an Appointment</h2>
            <label className="block text-sm font-medium mb-2" htmlFor="appointment-date">Choose appointment date</label>
            <input id="appointment-date" type="date" min={todayString()} value={date} onChange={e => setDate(e.target.value)} className="input-field w-full" required />

            <div className="mt-5">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-semibold">Available time slots</h3>
                <span className="text-xs text-gray-500">Green = available · Grey = booked</span>
              </div>
              {slotsLoading ? <p className="text-sm text-gray-500">Checking slots...</p> : slots.length === 0 ? (
                <p className="text-sm text-gray-500">No slots for this date. Please choose another working day.</p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {slots.map(slot => (
                    <button
                      key={slot.timeSlot}
                      type="button"
                      disabled={!slot.available}
                      onClick={() => setSelectedSlot(slot.timeSlot)}
                      className={`rounded-lg border p-2 text-sm ${!slot.available ? 'bg-gray-100 text-gray-400 cursor-not-allowed line-through' : selectedSlot === slot.timeSlot ? 'bg-primary text-white border-primary' : 'bg-green-50 text-green-800 border-green-200 hover:bg-green-100'}`}
                    >
                      {slot.timeSlot} {!slot.available ? '· Booked' : ''}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <label className="block text-sm font-medium mt-5 mb-2" htmlFor="symptoms">Reason for visit (optional)</label>
            <textarea id="symptoms" rows="3" value={symptoms} onChange={e => setSymptoms(e.target.value)} className="input-field w-full" placeholder="Briefly describe your concern" />

            <button
              type="submit"
              disabled={booking || slotsLoading || (user?.role === 'patient' && !selectedSlot)}
              className="btn-primary w-full justify-center mt-5 disabled:opacity-50"
            >
              {booking ? 'Booking...' : user ? 'Confirm Appointment' : 'Login to Book Appointment'}
            </button>
            {!user && <p className="text-xs text-gray-500 mt-2">You can log in or register first. After signing in, return to this doctor's page, select a green time slot and confirm your appointment.</p>}
            {user?.role === 'patient' && !selectedSlot && <p className="text-xs text-amber-700 mt-2">Select one green available slot to enable appointment confirmation.</p>}
            <p className="text-xs text-gray-500 mt-3">The server checks the selected slot again at booking time to prevent two patients from booking the same doctor and time.</p>
          </form>
        </div>
      </div>
    </section>
  );
}

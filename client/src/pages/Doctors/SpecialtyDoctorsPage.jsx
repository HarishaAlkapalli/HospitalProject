import { useEffect, useState } from 'react';
import { Link, useParams, useLocation } from 'react-router-dom';
import api from '../../services/api';

export default function SpecialtyDoctorsPage() {
  const { specialty } = useParams();
  const location = useLocation();
  const departmentName = specialty ? decodeURIComponent(specialty) : '';
  const [query, setQuery] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function fetchDoctors() {
      setLoading(true); setError('');
      try {
        const params = {};
        if (departmentName) params.specialty = departmentName;
        if (query.trim()) params.search = query.trim();
        const { data } = await api.get('/doctors', { params });
        if (active) setDoctors(data.doctors || []);
      } catch (err) {
        if (active) setError(err.response?.data?.message || 'Unable to load doctors.');
      } finally { if (active) setLoading(false); }
    }
    fetchDoctors();
    return () => { active = false; };
  }, [departmentName, query, location.key]);

  return (
    <section className="min-h-screen bg-surface py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="text-primary font-medium hover:underline">← Back to Home</Link>
        <div className="mt-8 mb-8">
          <p className="text-sm text-primary font-semibold uppercase tracking-wide">KavithaH Hospitals</p>
          <h1 className="text-3xl font-bold text-gray-900 mt-2">{departmentName ? `${departmentName} Specialists` : 'Find a Doctor'}</h1>
          <p className="text-gray-500 mt-3">Search by doctor name, specialty, department or describe your symptoms/disease.</p>
        </div>
        <div className="card mb-8">
          <label className="block font-medium mb-2">Search doctors</label>
          <div className="flex gap-2">
            <span className="text-xl self-center">🔎</span>
            <input className="w-full border rounded-xl px-4 py-3" value={query} onChange={e => setQuery(e.target.value)} placeholder="Doctor name, specialization or disease (e.g. headache)" />
          </div>
        </div>
        {loading && <div className="card text-center py-12">Loading doctors...</div>}
        {error && <div className="card text-center text-red-600">{error}</div>}
        {!loading && !error && doctors.length === 0 && <div className="card text-center py-12">No matching doctors found. Try another name, specialty or symptom.</div>}
        {!loading && doctors.length > 0 && <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {doctors.map(doctor => <article key={doctor._id} className="card hover:shadow-lg">
            <div className="flex items-center gap-4">
              {doctor.user?.profileImage ? <img src={doctor.user.profileImage} alt="" className="w-20 h-20 rounded-full object-cover"/> : <div className="w-20 h-20 rounded-full bg-blue-100 flex items-center justify-center text-3xl">🧑‍⚕️</div>}
              <div><h2 className="font-bold text-lg">Dr. {doctor.user?.name || 'Doctor'}</h2><p className="text-primary text-sm">{doctor.specialization}</p><span className="text-xs text-green-700 font-semibold">Available for booking</span></div>
            </div>
            <div className="border-t mt-5 pt-4 space-y-2 text-sm">
              <p><strong>Department:</strong> {doctor.department?.name || doctor.specialization}</p>
              <p><strong>Qualification:</strong> {doctor.qualification?.join(', ') || 'Not updated'}</p>
              <p><strong>Experience:</strong> {doctor.experience || 0} years</p>
              <p><strong>Fee:</strong> ₹{doctor.consultationFee ?? 0}</p>
            </div>
            <Link to={`/doctors/${doctor._id}`} className="btn-primary block text-center mt-6">View Profile & Book Appointment</Link>
          </article>)}
        </div>}
      </div>
    </section>
  );
}

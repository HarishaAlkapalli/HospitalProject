// Hero section + placeholder sections for Phase 2 (full UI build)
import { Link } from 'react-router-dom';

export default function HomePage() {
  const specialties = ['Gynaecology', 'Cardiology', 'ENT', 'Dermatology', 'Neurology', 'Paediatrics', 'Oncology', 'Dentistry', 'Diagnostics', 'Blood Testing',
  'X-Ray',
  'Psychology'];

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary to-primary-dark text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1">
            <span className="inline-block bg-white bg-opacity-20 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
              🏥 Karimnagar's Premier Multispecialty Hospital
            </span>
            <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight mb-6">
              Your Health,<br />Our Priority
            </h1>
            <p className="text-lg text-blue-100 mb-8 max-w-lg">
              KavithaH Hospitals — world-class healthcare with compassionate care for every patient in Telangana.
            </p>
            <div className="flex flex-wrap gap-4">
              <a href="/register" className="bg-white text-primary font-semibold px-8 py-3 rounded-xl hover:bg-blue-50 transition-colors">
                Book Appointment
              </a>
              <a href="#services" className="border border-white text-white font-semibold px-8 py-3 rounded-xl hover:bg-white hover:bg-opacity-10 transition-colors">
                Our Services
              </a>
            </div>
            {/* Quick stats */}
            <div className="mt-12 flex flex-wrap gap-8">
              {[['50+', 'Expert Doctors'], ['15+', 'Specialties'], ['24/7', 'Emergency'], ['10K+', 'Patients Served']].map(([num, label]) => (
                <div key={label}>
                  <p className="text-3xl font-bold">{num}</p>
                  <p className="text-blue-200 text-sm">{label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="flex-1 flex justify-center">
            <div className="w-80 h-80 bg-white bg-opacity-10 rounded-3xl flex items-center justify-center text-9xl">
              🏥
            </div>
          </div>
        </div>
      </section>

      

       
      {/* Specialties */}
      <section id="services" className="py-20 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold text-gray-900">
              Our Specialties
            </h2>
            <p className="mt-3 text-gray-500">
              Expert care across 15+ medical departments
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {specialties.map((specialty) => (
              <Link
                key={specialty}
                to={`/specialties/${encodeURIComponent(specialty)}`}
                className="card text-center hover:shadow-lg hover:-translate-y-1 transition-all duration-200 cursor-pointer group"
              >
                <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">
                  🩺
                </div>

                <p className="font-semibold text-gray-800 group-hover:text-primary">
                  {specialty}
                </p>

                <p className="text-xs text-primary mt-2">
                  View Doctors →
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>


      {/* CTA */}
      <section className="bg-secondary py-16">
        <div className="max-w-4xl mx-auto px-4 text-center text-white">
          <h2 className="font-display text-3xl font-bold mb-4">Need Medical Assistance?</h2>
          <p className="text-green-100 mb-8">Our team of specialists is available 24/7 for emergencies and consultations.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="/register" className="bg-white text-secondary font-semibold px-8 py-3 rounded-xl hover:bg-green-50 transition-colors">
              Book Appointment
            </a>
            <a href="tel:+919876543210" className="border border-white text-white font-semibold px-8 py-3 rounded-xl hover:bg-white hover:bg-opacity-10 transition-colors">
              📞 Call Now
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="font-display text-white text-lg font-bold mb-3">KavithaH Hospitals</h3>
            <p className="text-sm leading-relaxed">Multispecialty healthcare excellence in Karimnagar, Telangana. Caring for your health, every day.</p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              {['Home', 'Services', 'Doctors', 'About Us', 'Contact'].map(l => (
                <li key={l}><a href="#" className="hover:text-secondary transition-colors">{l}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Departments</h4>
            <ul className="space-y-2 text-sm">
              {['Cardiology', 'Neurology', 'Orthopaedics', 'Paediatrics', 'Oncology'].map(d => (
                <li key={d}><a href="#" className="hover:text-secondary transition-colors">{d}</a></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-3">Contact</h4>
            <p className="text-sm">📍 Karimnagar, Telangana 505001</p>
            <p className="text-sm mt-1">📞 +91 98765 43210</p>
            <p className="text-sm mt-1">✉️ info@kavithah.in</p>
            <p className="text-sm mt-2 text-secondary font-medium">🚑 24/7 Emergency: 1800-XXX-XXXX</p>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} KavithaH Hospitals. All rights reserved. | Karimnagar, Telangana, India
        </div>
      </div>
    </footer>
  );
}

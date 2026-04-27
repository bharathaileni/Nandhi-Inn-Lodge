import { MapPin, Phone, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="glass-dark mt-auto border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-brand-primary to-brand-secondary">Nandhi Inn Lodge</h3>
            <p className="text-gray-400">Experience premium comfort and modern luxury at the heart of Vemulawada.</p>
          </div>
          
          <div>
            <h3 className="text-xl font-bold mb-4 text-white">Contact Us</h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3 text-gray-300">
                <MapPin className="h-5 w-5 text-brand-primary mt-1 flex-shrink-0" />
                <p>5-65A/4, Nandhi kaman,<br/>Vemulawada, Rajanna Sircilla District,<br/>Telangana 505302</p>
              </div>
              <div className="flex items-center space-x-3 text-gray-300">
                <Phone className="h-5 w-5 text-brand-primary" />
                <p>+91 8331077730, +91 9493608080</p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xl font-bold mb-4 text-white">Location</h3>
            <div className="h-48 rounded-xl overflow-hidden glass">
              <iframe 
                src="https://maps.google.com/maps?q=nandishwara+a/c+function+hall,+Vemulawada,+Telangana&t=&z=15&ie=UTF8&iwloc=&output=embed" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen="" 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
                title="Google Maps Location"
              ></iframe>
            </div>
          </div>
        </div>
        
        <div className="mt-8 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} Nandhi Inn Lodge. All rights reserved.</p>
          <a href="/admin" className="mt-4 md:mt-0 text-sm text-gray-500 hover:text-brand-primary transition">
            Manager Login
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

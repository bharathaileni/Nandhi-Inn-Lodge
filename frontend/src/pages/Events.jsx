import { useState, useEffect } from 'react';
import { Phone, Users } from 'lucide-react';
import axios from 'axios';

const API_URL = 'http://localhost:8000';

const Events = () => {
  const [eventMedia, setEventMedia] = useState([]);

  useEffect(() => {
    axios.get(`${API_URL}/api/images?folder=events`)
      .then(res => setEventMedia(res.data))
      .catch(console.error);
  }, []);
  const images = eventMedia.filter(m => !m.match(/\.(mp4|webm|ogg)$/i));
  const video = eventMedia.find(m => m.match(/\.(mp4|webm|ogg)$/i));

  return (
    <div className="min-h-screen pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-brand-secondary to-brand-accent">
            Meetings & Events
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Host your next big event at Nandhi Inn Lodge. We offer spacious halls and premium services to make your occasion memorable.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
          {/* Media Section: Static Images + Centered Video */}
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-3">
              {images.map((img, index) => (
                <div key={index} className="aspect-square rounded-xl overflow-hidden glass p-1 group">
                  <img 
                    src={img} 
                    alt={`Event Space ${index + 1}`} 
                    className="w-full h-full object-cover rounded-lg group-hover:scale-110 transition-transform duration-500" 
                  />
                </div>
              ))}
            </div>
            
            {video && (
              <div className="w-full max-w-md mx-auto rounded-2xl overflow-hidden glass p-2 mt-8 shadow-2xl shadow-brand-primary/20">
                <video 
                  src={video} 
                  className="w-full rounded-xl object-cover"
                  controls
                  autoPlay
                  muted
                  loop
                />
              </div>
            )}
          </div>

          {/* Event Details */}
          <div className="space-y-8">
            <div className="glass p-8 rounded-3xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-brand-primary/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
              <h2 className="text-3xl font-bold mb-4 text-white">Grand Event Hall</h2>
              
              <div className="flex items-center space-x-4 mb-6">
                <div className="bg-brand-primary/20 p-3 rounded-xl">
                  <Users className="h-6 w-6 text-brand-primary" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Capacity</p>
                  <p className="text-lg font-semibold text-white">Up to 400 Members</p>
                </div>
              </div>

              <p className="text-gray-300 leading-relaxed mb-8">
                Perfect for weddings, corporate meetings, conferences, and large family gatherings. Our event spaces are equipped with modern amenities, customizable seating arrangements, and dedicated support staff to ensure your event runs seamlessly.
              </p>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center">
                  <Phone className="h-5 w-5 text-brand-accent mr-2" />
                  For Booking Information Contact:
                </h3>
                <div className="space-y-2 text-xl text-brand-primary font-medium tracking-wide">
                  <p>+91 8331077730</p>
                  <p>+91 9493608080</p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Events;

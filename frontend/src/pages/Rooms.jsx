import { useState, useEffect } from 'react';
import { Wind, Thermometer, Tv, UserSquare2, BedDouble, Bath, Wifi } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = 'http://localhost:8000';

const Rooms = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch rooms from backend
    axios.get(`${API_URL}/api/rooms`)
      .then(res => {
        setRooms(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleNavigate = (type) => {
    navigate(`/rooms/${type}`);
  };

  const isAcFull = rooms.filter(r => r.type === 'AC' && r.status === 'Available').length === 0;
  const isNonAcFull = rooms.filter(r => r.type === 'NON_AC' && r.status === 'Available').length === 0;

  if (loading) return <div className="min-h-screen pt-32 text-center text-white">Loading rooms...</div>;

  return (
    <div className="min-h-screen pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-brand-primary to-brand-secondary">
            Our Rooms
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto">
            Choose from our premium selection of fully-furnished rooms designed for your comfort.
          </p>
        </div>

        {/* Room Types */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Non-AC Room Card */}
          <div className="glass rounded-3xl overflow-hidden relative group">
            {isNonAcFull && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-center p-6">
                <h3 className="text-3xl font-bold text-white mb-4">Sold Out</h3>
                <p className="text-gray-300">Rooms are full for these dates.<br/>Contact 8331077730 for waitlist or inquiries.</p>
              </div>
            )}
            
            <div className="h-64 relative rounded-t-3xl overflow-hidden bg-gray-900 group-hover:scale-[1.02] transition-transform duration-500">
               <img src="/images/rooms/non-ac/uffenuunloja.avif" alt="Standard Non-AC Room" className="w-full h-full object-cover" />
            </div>
            
            <div className="p-8">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">Standard Non-AC Room</h2>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-brand-primary">₹1000</p>
                  <p className="text-sm text-gray-400">per 24-hours</p>
                </div>
              </div>

              <div className="flex items-center space-x-5 mb-8 text-brand-primary">
                <BedDouble className="h-6 w-6" title="Queen Size Bed" />
                <Bath className="h-6 w-6" title="En-suite Bathroom" />
                <Thermometer className="h-6 w-6" title="Heater" />
                <Wifi className="h-6 w-6" title="Complimentary Wi-Fi" />
              </div>

              <button 
                onClick={() => handleNavigate('NON_AC')}
                className="w-full py-4 rounded-xl font-bold transition-all bg-brand-primary hover:bg-brand-primary/80 text-white disabled:opacity-50"
              >
                Book This Room
              </button>
            </div>
          </div>

          {/* AC Room Card */}
          <div className="glass rounded-3xl overflow-hidden relative group">
             {isAcFull && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center text-center p-6">
                <h3 className="text-3xl font-bold text-white mb-4">Sold Out</h3>
                <p className="text-gray-300">Rooms are full for these dates.<br/>Contact 8331077730 for waitlist or inquiries.</p>
              </div>
            )}

            <div className="h-64 relative rounded-t-3xl overflow-hidden bg-gray-900 group-hover:scale-[1.02] transition-transform duration-500">
              <div className="absolute top-4 right-4 bg-brand-secondary text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center z-20">
                <Wind className="h-4 w-4 mr-1" /> Premium
              </div>
              <img src="/images/rooms/ac/nfpwdynlpumw.webp" alt="Deluxe AC Room" className="w-full h-full object-cover" />
            </div>
            
            <div className="p-8">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-2">Deluxe AC Room</h2>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-brand-secondary">₹1500</p>
                  <p className="text-sm text-gray-400">per 24-hours + 5% GST</p>
                </div>
              </div>

              <div className="flex items-center space-x-5 mb-8 text-brand-secondary">
                <BedDouble className="h-6 w-6" title="King Size Bed" />
                <Bath className="h-6 w-6" title="En-suite Bathroom" />
                <Wind className="h-6 w-6" title="Air Conditioner" />
                <Thermometer className="h-6 w-6" title="Geyser" />
                <UserSquare2 className="h-6 w-6" title="Dressing Table" />
                <Tv className="h-6 w-6" title="TV" />
                <Wifi className="h-6 w-6" title="Complimentary Wi-Fi" />
              </div>

              <button 
                onClick={() => handleNavigate('AC')}
                className="w-full py-4 rounded-xl font-bold transition-all bg-brand-secondary hover:bg-brand-secondary/80 text-white disabled:opacity-50"
              >
                Book This Room
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Rooms;

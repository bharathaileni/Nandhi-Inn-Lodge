import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { differenceInHours } from 'date-fns';
import { AlertCircle, ArrowLeft, Wind, Thermometer, Tv, UserSquare2, BedDouble, Bath, Wifi } from 'lucide-react';
import axios from 'axios';
import MediaCarousel from '../components/MediaCarousel';
import DateTimePicker from '../components/DateTimePicker';

const API_URL = 'http://localhost:8000';

const RoomDetails = () => {
  const { roomType } = useParams();
  const navigate = useNavigate();
  
  const [room, setRoom] = useState(null);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);

  // Booking Form State
  const [checkIn, setCheckIn] = useState(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });
  const [checkOut, setCheckOut] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [extraBeds, setExtraBeds] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  // Configuration based on room type
  const isAC = roomType === 'AC';
  const basePrice = isAC ? 1500 : 1000;
  const hasGST = isAC;
  const folderName = isAC ? 'ac' : 'non-ac';
  const roomTitle = isAC ? 'Deluxe AC Room' : 'Standard Non-AC Room';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [roomsRes, imagesRes] = await Promise.all([
          axios.get(`${API_URL}/api/rooms`),
          axios.get(`${API_URL}/api/images?folder=rooms/${folderName}`)
        ]);
        
        // Find an available room of this type
        const availableRoom = roomsRes.data.find(r => r.type === roomType && r.status === 'Available');
        setRoom(availableRoom || roomsRes.data.find(r => r.type === roomType)); // Fallback if sold out
        setImages(imagesRes.data);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchData();
  }, [roomType, folderName]);

  const calculateDays = () => {
    if (!checkIn || !checkOut) return 0;
    const inDate = new Date(checkIn);
    const outDate = new Date(checkOut);
    if (outDate <= inDate) return 0;
    
    const hours = differenceInHours(outDate, inDate);
    return Math.ceil(hours / 24) || 1;
  };

  const days = calculateDays();

  const checkCombination = () => {
    if (!isAC) {
      if (adults === 1 && children <= 2) return true;
      if (adults === 2 && children === 0) return true;
      return false;
    } else {
      if (adults === 1 && children <= 3) return true;
      if (adults === 2 && children <= 2) return true;
      if (adults === 3 && children <= 1) return true;
      if (adults === 4 && children === 0) return true;
      return false;
    }
  };

  const isValidCombo = checkCombination();

  const handleBooking = async () => {
    if (days <= 0) {
      alert("Please select valid check-in and check-out dates.");
      return;
    }

    setIsProcessing(true);

    try {
      // 1. Check Availability for Selected Dates
      const availabilityRes = await axios.post(`${API_URL}/api/bookings/check-availability`, {
        room_type: roomType,
        check_in: new Date(checkIn).toISOString(),
        check_out: new Date(checkOut).toISOString()
      });

      if (!availabilityRes.data.available) {
        alert("The rooms are full and contact 8331077730 for accurate confirmation.");
        setIsProcessing(false);
        return;
      }

      const availableRoomId = availabilityRes.data.room_id;

      let subtotal = (basePrice * days) + (extraBeds * 200 * days);
      if (hasGST) {
        subtotal = subtotal * 1.05;
      }

      const fee = subtotal * 0.024;
      const totalAmount = subtotal + fee;

      // Navigate to checkout page with state
      navigate('/checkout', {
        state: {
          roomType,
          roomTitle,
          checkIn,
          checkOut,
          days,
          adults,
          children,
          extraBeds,
          basePrice,
          hasGST,
          subtotal,
          totalAmount,
          availableRoomId
        }
      });

    } catch (err) {
      console.error(err);
      alert("Error initiating payment");
      setIsProcessing(false);
    }
  };

  if (loading) return <div className="min-h-screen pt-32 text-center text-white">Loading Room Details...</div>;
  if (!room) return <div className="min-h-screen pt-32 text-center text-white">Room category not found.</div>;

  const isSoldOut = room.status !== 'Available';

  return (
    <div className="min-h-screen pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <button 
          onClick={() => navigate('/rooms')}
          className="flex items-center text-gray-400 hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="h-5 w-5 mr-2" /> Back to Rooms
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Column: Image Gallery and Info */}
          <div className="space-y-8">
            <div className="h-[50vh] lg:h-[60vh] rounded-3xl overflow-hidden glass p-2 shadow-2xl shadow-brand-primary/10">
              <div className="w-full h-full rounded-2xl overflow-hidden bg-gray-900 relative">
                {isSoldOut && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-20 flex flex-col items-center justify-center text-center p-6">
                    <h3 className="text-3xl font-bold text-white mb-4">Sold Out</h3>
                    <p className="text-gray-300">Rooms are full for these dates.<br/>Contact 8331077730 for waitlist.</p>
                  </div>
                )}
                {isAC && (
                  <div className="absolute top-4 right-4 bg-brand-secondary text-white px-3 py-1 rounded-full text-sm font-semibold flex items-center z-10 shadow-lg">
                    <Wind className="h-4 w-4 mr-1" /> Premium
                  </div>
                )}
                <MediaCarousel mediaPaths={images} />
              </div>
            </div>

            <div className="glass p-8 rounded-3xl">
              <h1 className="text-3xl font-bold text-white mb-6">{roomTitle}</h1>
              
              <h3 className="text-xl font-semibold text-white mb-4">Amenities Included:</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center text-gray-300">
                  <BedDouble className={`h-5 w-5 mr-3 ${isAC ? 'text-brand-secondary' : 'text-brand-primary'}`} />
                  {isAC ? 'King Size Bed' : 'Queen Size Bed'}
                </div>
                <div className="flex items-center text-gray-300">
                  <Bath className={`h-5 w-5 mr-3 ${isAC ? 'text-brand-secondary' : 'text-brand-primary'}`} />
                  En-suite Bathroom
                </div>
                <div className="flex items-center text-gray-300">
                  <Wifi className={`h-5 w-5 mr-3 ${isAC ? 'text-brand-secondary' : 'text-brand-primary'}`} />
                  Complimentary Wi-Fi
                </div>
                {!isAC && (
                  <div className="flex items-center text-gray-300">
                    <Thermometer className="h-5 w-5 mr-3 text-brand-primary" />
                    Heater
                  </div>
                )}
                {isAC && (
                  <>
                    <div className="flex items-center text-gray-300">
                      <Wind className="h-5 w-5 mr-3 text-brand-secondary" />
                      Air Conditioner
                    </div>
                    <div className="flex items-center text-gray-300">
                      <Thermometer className="h-5 w-5 mr-3 text-brand-secondary" />
                      Geyser
                    </div>
                    <div className="flex items-center text-gray-300">
                      <UserSquare2 className="h-5 w-5 mr-3 text-brand-secondary" />
                      Dressing Table
                    </div>
                    <div className="flex items-center text-gray-300">
                      <Tv className="h-5 w-5 mr-3 text-brand-secondary" />
                      TV
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Booking Form */}
          <div className="lg:sticky lg:top-24 h-fit">
            <div className="glass p-8 rounded-3xl">
              <div className="flex justify-between items-start mb-8 pb-6 border-b border-white/10">
                <div>
                  <h2 className="text-2xl font-bold text-white">Book Your Stay</h2>
                  <p className="text-gray-400">Select dates to calculate price</p>
                </div>
                <div className="text-right">
                  <p className={`text-3xl font-bold ${isAC ? 'text-brand-secondary' : 'text-brand-primary'}`}>₹{basePrice}</p>
                  <p className="text-sm text-gray-400">per 24-hours {hasGST ? '+ 5% GST' : ''}</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <DateTimePicker 
                      label="Check-in"
                      value={checkIn}
                      onChange={setCheckIn}
                    />
                  </div>
                  <div>
                    <DateTimePicker 
                      label="Check-out"
                      value={checkOut}
                      onChange={setCheckOut}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Adults</label>
                    <input 
                      type="number" min="1" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-brand-primary"
                      value={adults}
                      onChange={(e) => setAdults(parseInt(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Children</label>
                    <input 
                      type="number" min="0" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-brand-primary"
                      value={children}
                      onChange={(e) => setChildren(parseInt(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Extra Beds</label>
                    <input 
                      type="number" min="0" max="2" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-white focus:outline-none focus:border-brand-primary"
                      value={extraBeds}
                      onChange={(e) => setExtraBeds(parseInt(e.target.value))}
                    />
                  </div>
                </div>

                {adults > 4 && (
                  <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-4 rounded-xl flex items-center text-sm">
                    <AlertCircle className="mr-3 h-5 w-5 flex-shrink-0" />
                    For groups &gt; 4 adults, please contact 8331077730.
                  </div>
                )}

                {!isValidCombo && (
                  <div className="bg-red-500/20 border border-red-500/50 text-red-200 p-4 rounded-xl flex items-center text-sm">
                    <AlertCircle className="mr-3 h-5 w-5 flex-shrink-0" />
                    For larger bookings, please contact 8331077730.
                  </div>
                )}
                {days > 0 && (
                  <div className="bg-white/5 border border-white/10 rounded-xl p-5">
                    <h3 className="text-white font-semibold mb-3">Booking Summary</h3>
                    <div className="flex flex-col sm:flex-row justify-between text-gray-400 text-xs mb-4 pb-3 border-b border-white/5 gap-2">
                      <span><strong>In:</strong> {new Date(checkIn).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true, year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                      <span><strong>Out:</strong> {new Date(checkOut).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true, year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    <div className="space-y-2 text-sm text-gray-300">
                      <div className="flex justify-between">
                        <span>Room Charge ({days} Days x ₹{basePrice})</span>
                        <span>₹{basePrice * days}</span>
                      </div>
                      {extraBeds > 0 && (
                        <div className="flex justify-between">
                          <span>Extra Beds ({days} Days x ₹{extraBeds * 200})</span>
                          <span>₹{extraBeds * 200 * days}</span>
                        </div>
                      )}
                      {hasGST && (
                        <div className="flex justify-between text-gray-400">
                          <span>GST (5%)</span>
                          <span>₹{(((basePrice * days) + (extraBeds * 200 * days)) * 0.05).toFixed(2)}</span>
                        </div>
                      )}
                      <div className="border-t border-white/10 pt-3 mt-3 flex justify-between font-bold text-white text-lg">
                        <span>Total Payable</span>
                        <span className={isAC ? 'text-brand-secondary' : 'text-brand-primary'}>
                          ₹{hasGST ? (((basePrice * days) + (extraBeds * 200 * days)) * 1.05).toFixed(2) : ((basePrice * days) + (extraBeds * 200 * days)).toFixed(2)}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 text-right">* Excludes 2.4% Razorpay transaction fee applied at checkout</p>
                    </div>
                  </div>
                )}

                <button 
                  onClick={handleBooking}
                  disabled={days <= 0 || isProcessing || !isValidCombo}
                  className={`w-full py-4 mt-2 rounded-xl font-bold transition-all text-white disabled:opacity-50 disabled:cursor-not-allowed ${
                    isAC ? 'bg-brand-secondary hover:bg-brand-secondary/80' : 'bg-brand-primary hover:bg-brand-primary/80'
                  }`}
                >
                  {isProcessing ? 'Processing...' : (!isValidCombo ? 'Invalid Guest Count' : (days > 0 ? 'Book Now' : 'Select Dates to Continue'))}
                </button>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default RoomDetails;

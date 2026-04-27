import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { LogOut, RefreshCw, Calendar, CheckCircle, Trash2 } from 'lucide-react';
import DateTimePicker from '../components/DateTimePicker';

const API_URL = 'http://localhost:8000';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  // Global Filters
  const [filterCheckIn, setFilterCheckIn] = useState(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });
  
  const [filterCheckOut, setFilterCheckOut] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 16);
  });

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState(null);
  
  // Offline Booking Form State
  const [customerName, setCustomerName] = useState('');
  const [contact, setContact] = useState('');
  const [modalCheckIn, setModalCheckIn] = useState('');
  const [modalCheckOut, setModalCheckOut] = useState('');
  const [totalPaid, setTotalPaid] = useState(0);

  const formatDateTime = (dateString) => {
    return new Date(dateString + 'Z').toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  useEffect(() => {
    if (!localStorage.getItem('adminToken')) {
      navigate('/admin');
    } else {
      fetchData();
    }
  }, [navigate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [roomsRes, bookingsRes] = await Promise.all([
        axios.post(`${API_URL}/api/admin/rooms-status`, {
          check_in: new Date(filterCheckIn).toISOString(),
          check_out: new Date(filterCheckOut).toISOString()
        }),
        axios.get(`${API_URL}/api/admin/bookings`)
      ]);
      setRooms(roomsRes.data);
      
      // Sort bookings to show active ones at top
      const sortedBookings = bookingsRes.data.sort((a, b) => new Date(b.created_at + 'Z') - new Date(a.created_at + 'Z'));
      setBookings(sortedBookings);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleEarlyCheckout = async (bookingId) => {
    if (!window.confirm("Are you sure you want to end this booking early?")) return;
    try {
      await axios.post(`${API_URL}/api/admin/bookings/${bookingId}/checkout`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error during checkout');
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    if (!window.confirm("Are you sure you want to permanently delete this booking?")) return;
    try {
      await axios.delete(`${API_URL}/api/admin/bookings/${bookingId}`);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error deleting booking');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  };

  const handleBlockRoom = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/api/admin/bookings/offline`, {
        customer_name: customerName,
        contact: contact,
        check_in: new Date(modalCheckIn).toISOString(),
        check_out: new Date(modalCheckOut).toISOString(),
        total_paid: parseFloat(totalPaid),
        type: "Offline",
        room_ids: [selectedRoom.id]
      });
      alert('Room successfully blocked for offline booking');
      setShowModal(false);
      fetchData();
    } catch (err) {
      console.error(err);
      alert('Error blocking room');
    }
  };

  const openModal = (room) => {
    if (!room.is_available) {
      alert("This room is already booked during the selected time window.");
      return;
    }
    setSelectedRoom(room);
    setModalCheckIn(filterCheckIn);
    setModalCheckOut(filterCheckOut);
    
    // Clear previous input values
    setCustomerName('');
    setContact('');
    setTotalPaid(0);

    setShowModal(true);
  };

  if (loading) return <div className="min-h-screen pt-32 text-center text-white">Loading Dashboard...</div>;

  return (
    <div className="min-h-screen pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-white">Property Management</h1>
          <div className="flex space-x-4">
            <button onClick={fetchData} className="p-2 glass rounded-lg hover:bg-white/10 transition">
              <RefreshCw className="h-5 w-5 text-brand-primary" />
            </button>
            <button onClick={handleLogout} className="flex items-center px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition">
              <LogOut className="h-5 w-5 mr-2" /> Logout
            </button>
          </div>
        </div>

        {/* Date Filter Bar */}
        <div className="glass p-6 rounded-3xl mb-12 flex flex-col md:flex-row gap-6 items-end">
          <div className="flex-1 w-full">
            <DateTimePicker 
              label={
                <span className="flex items-center text-sm text-gray-400 mb-2">
                  <Calendar className="w-4 h-4 mr-2" /> Check-In Date & Time
                </span>
              }
              value={filterCheckIn}
              onChange={setFilterCheckIn}
            />
          </div>
          <div className="flex-1 w-full">
            <DateTimePicker 
              label={
                <span className="flex items-center text-sm text-gray-400 mb-2">
                  <Calendar className="w-4 h-4 mr-2" /> Check-Out Date & Time
                </span>
              }
              value={filterCheckOut}
              onChange={setFilterCheckOut}
            />
          </div>
          <button 
            onClick={fetchData}
            className="px-8 py-3 bg-brand-primary hover:bg-brand-primary/80 text-white rounded-xl font-bold transition h-[50px]"
          >
            Check Availability
          </button>
        </div>

        {/* Room Grid View */}
        <div className="mb-16">
          <div className="mb-12">
            <h2 className="text-xl font-bold text-gray-300 mb-6">AC Rooms (101 - 110)</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {rooms.filter(r => r.type === 'AC').map(room => (
                <div 
                  key={room.id} 
                  onClick={() => openModal(room)}
                  className={`glass p-4 rounded-2xl cursor-pointer transform transition-transform hover:scale-105 border-l-4 ${
                    room.is_available ? 'border-brand-accent' : 'border-red-500 bg-red-500/5'
                  }`}
                >
                  <h3 className="text-xl font-bold text-white mb-1">{room.room_number}</h3>
                  <p className="text-sm text-gray-400 mb-2">{room.type}</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    room.is_available ? 'bg-brand-accent/20 text-brand-accent' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {room.is_available ? 'Available' : 'Booked'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-300 mb-6">Non-AC Rooms (111 - 122)</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {rooms.filter(r => r.type === 'NON_AC').map(room => (
                <div 
                  key={room.id} 
                  onClick={() => openModal(room)}
                  className={`glass p-4 rounded-2xl cursor-pointer transform transition-transform hover:scale-105 border-l-4 ${
                    room.is_available ? 'border-brand-accent' : 'border-red-500 bg-red-500/5'
                  }`}
                >
                  <h3 className="text-xl font-bold text-white mb-1">{room.room_number}</h3>
                  <p className="text-sm text-gray-400 mb-2">Non-AC</p>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    room.is_available ? 'bg-brand-accent/20 text-brand-accent' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {room.is_available ? 'Available' : 'Booked'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Booking History Table */}
        <div>
          <h2 className="text-xl font-bold text-gray-300 mb-6">Booking History</h2>
          <div className="glass rounded-3xl overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/10 text-gray-400">
                  <th className="p-4 font-medium">ID</th>
                  <th className="p-4 font-medium">Customer</th>
                  <th className="p-4 font-medium">Contact</th>
                  <th className="p-4 font-medium">Room(s)</th>
                  <th className="p-4 font-medium">Type</th>
                  <th className="p-4 font-medium">Check-In</th>
                  <th className="p-4 font-medium">Check-Out</th>
                  <th className="p-4 font-medium">Paid</th>
                  <th className="p-4 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {bookings.map(booking => {
                  const isActive = new Date(booking.check_out + 'Z') > new Date() && booking.status === 'Confirmed';
                  return (
                  <tr key={booking.id} className="text-gray-300 hover:bg-white/5">
                    <td className="p-4">#{booking.id}</td>
                    <td className="p-4">{booking.customer_name}</td>
                    <td className="p-4">{booking.contact}</td>
                    <td className="p-4">
                      {booking.rooms && booking.rooms.length > 0 
                        ? booking.rooms.map(br => br.room.room_number).join(', ')
                        : '-'}
                    </td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        booking.type === 'Online' ? 'bg-brand-primary/20 text-brand-primary' : 'bg-brand-secondary/20 text-brand-secondary'
                      }`}>
                        {booking.type}
                      </span>
                    </td>
                    <td className="p-4">{formatDateTime(booking.check_in)}</td>
                    <td className="p-4">{formatDateTime(booking.check_out)}</td>
                    <td className="p-4">₹{booking.total_paid}</td>
                    <td className="p-4 flex items-center gap-2">
                      {isActive ? (
                        <button 
                          onClick={() => handleEarlyCheckout(booking.id)}
                          className="px-3 py-1 bg-brand-secondary/20 text-brand-secondary text-xs rounded hover:bg-brand-secondary/30 transition flex items-center whitespace-nowrap"
                        >
                          Check Out Now
                        </button>
                      ) : (
                        <span className="text-xs text-gray-500 flex items-center whitespace-nowrap"><CheckCircle className="w-3 h-3 mr-1" /> Checked Out</span>
                      )}
                      {!isActive && (
                        <button 
                          onClick={() => handleDeleteBooking(booking.id)}
                          className="p-1.5 bg-red-500/10 text-red-400 rounded hover:bg-red-500/20 transition ml-2"
                          title="Delete Booking"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                )})}
              </tbody>
            </table>
            {bookings.length === 0 && <div className="p-8 text-center text-gray-500">No bookings found.</div>}
          </div>
        </div>

        {/* Offline Booking Modal */}
        {showModal && selectedRoom && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className="glass p-8 rounded-3xl w-full max-w-md relative">
              <button 
                onClick={() => setShowModal(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                &times;
              </button>
              <h2 className="text-2xl font-bold text-white mb-6">
                Manual Block: {selectedRoom.room_number}
              </h2>
              
              <form onSubmit={handleBlockRoom} className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Customer Name</label>
                  <input type="text" required className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-white" value={customerName} onChange={e => setCustomerName(e.target.value)} />
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Contact</label>
                  <input type="text" required className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-white" value={contact} onChange={e => setContact(e.target.value)} />
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <DateTimePicker 
                      label="Check-in"
                      value={modalCheckIn}
                      onChange={setModalCheckIn}
                    />
                  </div>
                  <div>
                    <DateTimePicker 
                      label="Check-out"
                      value={modalCheckOut}
                      onChange={setModalCheckOut}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Total Amount Collected</label>
                  <input type="number" required className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-white" value={totalPaid} onChange={e => setTotalPaid(e.target.value)} />
                </div>
                
                <button type="submit" className="w-full py-3 mt-4 rounded-xl font-bold bg-brand-secondary hover:bg-brand-secondary/80 text-white">
                  Confirm Offline Booking
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;

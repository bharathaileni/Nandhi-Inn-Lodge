import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, CheckCircle } from 'lucide-react';

const API_URL = 'http://localhost:8000';

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state;

  if (!state) {
    navigate('/rooms');
    return null;
  }

  const {
    roomType, roomTitle, checkIn, checkOut, days, adults, children, extraBeds,
    basePrice, hasGST, subtotal, totalAmount, availableRoomId
  } = state;

  const [formData, setFormData] = useState({
    customerName: '',
    mobile: '',
    email: '',
    address: '',
    city: '',
    country: 'India',
    stateStr: '',
    gst: '',
    specialRequests: ''
  });

  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [successData, setSuccessData] = useState(null);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handlePayment = async () => {
    if (!formData.customerName || !formData.mobile || !formData.email || !formData.address || !formData.city || !formData.stateStr) {
      alert('Please fill all required fields');
      return;
    }
    if (!agreeTerms) {
      alert('Please agree to the terms and conditions');
      return;
    }

    setIsProcessing(true);

    try {
      // Create Razorpay Order using subtotal (same as before)
      const orderRes = await axios.post(`${API_URL}/api/bookings/create-order`, { amount: subtotal });
      const { order_id, amount, currency } = orderRes.data;

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_Sgy7ZUcUAIrYvc',
        amount: amount,
        currency: currency,
        name: "Nandhi Inn Lodge",
        description: `${roomTitle} Booking`,
        order_id: order_id,
        prefill: {
          name: formData.customerName,
          email: formData.email,
          contact: formData.mobile
        },
        handler: async function (response) {
          try {
            const verifyRes = await axios.post(`${API_URL}/api/bookings/verify`, {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              booking_details: {
                customer_name: formData.customerName, 
                contact: formData.mobile,
                email: formData.email,
                address: formData.address,
                city: formData.city,
                state: formData.stateStr,
                country: formData.country,
                gst_number: formData.gst,
                special_requests: formData.specialRequests,
                check_in: new Date(checkIn).toISOString(),
                check_out: new Date(checkOut).toISOString(),
                total_paid: totalAmount,
                extra_beds: extraBeds,
                type: "Online",
                room_ids: [availableRoomId]
              }
            });
            
            setSuccessData({
              bookingId: verifyRes.data.booking_id,
              transactionId: response.razorpay_payment_id,
              date: new Date().toLocaleDateString('en-IN')
            });

          } catch (err) {
            alert("Payment Verification Failed");
            setIsProcessing(false);
          }
        },
        modal: { ondismiss: function() { setIsProcessing(false); } },
        theme: { color: "#3b82f6" }
      };
      
      const rzp = new window.Razorpay(options);
      rzp.open();

    } catch (err) {
      console.error(err);
      alert("Error initiating payment");
      setIsProcessing(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // SUCCESS SCREEN / INVOICE VIEW
  if (successData) {
    return (
      <div className="min-h-screen bg-white text-gray-900 pt-12 pb-24 print:pt-0 print:pb-0">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="print:hidden flex justify-between items-center mb-8">
            <button onClick={() => navigate('/')} className="text-brand-primary font-semibold flex items-center hover:underline">
              <ArrowLeft className="h-5 w-5 mr-2" /> Back to Home
            </button>
            <button onClick={handlePrint} className="bg-brand-primary text-white px-6 py-2 rounded-lg font-bold">
              Download / Print Bill
            </button>
          </div>

          <div className="border border-gray-200 p-8 sm:p-12 rounded-xl shadow-sm bg-white">
            <div className="flex justify-between items-start border-b border-gray-200 pb-8 mb-8">
              <div>
                <h1 className="text-4xl font-serif font-bold text-gray-900">NANDHI INN</h1>
                <p className="text-gray-600 mt-2">Opposite Nandhishwara A/C Function Hall,<br/>Vemulawada, Telangana.</p>
                <p className="text-gray-600">Phone: +91-8331077730</p>
              </div>
              <div className="text-right">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">INVOICE</h2>
                <p className="text-gray-600">Booking ID: <strong className="text-gray-900">#{successData.bookingId}</strong></p>
                <p className="text-gray-600">Date: {successData.date}</p>
                <p className="text-gray-600">Status: <span className="text-green-600 font-bold">PAID</span></p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-8">
              <div>
                <h3 className="text-gray-500 font-bold mb-2 uppercase text-sm">Billed To:</h3>
                <p className="font-bold text-gray-900 text-lg">{formData.customerName}</p>
                <p className="text-gray-600">{formData.address}</p>
                <p className="text-gray-600">{formData.city}, {formData.stateStr}, {formData.country}</p>
                <p className="text-gray-600 mt-1">Phone: {formData.mobile}</p>
                {formData.gst && <p className="text-gray-600 mt-1">GST: {formData.gst}</p>}
              </div>
              <div className="text-right">
                <h3 className="text-gray-500 font-bold mb-2 uppercase text-sm">Stay Details:</h3>
                <p className="text-gray-900 font-semibold">{roomTitle}</p>
                <p className="text-gray-600">Check-in: {new Date(checkIn).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true, year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                <p className="text-gray-600">Check-out: {new Date(checkOut).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true, year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                <p className="text-gray-600">{days} Night(s) &bull; {adults} Adult(s)</p>
              </div>
            </div>

            <table className="w-full text-left border-collapse mb-8">
              <thead>
                <tr className="border-b-2 border-gray-900">
                  <th className="py-3 font-bold text-gray-900">Description</th>
                  <th className="py-3 text-right font-bold text-gray-900">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-gray-200">
                  <td className="py-4 text-gray-800">Room Charge ({days} Days x ₹{basePrice})</td>
                  <td className="py-4 text-right text-gray-800">₹{basePrice * days}</td>
                </tr>
                {extraBeds > 0 && (
                  <tr className="border-b border-gray-200">
                    <td className="py-4 text-gray-800">Extra Beds ({days} Days x ₹{extraBeds * 200})</td>
                    <td className="py-4 text-right text-gray-800">₹{extraBeds * 200 * days}</td>
                  </tr>
                )}
                {hasGST && (
                  <tr className="border-b border-gray-200">
                    <td className="py-4 text-gray-800">GST (5%)</td>
                    <td className="py-4 text-right text-gray-800">₹{(((basePrice * days) + (extraBeds * 200 * days)) * 0.05).toFixed(2)}</td>
                  </tr>
                )}
                <tr>
                  <td className="py-4 text-gray-800">Razorpay Fee (2.4%)</td>
                  <td className="py-4 text-right text-gray-800">₹{(subtotal * 0.024).toFixed(2)}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="bg-gray-50 border-t-2 border-gray-900">
                  <td className="py-4 px-4 font-bold text-xl text-gray-900">Total Paid</td>
                  <td className="py-4 px-4 text-right font-bold text-xl text-gray-900">₹{totalAmount.toFixed(2)}</td>
                </tr>
              </tfoot>
            </table>

            <div className="text-center text-gray-500 text-sm mt-12 border-t border-gray-200 pt-8">
              <p>Thank you for choosing Nandhi Inn Lodge. Have a pleasant stay!</p>
              <p className="mt-1">Transaction Ref: {successData.transactionId}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // CHECKOUT SCREEN
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 pt-12 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center text-brand-primary font-semibold hover:underline mb-8"
        >
          <ArrowLeft className="h-5 w-5 mr-2" /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Left Column: Form */}
          <div className="lg:col-span-2 space-y-12">
            <div>
              <h2 className="text-4xl font-serif mb-8 border-b pb-4">Billing Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Contact Name *</label>
                  <input type="text" name="customerName" value={formData.customerName} onChange={handleInputChange} required className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:border-brand-primary bg-white" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Email *</label>
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} required className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:border-brand-primary bg-white" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Mobile Number *</label>
                  <input type="tel" name="mobile" value={formData.mobile} onChange={handleInputChange} required className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:border-brand-primary bg-white" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Address *</label>
                  <input type="text" name="address" value={formData.address} onChange={handleInputChange} required className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:border-brand-primary bg-white" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">City *</label>
                  <input type="text" name="city" value={formData.city} onChange={handleInputChange} required className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:border-brand-primary bg-white" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">State *</label>
                  <input type="text" name="stateStr" value={formData.stateStr} onChange={handleInputChange} required className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:border-brand-primary bg-white" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Country *</label>
                  <select name="country" value={formData.country} onChange={handleInputChange} className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:border-brand-primary bg-white">
                    <option value="India">India</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-2">GST Number (Optional)</label>
                  <input type="text" name="gst" value={formData.gst} onChange={handleInputChange} className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:border-brand-primary bg-white" />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-600 mb-2">Special Requests</label>
                  <textarea name="specialRequests" value={formData.specialRequests} onChange={handleInputChange} rows="4" className="w-full border border-gray-300 rounded p-3 focus:outline-none focus:border-brand-primary bg-white"></textarea>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-4xl font-serif mb-8 border-b pb-4">Payment Method</h2>
              <div className="border border-gray-300 rounded bg-white">
                <div className="p-4 border-b border-gray-300 bg-gray-50 font-bold">Pay Now</div>
                <div className="p-6">
                  <p className="mb-6">Book now, Pay securely via Razorpay!</p>
                  
                  <label className="flex items-start cursor-pointer mb-6">
                    <input type="checkbox" checked={agreeTerms} onChange={(e) => setAgreeTerms(e.target.checked)} className="mt-1 mr-3 h-4 w-4" />
                    <span className="text-gray-600 text-sm">
                      I read and agree to the <a href="#" className="text-red-500 hover:underline">terms & conditions</a>.<br/>
                      <span className="text-xs text-gray-400">Standard check-in/check-out policies apply.</span>
                    </span>
                  </label>

                  <button 
                    onClick={handlePayment}
                    disabled={isProcessing}
                    className="w-full md:w-auto px-8 py-4 bg-white border-2 border-gray-900 text-gray-900 font-bold hover:bg-gray-900 hover:text-white transition disabled:opacity-50"
                  >
                    {isProcessing ? 'PROCESSING...' : 'COMPLETE MY ORDER'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div>
            <div className="bg-white border border-gray-200 p-6 shadow-sm sticky top-24">
              <h3 className="text-xl font-serif font-bold mb-4 uppercase">{roomType === 'AC' ? 'Premium' : 'Standard'} Room</h3>
              
              <div className="space-y-2 text-sm text-gray-600 mb-6 pb-6 border-b">
                <p><strong>From:</strong> {new Date(checkIn).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true, year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                <p><strong>To:</strong> {new Date(checkOut).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true, year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                <p><strong>No Of Days:</strong> {days}</p>
                <p><strong>Guests:</strong> {adults} Adults, {children} Children</p>
              </div>

              <div className="space-y-4 text-sm font-semibold text-gray-700">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                {hasGST && (
                  <div className="flex justify-between">
                    <span>Room Tax % (5%):</span>
                    <span>₹{(subtotal * 0.05).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Razorpay Fee:</span>
                  <span>₹{(subtotal * 0.024).toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between text-lg font-bold text-gray-900 pt-4 border-t">
                  <span>Amount To Pay:</span>
                  <span>₹{totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Checkout;

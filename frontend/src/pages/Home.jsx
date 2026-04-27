import { useState, useEffect } from 'react';
import { ArrowRight, Star, Shield, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

const homeImages = [
  '/images/home/lhxaduaviapu.webp',
  '/images/home/elphhwlmcndk.webp',
  '/images/home/IMG-20251203-WA0008.jpg',
  '/images/home/nfpwdynlpumw.webp'
];

const Home = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % homeImages.length);
    }, 5000); // Change image every 5 seconds
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background Image Slider */}
        {homeImages.map((img, index) => (
          <div 
            key={img}
            className={`absolute inset-0 transition-opacity duration-1000 ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}
          >
            <div className="absolute inset-0 bg-black/50 z-10"></div> {/* Dark overlay for text readability */}
            <img src={img} alt={`Slide ${index}`} className="w-full h-full object-cover" />
          </div>
        ))}

        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto mt-20">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
            Elevate Your <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent">
              Stay Experience
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-10 max-w-2xl mx-auto font-light">
            Discover comfort and luxury in Vemulawada with our 22 exclusively designed rooms and premium amenities.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Link to="/rooms" className="group relative px-8 py-4 bg-brand-primary text-white rounded-full font-semibold overflow-hidden shadow-[0_0_40px_rgba(59,130,246,0.3)] transition-all hover:scale-105 hover:shadow-[0_0_60px_rgba(59,130,246,0.5)] flex items-center">
              <span className="relative z-10">Book Your Stay</span>
              <ArrowRight className="relative z-10 ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/events" className="px-8 py-4 glass rounded-full font-semibold text-white hover:bg-white/20 transition-all flex items-center">
              Explore Events
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-[#0a0f1c] relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Us?</h2>
            <div className="w-24 h-1 bg-gradient-to-r from-brand-primary to-brand-secondary mx-auto rounded-full"></div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass p-8 rounded-3xl transform transition-all hover:-translate-y-2 hover:shadow-2xl hover:shadow-brand-primary/20">
              <div className="w-14 h-14 bg-brand-primary/20 rounded-2xl flex items-center justify-center mb-6">
                <Star className="h-7 w-7 text-brand-primary" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Premium Comfort</h3>
              <p className="text-gray-400">Thoughtfully designed AC and Non-AC rooms featuring comfortable King and Queen size beds.</p>
            </div>
            
            <div className="glass p-8 rounded-3xl transform transition-all hover:-translate-y-2 hover:shadow-2xl hover:shadow-brand-secondary/20">
              <div className="w-14 h-14 bg-brand-secondary/20 rounded-2xl flex items-center justify-center mb-6">
                <Shield className="h-7 w-7 text-brand-secondary" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">Secure Booking</h3>
              <p className="text-gray-400">Instant online reservations with secure Razorpay payment gateway and real-time availability.</p>
            </div>
            
            <div className="glass p-8 rounded-3xl transform transition-all hover:-translate-y-2 hover:shadow-2xl hover:shadow-brand-accent/20">
              <div className="w-14 h-14 bg-brand-accent/20 rounded-2xl flex items-center justify-center mb-6">
                <Clock className="h-7 w-7 text-brand-accent" />
              </div>
              <h3 className="text-xl font-bold mb-3 text-white">24/7 Support</h3>
              <p className="text-gray-400">Round the clock assistance for all your needs during your stay with us.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;

import { Link } from 'react-router-dom';
import { Menu, X, Hotel } from 'lucide-react';
import { useState, useEffect } from 'react';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${scrolled ? 'glass-dark py-4' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center space-x-2">
            <Hotel className="h-8 w-8 text-brand-primary" />
            <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-brand-primary to-brand-secondary">
              Nandhi Inn
            </span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-8">
            <Link to="/" className="hover:text-brand-primary transition-colors">Home</Link>
            <Link to="/rooms" className="hover:text-brand-primary transition-colors">Rooms</Link>
            <Link to="/events" className="hover:text-brand-primary transition-colors">Events</Link>
            <Link to="/rooms" className="px-6 py-2 rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-medium hover:shadow-lg hover:shadow-brand-primary/30 transition-all transform hover:-translate-y-1">
              Book Now
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="text-white">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isOpen && (
          <div className="md:hidden absolute top-full left-0 w-full glass-dark py-4 flex flex-col space-y-4 px-4">
            <Link to="/" onClick={() => setIsOpen(false)} className="hover:text-brand-primary">Home</Link>
            <Link to="/rooms" onClick={() => setIsOpen(false)} className="hover:text-brand-primary">Rooms</Link>
            <Link to="/events" onClick={() => setIsOpen(false)} className="hover:text-brand-primary">Events</Link>
            <Link to="/rooms" onClick={() => setIsOpen(false)} className="w-full text-center px-6 py-2 rounded-full bg-brand-primary text-white font-medium">
              Book Now
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

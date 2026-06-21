import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { MapPin, Clock, Instagram, Twitter, Facebook } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const staggerContainer = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  return (
    <div className="w-full min-h-screen">
      {/* Hero Section */}
      <section className="relative w-full h-screen flex items-center justify-center overflow-hidden bg-black text-white">
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] mix-blend-overlay"></div>
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="mb-8"
          >
            <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold uppercase tracking-tight mb-4">
              Precision.
            </motion.h1>
            <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold uppercase tracking-tight mb-4">
              Style.
            </motion.h1>
            <motion.h1 variants={fadeUp} className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold uppercase tracking-tight text-accent">
              Confidence.
            </motion.h1>
          </motion.div>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 1 }}
            className="text-lg md:text-xl text-gray-300 mb-10 max-w-2xl mx-auto"
          >
            Experience the finest grooming services tailored just for you. Book your next fresh cut and step out with unmatched confidence.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/book" className="w-full sm:w-auto px-8 py-4 bg-accent text-black font-bold uppercase tracking-wider rounded-sm hover:bg-yellow-500 transition-colors">
              Book Now
            </Link>
            <Link to="/services" className="w-full sm:w-auto px-8 py-4 border border-white text-white font-bold uppercase tracking-wider rounded-sm hover:bg-white hover:text-black transition-colors">
              See Services
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Services Strip */}
      <section className="py-20 bg-background-light dark:bg-background-dark">
        <div className="max-w-7xl mx-auto px-4">
          <motion.div 
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              { title: "Classic Haircut", price: "$40", duration: "45 Min", img: "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?auto=format&fit=crop&q=80&w=400" },
              { title: "Beard Trim", price: "$25", duration: "30 Min", img: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&q=80&w=400" },
              { title: "Royal Shave", price: "$35", duration: "45 Min", img: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=400" }
            ].map((service, i) => (
              <motion.div key={i} variants={fadeUp} className="group relative overflow-hidden bg-white dark:bg-gray-900 rounded-lg shadow-xl cursor-pointer">
                <div className="aspect-w-4 aspect-h-3">
                  <img src={service.img} alt={service.title} className="object-cover w-full h-64 transition-transform duration-500 group-hover:scale-105" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6">
                  <h3 className="text-2xl font-serif text-white mb-2">{service.title}</h3>
                  <div className="flex justify-between items-center text-accent">
                    <span className="font-bold text-lg">{service.price}</span>
                    <span className="text-sm flex items-center gap-1"><Clock size={14} />{service.duration}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-white dark:bg-[#0f0f0f]">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-serif mb-16"
          >
            How It Works
          </motion.h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {/* Connecting line for desktop */}
            <div className="hidden md:block absolute top-1/2 left-[10%] right-[10%] h-0.5 bg-gray-200 dark:bg-gray-800 -z-10 -translate-y-1/2"></div>
            
            {[
              { step: "01", title: "Choose Service", desc: "Select from our range of premium grooming services." },
              { step: "02", title: "Pick a Time", desc: "Find a slot that works best with your schedule." },
              { step: "03", title: "Look Sharp", desc: "Show up, sit back, and let our master barbers do the rest." }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.2 }}
                className="flex flex-col items-center bg-white dark:bg-[#0f0f0f]"
              >
                <div className="w-20 h-20 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center text-2xl font-bold mb-6 font-serif">
                  {item.step}
                </div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="py-24 bg-background-light dark:bg-background-dark">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-8"
            >
              <h2 className="text-4xl md:text-5xl font-serif mb-6">Find Us</h2>
              <div className="flex items-start gap-4">
                <MapPin className="text-accent mt-1 flex-shrink-0" size={24} />
                <div>
                  <h4 className="font-bold text-lg">Address</h4>
                  <p className="text-gray-600 dark:text-gray-400">123 Main St, City, Country</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Clock className="text-accent mt-1 flex-shrink-0" size={24} />
                <div>
                  <h4 className="font-bold text-lg">Hours</h4>
                  <p className="text-gray-600 dark:text-gray-400">Mon-Sat: 9:00 AM - 6:00 PM<br/>Sun: Closed</p>
                </div>
              </div>
            </motion.div>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="h-[400px] w-full rounded-lg overflow-hidden shadow-2xl bg-gray-200 dark:bg-gray-800"
            >
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.2155605809756!2d-73.98823588459384!3d40.75889497932681!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c25855c6480299%3A0x55194ec5a1ae072e!2sTimes%20Square!5e0!3m2!1sen!2sus!4v1621255554320!5m2!1sen!2sus" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={true} 
                loading="lazy"
                title="Google Maps"
              ></iframe>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24 bg-accent relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10 text-black">
          <h2 className="text-5xl md:text-6xl font-serif font-bold mb-8">Ready for a fresh cut?</h2>
          <Link to="/book" className="inline-block px-10 py-5 bg-black text-white font-bold uppercase tracking-widest hover:bg-gray-900 transition-colors rounded-sm">
            Book Appointment
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-white py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-2xl font-serif tracking-widest text-accent mb-4">BARBERPRO</h3>
            <p className="text-gray-400">Premium grooming services for the modern gentleman.</p>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-4 uppercase tracking-wider">Links</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link to="/services" className="hover:text-accent transition-colors">Services</Link></li>
              <li><Link to="/book" className="hover:text-accent transition-colors">Book Now</Link></li>
              <li><Link to="/login" className="hover:text-accent transition-colors">Login</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-bold mb-4 uppercase tracking-wider">Follow Us</h4>
            <div className="flex gap-4 text-gray-400">
              <a href="#" className="hover:text-accent transition-colors"><Instagram /></a>
              <a href="#" className="hover:text-accent transition-colors"><Twitter /></a>
              <a href="#" className="hover:text-accent transition-colors"><Facebook /></a>
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 mt-12 pt-8 border-t border-white/10 text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} BarberPro. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

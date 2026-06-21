import React, { useEffect, useState } from 'react';
import { api } from '../utils/axios';
import { Link } from 'react-router-dom';
import { Clock, DollarSign, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

interface Service {
  _id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  image?: string;
}

export const ServicesPage: React.FC = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        const res = await api.get('/shop/services');
        setServices(res.data.services || []);
      } catch (err) {
        console.error('Failed to fetch services:', err);
        toast.error('Failed to load services');
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-white text-xl">Loading services...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800">
      {/* Header */}
      <div className="bg-black/50 backdrop-blur-md border-b border-amber-500/20 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-5xl font-bold text-white mb-3">Our Services</h1>
          <p className="text-gray-300 text-lg">Premium barbering services tailored for you</p>
        </div>
      </div>

      {/* Services Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {services.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-300 text-xl">No services available at the moment</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
              <div
                key={service._id}
                className="bg-slate-800/50 backdrop-blur border border-amber-500/20 rounded-lg overflow-hidden hover:border-amber-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/10 group"
              >
                {/* Service Image */}
                {service.image && (
                  <div className="h-48 overflow-hidden bg-gradient-to-br from-amber-500/10 to-amber-900/10">
                    <img
                      src={service.image}
                      alt={service.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  </div>
                )}

                {/* Service Content */}
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-white mb-2">{service.name}</h3>
                  
                  {service.description && (
                    <p className="text-gray-300 text-sm mb-4 line-clamp-2">{service.description}</p>
                  )}

                  {/* Service Details */}
                  <div className="space-y-3 mb-6 py-4 border-y border-slate-700/50">
                    <div className="flex items-center gap-2 text-gray-300">
                      <Clock size={18} className="text-amber-500" />
                      <span>{service.duration} minutes</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-300">
                      <DollarSign size={18} className="text-amber-500" />
                      <span className="text-xl font-bold text-amber-500">${service.price}</span>
                    </div>
                  </div>

                  {/* Book Button */}
                  <Link
                    to="/book"
                    className="inline-flex items-center justify-center w-full bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold py-3 rounded-lg hover:from-amber-400 hover:to-amber-500 transition-all duration-300 group/btn"
                  >
                    <span>Book Now</span>
                    <ArrowRight size={18} className="ml-2 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-amber-500/10 to-amber-900/10 border-y border-amber-500/20 py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to look your best?</h2>
          <p className="text-gray-300 mb-8">Book your appointment today and experience premium barbering</p>
          <Link
            to="/book"
            className="inline-flex items-center justify-center bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold px-8 py-4 rounded-lg hover:from-amber-400 hover:to-amber-500 transition-all duration-300"
          >
            <span>Book an Appointment</span>
            <ArrowRight size={20} className="ml-2" />
          </Link>
        </div>
      </div>
    </div>
  );
};

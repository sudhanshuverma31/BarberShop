import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, CreditCard, User, ChevronRight, ChevronLeft, LogIn, UserPlus, X, Loader } from 'lucide-react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { api } from '../utils/axios';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js';
import toast from 'react-hot-toast';
import { RootState } from '../store';

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test');

const CheckoutForm = ({ onSuccess }: { clientSecret: string, onSuccess: () => void }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsLoading(true);
    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: window.location.href },
      redirect: 'if_required'
    });

    if (error) {
      toast.error(error.message || 'Payment failed');
    } else if (paymentIntent && paymentIntent.status === 'succeeded') {
      onSuccess();
    }
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md mx-auto bg-white p-6 rounded shadow">
      <PaymentElement />
      <button 
        disabled={isLoading || !stripe || !elements} 
        className="w-full mt-6 bg-black text-white py-3 rounded disabled:opacity-50"
      >
        {isLoading ? 'Processing...' : 'Pay Now'}
      </button>
    </form>
  );
};

export const BookingPage: React.FC = () => {
  const [step, setStep] = useState(1);
  const [services, setServices] = useState<any[]>([]);
  const [selectedService, setSelectedService] = useState<any>(null);
  
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [slots, setSlots] = useState<{ time: string, available: boolean }[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<string>('');
  
  const [paymentMethod, setPaymentMethod] = useState<'online'|'offline'>('online');
  const [clientSecret, setClientSecret] = useState<string>('');
  const [_isSuccess, setIsSuccess] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isBookingLoading, setIsBookingLoading] = useState(false);

  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const navigate = useNavigate();

  // Restore booking state from localStorage
  useEffect(() => {
    const savedState = localStorage.getItem('bookingState');
    if (savedState && isAuthenticated) {
      try {
        const state = JSON.parse(savedState);
        if (state.selectedService) setSelectedService(state.selectedService);
        if (state.selectedDate) setSelectedDate(state.selectedDate);
        if (state.selectedSlot) setSelectedSlot(state.selectedSlot);
        if (state.paymentMethod) setPaymentMethod(state.paymentMethod);
        if (state.step) setStep(state.step);
        
        toast.success('Welcome back! Continuing your booking...');
        localStorage.removeItem('bookingState');
      } catch (err) {
        console.error('Failed to restore booking state:', err);
      }
    }
  }, [isAuthenticated]);

  useEffect(() => {
    // Fetch Services
    api.get('/shop/services').then(res => {
      setServices(res.data.services || []);
    }).catch(err => console.error(err));
  }, []);

  useEffect(() => {
    if (selectedDate) {
      api.get(`/appointments/slots?date=${selectedDate}`).then(res => {
        setSlots(res.data.slots || []);
        setSelectedSlot('');
      }).catch(() => {
        toast.error('Failed to fetch slots');
      });
    }
  }, [selectedDate]);

  const handleNext = () => setStep(s => Math.min(s + 1, 5));
  const handleBack = () => setStep(s => Math.max(s - 1, 1));

  const handleBook = async () => {
    // Validate all required fields
    if (!selectedService) {
      toast.error('Please select a service');
      return;
    }
    
    if (!selectedDate) {
      toast.error('Please select a date');
      return;
    }
    
    if (!selectedSlot) {
      toast.error('Please select a time slot');
      return;
    }

    // Check if user is authenticated
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    // Prevent multiple clicks
    if (isBookingLoading) {
      return;
    }

    try {
      setIsBookingLoading(true);
      const res = await api.post('/appointments', {
        serviceId: selectedService._id,
        date: selectedDate,
        timeSlot: selectedSlot,
        paymentMethod
      });
      if (paymentMethod === 'offline') {
        setIsSuccess(true);
        setStep(5);
        toast.success('Booking confirmed! We\'ll contact you soon.');
      } else if (res.data.clientSecret) {
        setClientSecret(res.data.clientSecret);
        setStep(4);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setIsBookingLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {services.map(s => (
              <div 
                key={s._id} 
                onClick={() => setSelectedService(s)}
                className={`p-4 border-2 cursor-pointer rounded transition-all ${selectedService?._id === s._id ? 'border-accent bg-accent/5' : 'border-gray-200 dark:border-gray-800 hover:border-gray-300'}`}
              >
                <h3 className="font-bold text-lg">{s.name}</h3>
                <p className="text-sm text-gray-500">{s.duration} Min • ${s.price}</p>
                <p className="text-sm mt-2">{s.description}</p>
              </div>
            ))}
          </div>
        );
      case 2:
        return (
          <div className="flex flex-col items-center">
            <h3 className="text-xl mb-4 font-serif">Select Date</h3>
            <input 
              type="date" 
              min={new Date().toISOString().split('T')[0]}
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="p-3 border rounded bg-white dark:bg-gray-800 text-black dark:text-white"
            />
            {selectedDate && (
              <div className="mt-8 w-full max-w-lg grid grid-cols-3 gap-3">
                {slots.map((slot, i) => (
                  <button
                    key={i}
                    disabled={!slot.available}
                    onClick={() => setSelectedSlot(slot.time)}
                    className={`py-2 rounded border ${!slot.available ? 'bg-red-100 border-red-200 text-red-500 line-through opacity-50' : 
                      selectedSlot === slot.time ? 'bg-accent text-white border-accent' : 'hover:border-accent'}`}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      case 3:
        return (
          <div className="max-w-md mx-auto text-center space-y-6">
            <h3 className="text-2xl font-serif">Payment Method</h3>
            <div className="flex flex-col gap-4">
              <button 
                onClick={() => setPaymentMethod('online')}
                className={`p-4 border-2 rounded ${paymentMethod === 'online' ? 'border-accent bg-accent/10' : 'border-gray-200'}`}
              >
                <CreditCard className="inline mr-2" /> Pay Online Now
              </button>
              <button 
                onClick={() => setPaymentMethod('offline')}
                className={`p-4 border-2 rounded ${paymentMethod === 'offline' ? 'border-accent bg-accent/10' : 'border-gray-200'}`}
              >
                <User className="inline mr-2" /> Pay at Shop
              </button>
            </div>
            <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded text-left">
              <p className="font-bold border-b pb-2 mb-2">Order Summary</p>
              <p>Service: {selectedService?.name}</p>
              <p>Date: {selectedDate} at {selectedSlot}</p>
              <p className="font-bold mt-2">Total: ${selectedService?.price}</p>
            </div>
          </div>
        );
      case 4:
        return clientSecret && (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm clientSecret={clientSecret} onSuccess={() => { setIsSuccess(true); setStep(5); }} />
          </Elements>
        );
      case 5:
        return (
          <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
            <CheckCircle className="mx-auto text-green-500 w-24 h-24 mb-4" />
            <h2 className="text-3xl font-serif mb-2">Booking Confirmed!</h2>
            <p className="text-gray-500">We've sent a confirmation email to you.</p>
          </motion.div>
        );
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 bg-background-light dark:bg-background-dark">
      <div className="max-w-3xl mx-auto bg-white dark:bg-gray-950 p-6 md:p-10 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800">
        
        {/* Progress Bar */}
        {step < 5 && (
          <div className="mb-8">
            <div className="flex justify-between mb-2">
              <span className={`text-sm ${step >= 1 ? 'text-accent' : 'text-gray-400'}`}>Service</span>
              <span className={`text-sm ${step >= 2 ? 'text-accent' : 'text-gray-400'}`}>Time</span>
              <span className={`text-sm ${step >= 3 ? 'text-accent' : 'text-gray-400'}`}>Payment</span>
            </div>
            <div className="h-2 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-accent transition-all duration-300"
                style={{ width: `${((step - 1) / 2) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="min-h-[300px]"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>

        {/* Controls */}
        {step < 4 && (
          <div className="mt-8 flex justify-between pt-6 border-t border-gray-100 dark:border-gray-800">
            <button 
              onClick={handleBack} 
              disabled={step === 1}
              className="px-6 py-2 border border-gray-300 rounded disabled:opacity-30 flex items-center"
            >
              <ChevronLeft size={16} className="mr-1" /> Back
            </button>
            
            {step < 3 ? (
              <button 
                onClick={handleNext} 
                disabled={(step === 1 && !selectedService) || (step === 2 && !selectedSlot)}
                className="px-6 py-2 bg-black text-white rounded disabled:opacity-30 flex items-center"
              >
                Next <ChevronRight size={16} className="ml-1" />
              </button>
            ) : (
              <button 
                onClick={handleBook}
                disabled={!selectedService || !selectedDate || !selectedSlot || isBookingLoading}
                className="px-6 py-2 bg-accent text-black font-bold rounded flex items-center hover:bg-accent/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isBookingLoading ? (
                  <>
                    <Loader size={18} className="mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Confirm Booking'
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Auth Modal */}
      <AnimatePresence>
        {showAuthModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setShowAuthModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-xl p-8 max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close Button */}
              <button
                onClick={() => setShowAuthModal(false)}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              >
                <X size={24} />
              </button>

              {/* Content */}
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <LogIn size={32} className="text-accent" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Sign in Required</h2>
                <p className="text-gray-600 dark:text-gray-400">
                  Please log in or create an account to confirm your booking.
                </p>
              </div>

              {/* Buttons */}
              <div className="space-y-3">
                <button
                  onClick={() => {
                    // Save booking state
                    localStorage.setItem('bookingState', JSON.stringify({
                      selectedService,
                      selectedDate,
                      selectedSlot,
                      paymentMethod,
                      step
                    }));
                    setShowAuthModal(false);
                    navigate('/login?redirect=/book');
                  }}
                  className="w-full bg-black dark:bg-white text-white dark:text-black py-3 rounded-lg font-semibold flex items-center justify-center hover:opacity-90 transition-opacity"
                >
                  <LogIn size={20} className="mr-2" />
                  Login
                </button>

                <button
                  onClick={() => {
                    // Save booking state
                    localStorage.setItem('bookingState', JSON.stringify({
                      selectedService,
                      selectedDate,
                      selectedSlot,
                      paymentMethod,
                      step
                    }));
                    setShowAuthModal(false);
                    navigate('/login?redirect=/book');
                  }}
                  className="w-full bg-accent text-black py-3 rounded-lg font-semibold flex items-center justify-center hover:bg-accent/90 transition-colors"
                >
                  <UserPlus size={20} className="mr-2" />
                  Sign Up
                </button>
              </div>

              {/* Divider */}
              <div className="my-6 text-center text-gray-500 text-sm">
                You can also continue browsing services without logging in
              </div>

              <button
                onClick={() => setShowAuthModal(false)}
                className="w-full text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 py-2 rounded-lg transition-colors"
              >
                Continue Browsing
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

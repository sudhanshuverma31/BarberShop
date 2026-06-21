import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { RootState } from '../store';
import { logoutUser } from '../store/slices/authSlice';
import { api } from '../utils/axios';
import { Package, Clock, XCircle, Star, LogOut } from 'lucide-react';
import { ReviewModal } from '../components/ReviewModal';
import toast from 'react-hot-toast';

export const DashboardPage: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'upcoming' | 'past' | 'orders'>('upcoming');
  
  const [appointments, setAppointments] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState('');

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments/my?limit=50');
      setAppointments(res.data.appointments);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders/my?limit=50');
      setOrders(res.data.orders);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAppointments();
    fetchOrders();
  }, []);

  const handleCancel = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await api.patch(`/appointments/${id}/cancel`);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    }
  };

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      dispatch(logoutUser());
      navigate('/');
      toast.success('Logged out successfully');
    } catch (err) {
      toast.error('Logout failed');
    }
  };

  const now = new Date();
  
  const upcomingAppointments = appointments.filter(a => new Date(a.date) >= now && a.status !== 'cancelled');
  const pastAppointments = appointments.filter(a => new Date(a.date) < now || a.status === 'cancelled');

  return (
    <div className="min-h-screen pt-24 pb-12 px-4 bg-background-light dark:bg-background-dark">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
        
        {/* Profile Sidebar */}
        <div className="lg:w-1/4">
          <div className="bg-white dark:bg-gray-900 rounded-lg p-6 shadow text-center sticky top-24">
            <div className="w-24 h-24 mx-auto rounded-full bg-accent text-black flex items-center justify-center text-3xl font-serif font-bold mb-4">
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <h2 className="text-xl font-bold">{user?.name}</h2>
            <p className="text-gray-500 mb-6">{user?.email}</p>
            <div className="space-y-2">
              <button className="w-full py-2 border border-gray-300 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                Edit Profile
              </button>
              <button 
                onClick={handleLogout}
                className="w-full py-2 bg-red-500 hover:bg-red-600 text-white rounded transition flex items-center justify-center gap-2"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="lg:w-3/4">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow overflow-hidden">
            
            {/* Tabs */}
            <div className="flex border-b border-gray-200 dark:border-gray-800">
              <button 
                onClick={() => setActiveTab('upcoming')}
                className={`flex-1 py-4 font-bold text-center border-b-2 transition-colors ${activeTab === 'upcoming' ? 'border-accent text-accent' : 'border-transparent hover:bg-gray-50 dark:hover:bg-gray-800'}`}
              >
                Upcoming Appointments
              </button>
              <button 
                onClick={() => setActiveTab('past')}
                className={`flex-1 py-4 font-bold text-center border-b-2 transition-colors ${activeTab === 'past' ? 'border-accent text-accent' : 'border-transparent hover:bg-gray-50 dark:hover:bg-gray-800'}`}
              >
                Past Appointments
              </button>
              <button 
                onClick={() => setActiveTab('orders')}
                className={`flex-1 py-4 font-bold text-center border-b-2 transition-colors ${activeTab === 'orders' ? 'border-accent text-accent' : 'border-transparent hover:bg-gray-50 dark:hover:bg-gray-800'}`}
              >
                Orders
              </button>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {activeTab === 'upcoming' && (
                <div className="space-y-4">
                  {upcomingAppointments.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No upcoming appointments.</p>
                  ) : (
                    upcomingAppointments.map(apt => (
                      <div key={apt._id} className="flex flex-col sm:flex-row justify-between items-center p-4 border border-gray-200 dark:border-gray-800 rounded-lg">
                        <div className="flex items-center gap-4 mb-4 sm:mb-0">
                          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded flex flex-col items-center justify-center text-accent">
                            <span className="text-xl font-bold">{new Date(apt.date).getDate()}</span>
                            <span className="text-xs uppercase">{new Date(apt.date).toLocaleString('default', { month: 'short' })}</span>
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">{apt.serviceId?.name || 'Service'}</h3>
                            <p className="text-sm text-gray-500 flex items-center gap-1"><Clock size={14}/> {apt.timeSlot}</p>
                            <span className="inline-block mt-1 px-2 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-500 text-xs rounded-full capitalize">
                              {apt.status}
                            </span>
                          </div>
                        </div>
                        <button 
                          onClick={() => handleCancel(apt._id)}
                          className="text-red-500 hover:text-red-700 flex items-center gap-1 text-sm font-medium"
                        >
                          <XCircle size={16} /> Cancel
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'past' && (
                <div className="space-y-4">
                  {pastAppointments.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No past appointments.</p>
                  ) : (
                    pastAppointments.map(apt => (
                      <div key={apt._id} className="flex flex-col sm:flex-row justify-between items-center p-4 border border-gray-200 dark:border-gray-800 rounded-lg opacity-75">
                        <div className="flex items-center gap-4">
                          <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded flex flex-col items-center justify-center text-gray-500">
                            <span className="text-xl font-bold">{new Date(apt.date).getDate()}</span>
                            <span className="text-xs uppercase">{new Date(apt.date).toLocaleString('default', { month: 'short' })}</span>
                          </div>
                          <div>
                            <h3 className="font-bold text-lg">{apt.serviceId?.name || 'Service'}</h3>
                            <p className="text-sm text-gray-500 flex items-center gap-1"><Clock size={14}/> {apt.timeSlot}</p>
                            <span className={`inline-block mt-1 px-2 py-1 text-xs rounded-full capitalize ${apt.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-500' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-500'}`}>
                              {apt.status}
                            </span>
                          </div>
                        </div>
                        {apt.status === 'completed' && (
                          <button 
                            onClick={() => { setSelectedAppointmentId(apt._id); setReviewModalOpen(true); }}
                            className="mt-4 sm:mt-0 px-4 py-2 border border-accent text-accent hover:bg-accent hover:text-black transition-colors rounded text-sm font-medium flex items-center gap-1"
                          >
                            <Star size={16} /> Leave Review
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-4">
                  {orders.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No orders placed yet.</p>
                  ) : (
                    orders.map(order => (
                      <div key={order._id} className="p-4 border border-gray-200 dark:border-gray-800 rounded-lg">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <p className="text-xs text-gray-500 mb-1">Order #{order._id.slice(-8).toUpperCase()}</p>
                            <p className="font-bold">${order.totalAmount.toFixed(2)}</p>
                          </div>
                          <span className="inline-block mt-1 px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-500 text-xs rounded-full capitalize">
                            {order.status}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {order.items.map((item: any, idx: number) => (
                            <div key={idx} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <Package size={14} /> {item.quantity}x {item.name}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {reviewModalOpen && (
        <ReviewModal 
          appointmentId={selectedAppointmentId} 
          onClose={() => setReviewModalOpen(false)} 
          onSuccess={() => { setReviewModalOpen(false); fetchAppointments(); }} 
        />
      )}
    </div>
  );
};

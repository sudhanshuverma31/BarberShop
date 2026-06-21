import React, { useEffect, useState } from 'react';
import { api } from '@/utils/axios';
import { Users, DollarSign, Calendar, Star } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<any>({
    todayAppointments: 0,
    totalRevenue: 0,
    pendingPayments: 0,
    avgRating: 0
  });
  
  const [recentAppointments, setRecentAppointments] = useState<any[]>([]);

  useEffect(() => {
    // In a real scenario, this would be a dedicated stats endpoint
    // We'll mock the aggregated data for the UI using existing endpoints
    const fetchStats = async () => {
      try {
        const [apptsRes, reviewsRes, paymentsRes] = await Promise.all([
          api.get('/appointments/admin/all?limit=10'),
          api.get('/reviews/stats'),
          api.get('/payments/history')
        ]);
        
        const appts = apptsRes.data.appointments || [];
        const reviews = reviewsRes.data.stats;
        const payments = paymentsRes.data.payments || [];
        
        setRecentAppointments(appts.slice(0, 5));
        
        setStats({
          todayAppointments: appts.filter((a: any) => new Date(a.date).toDateString() === new Date().toDateString()).length,
          totalRevenue: payments.filter((p: any) => p.paymentStatus === 'paid').reduce((sum: number, p: any) => sum + (p.serviceId?.price || 0), 0),
          pendingPayments: payments.filter((p: any) => p.paymentStatus === 'unpaid').length,
          avgRating: reviews?.averageRating || 0
        });
        
      } catch (err) {
        console.error(err);
      }
    };
    
    fetchStats();
  }, []);

  // Mock data for charts
  const barData = [
    { name: 'Mon', appointments: 4 },
    { name: 'Tue', appointments: 6 },
    { name: 'Wed', appointments: 8 },
    { name: 'Thu', appointments: 5 },
    { name: 'Fri', appointments: 12 },
    { name: 'Sat', appointments: 15 },
    { name: 'Sun', appointments: 0 },
  ];

  const pieData = [
    { name: 'Online', value: 400 },
    { name: 'Cash', value: 300 },
  ];
  const COLORS = ['#c9a84c', '#111111'];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-serif font-bold mb-6">Dashboard Overview</h2>
      
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium text-sm">Today's Appts</h3>
            <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-500 flex items-center justify-center">
              <Calendar size={20} />
            </div>
          </div>
          <p className="text-3xl font-bold">{stats.todayAppointments}</p>
        </div>
        
        <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium text-sm">Total Revenue (Month)</h3>
            <div className="w-10 h-10 rounded-full bg-green-50 dark:bg-green-900/20 text-green-500 flex items-center justify-center">
              <DollarSign size={20} />
            </div>
          </div>
          <p className="text-3xl font-bold">${stats.totalRevenue.toFixed(2)}</p>
        </div>
        
        <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium text-sm">Pending Payments</h3>
            <div className="w-10 h-10 rounded-full bg-yellow-50 dark:bg-yellow-900/20 text-yellow-500 flex items-center justify-center">
              <Users size={20} />
            </div>
          </div>
          <p className="text-3xl font-bold">{stats.pendingPayments}</p>
        </div>
        
        <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-gray-500 font-medium text-sm">Average Rating</h3>
            <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-900/20 text-accent flex items-center justify-center">
              <Star size={20} />
            </div>
          </div>
          <p className="text-3xl font-bold">{stats.avgRating.toFixed(1)} / 5.0</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="font-bold mb-6 font-serif">Appointments (Last 7 Days)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip cursor={{fill: 'rgba(0,0,0,0.05)'}} />
                <Bar dataKey="appointments" fill="#c9a84c" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="font-bold mb-6 font-serif">Revenue Split</h3>
          <div className="h-72 flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-4">
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-accent rounded-full"></div><span className="text-sm">Online</span></div>
              <div className="flex items-center gap-2"><div className="w-3 h-3 bg-gray-900 rounded-full"></div><span className="text-sm">Cash</span></div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Appointments */}
      <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800">
        <h3 className="font-bold mb-6 font-serif">Recent Appointments</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-500 text-sm">
                <th className="pb-3 font-medium">Client</th>
                <th className="pb-3 font-medium">Service</th>
                <th className="pb-3 font-medium">Date & Time</th>
                <th className="pb-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentAppointments.map((apt: any) => (
                <tr key={apt._id} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
                  <td className="py-4">
                    <div className="font-medium">{apt.userId?.name}</div>
                    <div className="text-xs text-gray-500">{apt.userId?.email}</div>
                  </td>
                  <td className="py-4 text-sm">{apt.serviceId?.name}</td>
                  <td className="py-4 text-sm">
                    {new Date(apt.date).toLocaleDateString()} at {apt.timeSlot}
                  </td>
                  <td className="py-4">
                    <span className={`px-2 py-1 text-xs rounded-full capitalize ${
                      apt.status === 'completed' ? 'bg-green-100 text-green-800' :
                      apt.status === 'confirmed' ? 'bg-blue-100 text-blue-800' :
                      apt.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {apt.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { api } from '@/utils/axios';
import toast from 'react-hot-toast';

export const AdminAppointmentsPage: React.FC = () => {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments/admin/all', {
        params: { date: dateFilter, status: statusFilter }
      });
      setAppointments(res.data.appointments);
    } catch (err) {
      toast.error('Failed to fetch appointments');
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [dateFilter, statusFilter]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.patch(`/appointments/admin/${id}`, { status });
      toast.success('Status updated');
      fetchAppointments();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-serif font-bold mb-6">Manage Appointments</h2>
      
      <div className="flex gap-4 mb-6">
        <input 
          type="date" 
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="p-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900 text-black dark:text-white"
        />
        <select 
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="p-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-gray-900 text-black dark:text-white"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <button onClick={() => { setDateFilter(''); setStatusFilter(''); }} className="px-4 py-2 border rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-black dark:text-white">Clear</button>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-800 text-gray-500 text-sm bg-gray-50 dark:bg-gray-800/50">
              <th className="p-4 font-medium">Client</th>
              <th className="p-4 font-medium">Service</th>
              <th className="p-4 font-medium">Date & Time</th>
              <th className="p-4 font-medium">Status</th>
              <th className="p-4 font-medium">Payment</th>
              <th className="p-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((apt: any) => (
              <tr key={apt._id} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
                <td className="p-4">
                  <div className="font-medium">{apt.userId?.name}</div>
                  <div className="text-xs text-gray-500">{apt.userId?.email}</div>
                </td>
                <td className="p-4 text-sm">{apt.serviceId?.name}</td>
                <td className="p-4 text-sm">
                  {new Date(apt.date).toLocaleDateString()} <br/> {apt.timeSlot}
                </td>
                <td className="p-4">
                  <select 
                    value={apt.status}
                    onChange={(e) => updateStatus(apt._id, e.target.value)}
                    className="text-sm p-1 border rounded bg-transparent"
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
                <td className="p-4 text-sm capitalize">
                  {apt.paymentMethod} <br/> 
                  <span className={apt.paymentStatus === 'paid' ? 'text-green-500' : 'text-red-500'}>{apt.paymentStatus}</span>
                </td>
                <td className="p-4">
                  <button 
                    onClick={() => updateStatus(apt._id, 'completed')}
                    disabled={apt.status === 'completed'}
                    className="text-xs px-2 py-1 bg-accent text-black rounded disabled:opacity-50"
                  >
                    Mark Done
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

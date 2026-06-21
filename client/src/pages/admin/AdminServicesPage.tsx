import React, { useEffect, useState } from 'react';
import { api } from '@/utils/axios';
import toast from 'react-hot-toast';

export const AdminServicesPage: React.FC = () => {
  const [services, setServices] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', price: '', duration: '' });
  const [file, setFile] = useState<File | null>(null);

  const fetchServices = async () => {
    try {
      const res = await api.get('/shop/services');
      setServices(res.data.services);
    } catch (err) {
      toast.error('Failed to fetch services');
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(formData).forEach(([key, val]) => data.append(key, val));
    data.append('isActive', 'true');
    if (file) data.append('image', file);

    try {
      await api.post('/shop/admin/services', data);
      toast.success('Service created');
      setIsModalOpen(false);
      setFormData({ name: '', description: '', price: '', duration: '' });
      setFile(null);
      fetchServices();
    } catch (err) {
      toast.error('Failed to create service');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete service?')) return;
    try {
      await api.delete(`/shop/admin/services/${id}`);
      toast.success('Service deleted');
      fetchServices();
    } catch (err) {
      toast.error('Failed to delete service');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-serif font-bold">Manage Services</h2>
        <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded">
          Add Service
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {services.map((s: any) => (
          <div key={s._id} className="bg-white dark:bg-gray-900 rounded-lg shadow border border-gray-100 p-4">
            <img src={s.imageUrl || 'https://via.placeholder.com/150'} alt={s.name} className="w-full h-40 object-cover rounded mb-4" />
            <h3 className="font-bold text-lg">{s.name}</h3>
            <p className="text-gray-500 text-sm mb-2">{s.duration} Min • ${s.price}</p>
            <div className="flex gap-2 mt-4">
              <button onClick={() => handleDelete(s._id)} className="flex-1 px-3 py-1 bg-red-100 text-red-600 rounded text-sm hover:bg-red-200">Delete</button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-lg w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Add New Service</h3>
            <form onSubmit={handleSubmit} className="space-y-4 text-black">
              <input type="text" placeholder="Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded" />
              <textarea placeholder="Description" required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-2 border rounded"></textarea>
              <input type="number" placeholder="Price" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full p-2 border rounded" />
              <input type="number" placeholder="Duration (min)" required value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} className="w-full p-2 border rounded" />
              <input type="file" accept="image/*" onChange={e => setFile(e.target.files?.[0] || null)} className="w-full p-2 border rounded dark:text-white text-black" />
              
              <div className="flex justify-end gap-2 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded dark:text-white text-black">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-accent text-black rounded font-bold">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

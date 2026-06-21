import React, { useEffect, useState } from 'react';
import { api } from '@/utils/axios';
import toast from 'react-hot-toast';

interface ShopSettings {
  shopName: string;
  address: string;
  phone: string;
  email: string;
  description: string;
  openingTime: string;
  closingTime: string;
  slotDuration: number;
  closedDays: number[];
  isOpen: boolean;
}

export const AdminShopSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<ShopSettings>({
    shopName: '', address: '', phone: '', email: '', description: '',
    openingTime: '09:00', closingTime: '18:00', slotDuration: 30, closedDays: [], isOpen: true
  });

  const fetchSettings = async () => {
    try {
      const res = await api.get('/shop/settings');
      if (res.data.settings) {
        setSettings(res.data.settings);
      }
    } catch (err) {
      toast.error('Failed to fetch settings');
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setSettings((prev: ShopSettings) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (dayIndex: number) => {
    setSettings((prev: ShopSettings) => {
      const newDays = prev.closedDays.includes(dayIndex)
        ? prev.closedDays.filter((d: number) => d !== dayIndex)
        : [...prev.closedDays, dayIndex];
      return { ...prev, closedDays: newDays };
    });
  };

  const handleSave = async () => {
    try {
      await api.patch('/shop/admin/settings', settings);
      toast.success('Settings updated successfully');
    } catch (err) {
      toast.error('Failed to update settings');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-2xl font-serif font-bold mb-6">Shop Settings</h2>
      
      <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-100">
        <h3 className="font-bold mb-4">General Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Shop Name</label>
            <input type="text" name="shopName" value={settings.shopName} onChange={handleChange} className="w-full p-2 border rounded bg-transparent" />
          </div>
          <div>
            <label className="block text-sm mb-1">Email</label>
            <input type="email" name="email" value={settings.email} onChange={handleChange} className="w-full p-2 border rounded bg-transparent" />
          </div>
          <div>
            <label className="block text-sm mb-1">Phone</label>
            <input type="text" name="phone" value={settings.phone} onChange={handleChange} className="w-full p-2 border rounded bg-transparent" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm mb-1">Address</label>
            <input type="text" name="address" value={settings.address} onChange={handleChange} className="w-full p-2 border rounded bg-transparent" />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 p-6 rounded-lg shadow-sm border border-gray-100">
        <h3 className="font-bold mb-4">Business Hours</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm mb-1">Opening Time</label>
            <input type="time" name="openingTime" value={settings.openingTime} onChange={handleChange} className="w-full p-2 border rounded bg-transparent" />
          </div>
          <div>
            <label className="block text-sm mb-1">Closing Time</label>
            <input type="time" name="closingTime" value={settings.closingTime} onChange={handleChange} className="w-full p-2 border rounded bg-transparent" />
          </div>
          <div>
            <label className="block text-sm mb-1">Slot Duration (min)</label>
            <select name="slotDuration" value={settings.slotDuration} onChange={handleChange} className="w-full p-2 border rounded bg-transparent">
              <option value="15">15</option>
              <option value="30">30</option>
              <option value="45">45</option>
              <option value="60">60</option>
            </select>
          </div>
        </div>
        
        <div>
          <label className="block text-sm mb-2">Closed Days</label>
          <div className="flex gap-4 flex-wrap">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, i) => (
              <label key={i} className="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  checked={settings.closedDays.includes(i)}
                  onChange={() => handleCheckboxChange(i)}
                />
                {day}
              </label>
            ))}
          </div>
        </div>
      </div>

      <button onClick={handleSave} className="px-6 py-3 bg-accent text-black font-bold rounded shadow-lg hover:scale-105 transition-transform">
        Save Settings
      </button>
    </div>
  );
};

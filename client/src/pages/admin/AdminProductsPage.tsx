import React, { useEffect, useState } from 'react';
import { api } from '@/utils/axios';
import toast from 'react-hot-toast';

export const AdminProductsPage: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', description: '', price: '', stock: '', category: '' });
  const [file, setFile] = useState<File | null>(null);

  const fetchProducts = async () => {
    try {
      const res = await api.get('/products');
      setProducts(res.data.products);
    } catch (err) {
      toast.error('Failed to fetch products');
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData();
    Object.entries(formData).forEach(([key, val]) => data.append(key, val));
    if (file) data.append('image', file);

    try {
      await api.post('/admin/products', data);
      toast.success('Product created');
      setIsModalOpen(false);
      setFormData({ name: '', description: '', price: '', stock: '', category: '' });
      setFile(null);
      fetchProducts();
    } catch (err) {
      toast.error('Failed to create product');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-serif font-bold">Manage Products</h2>
        <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-black dark:bg-white text-white dark:text-black rounded">
          Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {products.map((p: any) => (
          <div key={p._id} className="bg-white dark:bg-gray-900 rounded-lg shadow border border-gray-100 p-4">
            <img src={p.imageUrl || 'https://via.placeholder.com/150'} alt={p.name} className="w-full h-32 object-cover rounded mb-4" />
            <h3 className="font-bold">{p.name}</h3>
            <p className="text-gray-500 text-sm mb-2">${p.price} • Stock: {p.stock}</p>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-lg w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Add New Product</h3>
            <form onSubmit={handleSubmit} className="space-y-4 text-black">
              <input type="text" placeholder="Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded" />
              <textarea placeholder="Description" required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full p-2 border rounded"></textarea>
              <input type="number" placeholder="Price" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="w-full p-2 border rounded" />
              <input type="number" placeholder="Stock" required value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} className="w-full p-2 border rounded" />
              <input type="text" placeholder="Category" required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full p-2 border rounded" />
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

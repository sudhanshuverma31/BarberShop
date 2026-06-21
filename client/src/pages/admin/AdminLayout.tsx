import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Calendar, Scissors, Package, 
  CreditCard, Star, MessageSquare, Settings, LogOut, Sun, Moon 
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { logoutUser } from '@/store/slices/authSlice';
import { toggleTheme } from '@/store/slices/themeSlice';
import { api } from '@/utils/axios';
import toast from 'react-hot-toast';

export const AdminLayout: React.FC = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const { mode } = useSelector((state: RootState) => state.theme);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
      dispatch(logoutUser());
      navigate('/');
    } catch (err) {
      toast.error('Logout failed');
    }
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} />, exact: true },
    { name: 'Appointments', path: '/admin/appointments', icon: <Calendar size={20} /> },
    { name: 'Services', path: '/admin/services', icon: <Scissors size={20} /> },
    { name: 'Products', path: '/admin/products', icon: <Package size={20} /> },
    { name: 'Orders', path: '/admin/orders', icon: <CreditCard size={20} /> },
    { name: 'Reviews', path: '/admin/reviews', icon: <Star size={20} /> },
    { name: 'Payment History', path: '/admin/payments', icon: <CreditCard size={20} /> },
    { name: 'Live Chat', path: '/admin/chat', icon: <MessageSquare size={20} /> },
    { name: 'Shop Settings', path: '/admin/settings', icon: <Settings size={20} /> },
  ];

  // Check if user is admin
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-[#0a0a0a]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-500 mb-4">Access Denied</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">You must be an admin to access this page.</p>
          <a href="/" className="text-accent hover:underline font-semibold">Go back home</a>
        </div>
      </div>
    );
  }

  console.log('✅ Admin Access Granted');
  console.log('User:', user);

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-[#0a0a0a] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white dark:bg-[#111111] border-r border-gray-200 dark:border-gray-800 flex flex-col fixed h-full z-10">
        <div className="p-6 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
          <h1 className="text-xl font-serif font-bold tracking-widest text-accent">BARBERPRO</h1>
        </div>
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-3">
            {navItems.map(item => (
              <li key={item.name}>
                <NavLink 
                  to={item.path} 
                  end={item.exact}
                  className={({ isActive }) => 
                    `flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors ${
                      isActive 
                        ? 'bg-accent text-black' 
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`
                  }
                >
                  {item.icon}
                  {item.name}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-lg font-medium transition-colors"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 flex flex-col min-h-screen">
        <header className="h-16 bg-white dark:bg-[#111111] border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-8 sticky top-0 z-10">
          <h2 className="font-bold text-lg text-gray-800 dark:text-gray-200">Admin Portal</h2>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => dispatch(toggleTheme())}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {mode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-gray-200 dark:border-gray-800">
              <div className="w-8 h-8 rounded-full bg-accent text-black flex items-center justify-center font-bold font-serif text-sm">
                {user.name.charAt(0)}
              </div>
              <span className="font-medium text-sm hidden sm:block">{user.name}</span>
            </div>
          </div>
        </header>
        
        <div className="p-8 flex-1 overflow-auto bg-gray-50 dark:bg-[#0a0a0a]">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

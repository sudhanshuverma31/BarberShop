import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { io, Socket } from 'socket.io-client';

export const ChatWidget: React.FC = () => {
  const { user, token } = useSelector((state: RootState) => state.auth);
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // In a real app, this should be an actual admin ID retrieved from an API
  const ADMIN_ID = 'admin'; 

  useEffect(() => {
    if (user && token) {
      socketRef.current = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000', {
        auth: { token }
      });

      socketRef.current.on('connect', () => {
        // Fetch history
        socketRef.current?.emit('get_history', { otherUserId: ADMIN_ID, page: 1 }, (res: any) => {
          if (res.success) {
            setMessages(res.messages);
            const unread = res.messages.filter((m: any) => !m.isRead && m.recipientId === user._id).length;
            setUnreadCount(unread);
          }
        });
      });

      socketRef.current.on('message_received', (msg) => {
        setMessages(prev => [...prev, msg]);
        if (!isOpen) {
          setUnreadCount(prev => prev + 1);
        } else {
          socketRef.current?.emit('mark_read', { senderId: msg.senderId });
        }
      });

      socketRef.current.on('message_sent', (msg) => {
        setMessages(prev => [...prev, msg]);
      });

      return () => {
        socketRef.current?.disconnect();
      };
    }
  }, [user, token]);

  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      socketRef.current?.emit('mark_read', { senderId: ADMIN_ID });
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !socketRef.current) return;
    
    socketRef.current.emit('send_message', { recipientId: ADMIN_ID, content: input });
    setInput('');
  };

  if (!user || user.role === 'admin') return null; // Admin has a separate page

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Button */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          className="w-16 h-16 bg-accent text-black rounded-full shadow-2xl flex items-center justify-center hover:scale-105 transition-transform relative"
        >
          <MessageCircle size={28} />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center border-2 border-background-light">
              {unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="w-80 sm:w-96 h-[500px] bg-white dark:bg-gray-900 rounded-lg shadow-2xl flex flex-col overflow-hidden border border-gray-200 dark:border-gray-800">
          <div className="bg-black text-white p-4 flex justify-between items-center">
            <div>
              <h3 className="font-serif font-bold text-lg">BarberPro Support</h3>
              <p className="text-xs text-accent">Typically replies instantly</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-white">
              <X size={20} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-950">
            {messages.map((m, idx) => {
              const isMine = m.senderId === user._id;
              return (
                <div key={idx} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] p-3 rounded-2xl text-sm ${isMine ? 'bg-accent text-black rounded-br-sm' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-bl-sm'}`}>
                    {m.content}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="p-3 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex items-center gap-2">
            <input 
              type="text" 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 p-2 bg-gray-100 dark:bg-gray-800 rounded-full border-none focus:ring-1 focus:ring-accent outline-none text-sm px-4"
            />
            <button type="submit" disabled={!input.trim()} className="p-2 bg-black dark:bg-white text-white dark:text-black rounded-full disabled:opacity-50">
              <Send size={18} className="ml-0.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

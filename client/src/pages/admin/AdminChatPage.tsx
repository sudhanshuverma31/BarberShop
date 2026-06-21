import React, { useState, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { io, Socket } from 'socket.io-client';

export const AdminChatPage: React.FC = () => {
  const { token } = useSelector((state: RootState) => state.auth);
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeUserId, setActiveUserId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (token) {
      socketRef.current = io(import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000', {
        auth: { token }
      });

      socketRef.current.on('connect', () => {
        // Fetch conversations
        socketRef.current?.emit('get_conversations', {}, (res: any) => {
          if (res.success) {
            setConversations(res.conversations);
          }
        });
      });

      socketRef.current.on('message_received', (msg) => {
        if (msg.senderId === activeUserId) {
          setMessages(prev => [...prev, msg]);
          socketRef.current?.emit('mark_read', { senderId: msg.senderId });
        }
        // Refresh conversations to show new message preview/unread status
        socketRef.current?.emit('get_conversations', {}, (res: any) => {
          if (res.success) setConversations(res.conversations);
        });
      });

      socketRef.current.on('message_sent', (msg) => {
        setMessages(prev => [...prev, msg]);
      });

      return () => {
        socketRef.current?.disconnect();
      };
    }
  }, [token, activeUserId]);

  useEffect(() => {
    if (activeUserId && socketRef.current) {
      socketRef.current.emit('get_history', { otherUserId: activeUserId, page: 1 }, (res: any) => {
        if (res.success) {
          setMessages(res.messages);
          socketRef.current?.emit('mark_read', { senderId: activeUserId });
        }
      });
    }
  }, [activeUserId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeUserId || !socketRef.current) return;
    socketRef.current.emit('send_message', { recipientId: activeUserId, content: input });
    setInput('');
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-white dark:bg-gray-900 rounded-lg shadow border border-gray-100 dark:border-gray-800 overflow-hidden">
      
      {/* Sidebar - Conversations list */}
      <div className="w-1/3 border-r border-gray-100 dark:border-gray-800 flex flex-col">
        <div className="p-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="font-bold font-serif text-lg">Conversations</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          {conversations.map((conv) => (
            <div 
              key={conv.userId._id}
              onClick={() => setActiveUserId(conv.userId._id)}
              className={`p-4 border-b border-gray-100 dark:border-gray-800 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 ${activeUserId === conv.userId._id ? 'bg-accent/10' : ''}`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold">{conv.userId.name}</span>
                {conv.unreadCount > 0 && (
                  <span className="w-5 h-5 bg-accent text-black rounded-full flex items-center justify-center text-xs font-bold">
                    {conv.unreadCount}
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-500 truncate">{conv.lastMessage.content}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeUserId ? (
          <>
            <div className="p-4 border-b border-gray-100 dark:border-gray-800">
              <h3 className="font-bold">Chat with {conversations.find(c => c.userId._id === activeUserId)?.userId.name}</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-950">
              {messages.map((m, idx) => {
                const isMine = m.senderId === 'admin';
                return (
                  <div key={idx} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] p-3 rounded-2xl text-sm ${isMine ? 'bg-black text-white dark:bg-white dark:text-black rounded-br-sm' : 'bg-gray-200 dark:bg-gray-800 text-black dark:text-white rounded-bl-sm'}`}>
                      {m.content}
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="p-4 border-t border-gray-100 dark:border-gray-800 flex gap-2">
              <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-transparent"
              />
              <button type="submit" className="px-6 py-3 bg-accent text-black font-bold rounded-lg">Send</button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            Select a conversation to start chatting
          </div>
        )}
      </div>
    </div>
  );
};

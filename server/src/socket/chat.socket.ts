import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';
import { verifyAccessToken } from '../utils/jwt';
import { User, IUser } from '../models/User.model';
import { Message } from '../models/Message.model';

const messageRateLimits = new Map<string, { count: number; lastReset: number }>();
const MESSAGE_LIMIT = 30; // 30 messages per minute
const LIMIT_WINDOW = 60 * 1000;

export const setupSocket = (httpServer: HTTPServer) => {
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      if (!token) return next(new Error('Authentication error'));

      const decoded = verifyAccessToken(token) as { id: string, role: string };
      const user = await User.findById(decoded.id).select('-password');
      if (!user) return next(new Error('User not found'));

      socket.data.user = user;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const user: IUser = socket.data.user;

    // Join their own private room
    socket.join(user.id.toString());

    socket.on('admin_join', () => {
      if (user.role === 'admin') {
        // In a real large scale app, joining all rooms might not scale,
        // but for a small barbershop app, an admin can subscribe to a generic 'admin' room
        // and users can send messages to the 'admin' room.
        // For simplicity, we'll have the admin join a specific 'admin' room
        socket.join('admin');
      }
    });

    socket.on('send_message', async (data: { recipientId: string, content: string }) => {
      // Rate limiting
      const now = Date.now();
      let rl = messageRateLimits.get(user.id.toString()) || { count: 0, lastReset: now };
      
      if (now - rl.lastReset > LIMIT_WINDOW) {
        rl.count = 0;
        rl.lastReset = now;
      }
      
      if (rl.count >= MESSAGE_LIMIT) {
        socket.emit('error', { message: 'Rate limit exceeded' });
        // Optional: disconnect
        // socket.disconnect();
        return;
      }
      
      rl.count++;
      messageRateLimits.set(user.id.toString(), rl);

      try {
        const msg = await Message.create({
          senderId: user.id,
          recipientId: data.recipientId, // if recipient is admin, the client should pass an admin user ID
          content: data.content
        });

        // Emit to recipient room
        io.to(data.recipientId.toString()).emit('message_received', msg);
        
        // Also emit back to sender to confirm
        socket.emit('message_sent', msg);

      } catch (err) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('mark_read', async (data: { senderId: string }) => {
      try {
        await Message.updateMany(
          { senderId: data.senderId, recipientId: user.id, isRead: false },
          { $set: { isRead: true } }
        );
      } catch (e) {
        console.error(e);
      }
    });

    socket.on('get_history', async (data: { otherUserId: string, page: number }, callback) => {
       const limit = 20;
       const page = data.page || 1;
       try {
         const messages = await Message.find({
           $or: [
             { senderId: user.id, recipientId: data.otherUserId },
             { senderId: data.otherUserId, recipientId: user.id }
           ]
         })
         .sort({ createdAt: -1 })
         .skip((page - 1) * limit)
         .limit(limit);

         callback({ success: true, messages: messages.reverse() }); // Return chronological for UI
       } catch (e) {
         callback({ success: false, message: 'Error fetching history' });
       }
    });

    socket.on('disconnect', () => {
      // cleanup if necessary
    });
  });

  return io;
};

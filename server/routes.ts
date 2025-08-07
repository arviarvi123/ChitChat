import type { Express, Request } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { insertUserSchema, insertMessageSchema, insertInvitationSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import { v4 as uuidv4 } from "uuid";

// Configure multer for file uploads
const upload = multer({
  dest: "uploads/",
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
});

interface AuthenticatedRequest extends Request {
  user?: { id: string };
}

declare global {
  namespace Express {
    interface Request {
      user?: { id: string };
    }
  }
}

// Simple session middleware (replace with proper session management in production)
const authenticateUser = async (req: any, res: any, next: any) => {
  const userId = req.headers.authorization?.replace("Bearer ", "");
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  const user = await storage.getUser(userId);
  if (!user) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  
  req.user = { id: userId };
  next();
};

interface WebSocketWithUser extends WebSocket {
  userId?: string;
  roomId?: string;
}

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  
  // WebSocket server
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  // Store active connections
  const activeConnections = new Map<string, WebSocketWithUser>();
  const roomConnections = new Map<string, Set<string>>();
  
  wss.on('connection', (ws: WebSocketWithUser) => {
    ws.on('message', async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        switch (message.type) {
          case 'authenticate':
            const user = await storage.getUser(message.userId);
            if (user) {
              ws.userId = message.userId;
              activeConnections.set(message.userId, ws);
              await storage.updateUserOnlineStatus(message.userId, true);
              
              // Notify friends about online status
              const friends = await storage.getFriends(message.userId);
              friends.forEach(friend => {
                const friendWs = activeConnections.get(friend.id);
                if (friendWs && friendWs.readyState === WebSocket.OPEN) {
                  friendWs.send(JSON.stringify({
                    type: 'friend_online',
                    userId: message.userId,
                    user: user
                  }));
                }
              });
            }
            break;
            
          case 'join_room':
            if (ws.userId) {
              ws.roomId = message.roomId;
              if (!roomConnections.has(message.roomId)) {
                roomConnections.set(message.roomId, new Set());
              }
              roomConnections.get(message.roomId)!.add(ws.userId);
              
              // Broadcast to room members
              const roomMembers = roomConnections.get(message.roomId);
              if (roomMembers) {
                roomMembers.forEach(memberId => {
                  const memberWs = activeConnections.get(memberId);
                  if (memberWs && memberWs.readyState === WebSocket.OPEN && memberId !== ws.userId) {
                    memberWs.send(JSON.stringify({
                      type: 'user_joined_room',
                      userId: ws.userId,
                      roomId: message.roomId
                    }));
                  }
                });
              }
            }
            break;
            
          case 'leave_room':
            if (ws.userId && ws.roomId) {
              const roomMembers = roomConnections.get(ws.roomId);
              if (roomMembers) {
                roomMembers.delete(ws.userId);
                roomMembers.forEach(memberId => {
                  const memberWs = activeConnections.get(memberId);
                  if (memberWs && memberWs.readyState === WebSocket.OPEN) {
                    memberWs.send(JSON.stringify({
                      type: 'user_left_room',
                      userId: ws.userId,
                      roomId: ws.roomId
                    }));
                  }
                });
              }
              ws.roomId = undefined;
            }
            break;
            
          case 'send_message':
            if (ws.userId && message.roomId) {
              const newMessage = await storage.createMessage({
                content: message.content,
                type: message.messageType || 'text',
                roomId: message.roomId,
                senderId: ws.userId,
                fileUrl: message.fileUrl,
                fileName: message.fileName,
                fileSize: message.fileSize,
                metadata: message.metadata
              });
              
              // Get message with sender info
              const sender = await storage.getUser(ws.userId);
              const messageWithSender = {
                ...newMessage,
                sender
              };
              
              // Broadcast to room members
              const roomMembers = roomConnections.get(message.roomId);
              if (roomMembers) {
                roomMembers.forEach(memberId => {
                  const memberWs = activeConnections.get(memberId);
                  if (memberWs && memberWs.readyState === WebSocket.OPEN) {
                    memberWs.send(JSON.stringify({
                      type: 'new_message',
                      message: messageWithSender
                    }));
                  }
                });
              }
            }
            break;
            
          case 'webrtc_offer':
          case 'webrtc_answer':
          case 'webrtc_ice_candidate':
            // Forward WebRTC signaling messages
            if (message.targetUserId) {
              const targetWs = activeConnections.get(message.targetUserId);
              if (targetWs && targetWs.readyState === WebSocket.OPEN) {
                targetWs.send(JSON.stringify({
                  ...message,
                  fromUserId: ws.userId
                }));
              }
            }
            break;
        }
      } catch (error) {
        console.error('WebSocket message error:', error);
      }
    });
    
    ws.on('close', async () => {
      if (ws.userId) {
        activeConnections.delete(ws.userId);
        await storage.updateUserOnlineStatus(ws.userId, false);
        
        // Remove from room connections
        if (ws.roomId) {
          const roomMembers = roomConnections.get(ws.roomId);
          if (roomMembers) {
            roomMembers.delete(ws.userId);
          }
        }
        
        // Notify friends about offline status
        const friends = await storage.getFriends(ws.userId);
        friends.forEach(friend => {
          const friendWs = activeConnections.get(friend.id);
          if (friendWs && friendWs.readyState === WebSocket.OPEN) {
            friendWs.send(JSON.stringify({
              type: 'friend_offline',
              userId: ws.userId
            }));
          }
        });
      }
    });
  });

  // Authentication routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }
      
      const user = await storage.createUser(userData);
      const { password, ...userWithoutPassword } = user;
      
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const isValidPassword = await storage.validatePassword(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // User routes
  app.get('/api/user/:id', authenticateUser, async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put('/api/user/:id', authenticateUser, async (req, res) => {
    try {
      if (req.params.id !== req.user?.id) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      const user = await storage.updateUser(req.params.id, req.body);
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Friends routes
  app.get('/api/friends', authenticateUser, async (req, res) => {
    try {
      const friends = await storage.getFriends(req.user!.id);
      res.json(friends.map(friend => {
        const { password, ...friendWithoutPassword } = friend;
        return friendWithoutPassword;
      }));
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/friend-requests', authenticateUser, async (req, res) => {
    try {
      const requests = await storage.getFriendRequests(req.user!.id);
      res.json(requests.map(({ user, friendship }) => ({
        user: (({ password, ...rest }) => rest)(user),
        friendship
      })));
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/friend-request', authenticateUser, async (req, res) => {
    try {
      const { friendEmail } = req.body;
      
      const friend = await storage.getUserByEmail(friendEmail);
      if (!friend) {
        return res.status(404).json({ message: "User not found" });
      }
      
      if (friend.id === req.user!.id) {
        return res.status(400).json({ message: "Cannot add yourself as friend" });
      }
      
      const friendship = await storage.sendFriendRequest(req.user!.id, friend.id);
      res.json(friendship);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/friend-request/:friendId/accept', authenticateUser, async (req, res) => {
    try {
      await storage.acceptFriendRequest(req.user!.id, req.params.friendId);
      res.json({ message: "Friend request accepted" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.delete('/api/friend-request/:friendId', authenticateUser, async (req, res) => {
    try {
      await storage.rejectFriendRequest(req.user!.id, req.params.friendId);
      res.json({ message: "Friend request rejected" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Room routes
  app.get('/api/rooms', authenticateUser, async (req, res) => {
    try {
      const rooms = await storage.getRooms(req.user!.id);
      res.json(rooms);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/rooms/:id', authenticateUser, async (req, res) => {
    try {
      const room = await storage.getRoom(req.params.id);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      res.json(room);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get('/api/rooms/:id/members', authenticateUser, async (req, res) => {
    try {
      const members = await storage.getRoomMembers(req.params.id);
      res.json(members.map(member => {
        const { password, ...memberWithoutPassword } = member;
        return memberWithoutPassword;
      }));
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post('/api/rooms/:id/join', authenticateUser, async (req, res) => {
    try {
      await storage.joinRoom(req.params.id, req.user!.id);
      res.json({ message: "Joined room successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Message routes
  app.get('/api/rooms/:id/messages', authenticateUser, async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const messages = await storage.getMessages(req.params.id, limit);
      res.json(messages);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // File upload route
  app.post('/api/upload', authenticateUser, upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }
      
      const fileUrl = `/uploads/${req.file.filename}`;
      res.json({
        url: fileUrl,
        originalName: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Invitation routes
  app.post('/api/invitations', authenticateUser, async (req, res) => {
    try {
      const invitationData = insertInvitationSchema.parse({
        ...req.body,
        invitedBy: req.user!.id
      });
      
      const invitation = await storage.createInvitation(invitationData);
      res.json(invitation);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // User settings routes
  app.get('/api/user/settings', authenticateUser, async (req, res) => {
    try {
      const settings = await storage.getUserSettings(req.user!.id);
      res.json(settings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put('/api/user/settings', authenticateUser, async (req, res) => {
    try {
      const settings = await storage.updateUserSettings(req.user!.id, req.body);
      res.json(settings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Serve uploaded files
  app.use('/uploads', express.static('uploads'));

  return httpServer;
}

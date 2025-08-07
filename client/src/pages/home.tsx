import React, { useState, useEffect } from 'react';
import { Header } from '@/components/layout/header';
import { Sidebar } from '@/components/layout/sidebar';
import { ChatInterface } from '@/components/chat/chat-interface';
import { UserSettings } from '@/components/modals/user-settings';
import { AddFriend } from '@/components/modals/add-friend';
import { Games } from '@/components/modals/games';
import { Whiteboard } from '@/components/modals/whiteboard';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { socketManager } from '@/lib/socket';
import { Room, Message, User } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useQuery } from '@tanstack/react-query';

export default function Home() {
  const { user } = useAuth();
  const [currentRoom, setCurrentRoom] = useState<Room | null>(null);
  const [messages, setMessages] = useState<(Message & { sender: User })[]>([]);
  const [roomMembers, setRoomMembers] = useState<User[]>([]);
  const [showUserSettings, setShowUserSettings] = useState(false);
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [showGames, setShowGames] = useState(false);
  const [showWhiteboard, setShowWhiteboard] = useState(false);

  // Fetch initial data
  const { data: rooms = [] } = useQuery({
    queryKey: ['/api/rooms'],
    enabled: !!user,
  });

  // Setup WebSocket connection
  useEffect(() => {
    if (user) {
      socketManager.connect(user.id, {
        onMessage: (message) => {
          setMessages(prev => [...prev, message]);
        },
        onUserJoined: (userId) => {
          console.log('User joined:', userId);
        },
        onUserLeft: (userId) => {
          console.log('User left:', userId);
        },
        onFriendOnline: (friend) => {
          console.log('Friend online:', friend);
        },
        onFriendOffline: (userId) => {
          console.log('Friend offline:', userId);
        }
      });

      return () => {
        socketManager.disconnect();
      };
    }
  }, [user]);

  const handleRoomSelect = async (room: Room) => {
    // Leave current room
    if (currentRoom) {
      socketManager.leaveRoom();
    }

    // Join new room
    setCurrentRoom(room);
    socketManager.joinRoom(room.id);

    try {
      // Fetch room messages
      const messagesResponse = await fetch(`/api/rooms/${room.id}/messages`, {
        headers: {
          'Authorization': `Bearer ${user?.id}`,
        },
      });
      
      if (messagesResponse.ok) {
        const roomMessages = await messagesResponse.json();
        const messagesWithSender = await Promise.all(
          roomMessages.map(async (msg: Message) => {
            // For system messages or AI messages, create mock sender
            if (msg.senderId === 'system' || msg.senderId === 'chatty') {
              return {
                ...msg,
                sender: {
                  id: msg.senderId,
                  username: msg.senderId,
                  displayName: msg.senderId === 'chatty' ? 'Chatty AI' : 'System',
                  email: '',
                  profileImageUrl: null,
                }
              };
            }
            
            // Fetch real user data
            try {
              const userResponse = await fetch(`/api/user/${msg.senderId}`, {
                headers: {
                  'Authorization': `Bearer ${user?.id}`,
                },
              });
              
              if (userResponse.ok) {
                const sender = await userResponse.json();
                return { ...msg, sender };
              }
            } catch (error) {
              console.error('Error fetching sender:', error);
            }
            
            // Fallback sender
            return {
              ...msg,
              sender: {
                id: msg.senderId,
                username: 'Unknown User',
                displayName: 'Unknown User',
                email: '',
                profileImageUrl: null,
              }
            };
          })
        );
        
        setMessages(messagesWithSender);
      }

      // Fetch room members
      const membersResponse = await fetch(`/api/rooms/${room.id}/members`, {
        headers: {
          'Authorization': `Bearer ${user?.id}`,
        },
      });
      
      if (membersResponse.ok) {
        const members = await membersResponse.json();
        setRoomMembers(members);
      }

      // Join room if not already a member (for default rooms)
      if (room.id === 'general' || room.id === 'gaming' || room.id === 'study') {
        try {
          await fetch(`/api/rooms/${room.id}/join`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${user?.id}`,
            },
          });
        } catch (error) {
          // Room might not exist yet, that's okay for default rooms
          console.log('Could not join room:', error);
        }
      }

    } catch (error) {
      console.error('Error loading room data:', error);
    }
  };

  const handleSendMessage = (content: string, type: string = 'text') => {
    if (currentRoom && user) {
      // Handle AI messages
      if (content.startsWith('/chatty ')) {
        const aiQuestion = content.replace('/chatty ', '').trim();
        if (aiQuestion) {
          // Send user message
          socketManager.sendMessage(content, currentRoom.id, type);
          
          // Simulate AI response
          setTimeout(() => {
            const aiResponses = [
              `That's a great question about "${aiQuestion}"! 🤔 Let me think about that...`,
              `Interesting topic! "${aiQuestion}" is something I love discussing. 😊`,
              `You know, "${aiQuestion}" reminds me of something fascinating! 🌟`,
              `Great question! I'd love to explore "${aiQuestion}" with you. 🚀`,
              `"${aiQuestion}" is such an engaging topic! Thanks for bringing it up! 💫`
            ];
            
            const randomResponse = aiResponses[Math.floor(Math.random() * aiResponses.length)];
            
            // Add AI message directly to state (since it's not coming from server)
            const aiMessage: Message & { sender: User } = {
              id: `ai-${Date.now()}`,
              content: randomResponse,
              type: 'text',
              roomId: currentRoom.id,
              senderId: 'chatty',
              fileUrl: null,
              fileName: null,
              fileSize: null,
              metadata: null,
              createdAt: new Date(),
              sender: {
                id: 'chatty',
                username: 'chatty',
                displayName: 'Chatty AI',
                email: '',
                password: '',
                firstName: null,
                lastName: null,
                profileImageUrl: null,
                statusMessage: null,
                isOnline: true,
                lastSeen: new Date(),
                theme: 'pastel-blue',
                createdAt: new Date(),
                updatedAt: new Date(),
              }
            };
            
            setMessages(prev => [...prev, aiMessage]);
          }, 1000);
        }
      } else {
        socketManager.sendMessage(content, currentRoom.id, type);
      }
    }
  };

  const handleLeaveRoom = () => {
    if (currentRoom) {
      socketManager.leaveRoom();
      setCurrentRoom(null);
      setMessages([]);
      setRoomMembers([]);
    }
  };

  // Welcome screen component
  const WelcomeScreen = () => (
    <div className="flex-1 flex items-center justify-center p-8">
      <div className="text-center max-w-md">
        <div className="floating mb-8">
          <div className="w-24 h-24 mx-auto rounded-full gradient-purple-pink flex items-center justify-center text-4xl">
            🎉
          </div>
        </div>
        <h2 className="text-3xl font-bold text-gray-800 mb-4">Welcome to ChitChat!</h2>
        <p className="text-gray-600 mb-6">
          You're now in your personal space. Join a room or add friends to start chatting, 
          sharing screens, and having fun together!
        </p>
        <div className="space-y-3">
          <Button 
            onClick={() => {
              const generalRoom: Room = {
                id: 'general',
                name: 'General Chat',
                description: 'Main discussion room',
                icon: 'fas fa-hashtag',
                theme: 'theme-pastel-blue',
                isPrivate: false,
                createdBy: 'system',
                createdAt: new Date(),
              };
              handleRoomSelect(generalRoom);
            }}
            className="w-full gradient-purple-pink text-white hover:shadow-lg transition"
          >
            <i className="fas fa-home mr-2"></i>Join General Chat
          </Button>
          <Button 
            onClick={() => setShowAddFriend(true)}
            variant="outline"
            className="w-full glass-effect text-gray-700 hover:shadow-lg transition"
          >
            <i className="fas fa-user-plus mr-2"></i>Add Your First Friend
          </Button>
        </div>
        
        {/* Easter egg hint */}
        <div className="mt-8 text-center">
          <p className="text-xs text-gray-500 opacity-75">
            💫 Psst... Try double-clicking on floating elements for a surprise! ✨
          </p>
        </div>
      </div>
    </div>
  );

  // Add double-click easter egg to floating elements
  useEffect(() => {
    const handleDoubleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.closest('.floating')) {
        // Create sparkle effect
        const sparkles = ['✨', '🎉', '🌟', '💫', '⭐', '🎊', '💖', '🦄'];
        const randomSparkle = sparkles[Math.floor(Math.random() * sparkles.length)];
        
        const sparkleElement = document.createElement('div');
        sparkleElement.innerHTML = randomSparkle;
        sparkleElement.className = 'easter-egg';
        sparkleElement.style.left = e.clientX + 'px';
        sparkleElement.style.top = e.clientY + 'px';
        document.body.appendChild(sparkleElement);
        
        setTimeout(() => {
          sparkleElement.remove();
        }, 2000);
      }
    };

    document.addEventListener('dblclick', handleDoubleClick);
    return () => {
      document.removeEventListener('dblclick', handleDoubleClick);
    };
  }, []);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <Header 
        onShowUserSettings={() => setShowUserSettings(true)}
        onShowGames={() => setShowGames(true)}
      />

      <div className="flex h-screen pt-16">
        {/* Sidebar */}
        <Sidebar 
          onRoomSelect={handleRoomSelect}
          onShowAddFriend={() => setShowAddFriend(true)}
          currentRoom={currentRoom || undefined}
        />

        {/* Main Content */}
        <main className="flex-1 flex flex-col">
          {currentRoom ? (
            <ChatInterface
              room={currentRoom}
              messages={messages}
              members={roomMembers}
              onSendMessage={handleSendMessage}
              onLeaveRoom={handleLeaveRoom}
            />
          ) : (
            <WelcomeScreen />
          )}
        </main>
      </div>

      {/* Modals */}
      <UserSettings 
        isOpen={showUserSettings}
        onClose={() => setShowUserSettings(false)}
      />
      
      <AddFriend 
        isOpen={showAddFriend}
        onClose={() => setShowAddFriend(false)}
      />
      
      <Games 
        isOpen={showGames}
        onClose={() => setShowGames(false)}
      />
      
      <Whiteboard 
        isOpen={showWhiteboard}
        onClose={() => setShowWhiteboard(false)}
      />
    </div>
  );
}

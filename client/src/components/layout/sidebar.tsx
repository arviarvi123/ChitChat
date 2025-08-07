import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Room, User } from '@shared/schema';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest } from '@/lib/queryClient';
import { useQuery } from '@tanstack/react-query';

interface SidebarProps {
  onRoomSelect: (room: Room) => void;
  onShowAddFriend: () => void;
  currentRoom?: Room;
}

type TabType = 'friends' | 'rooms' | 'history';

export function Sidebar({ onRoomSelect, onShowAddFriend, currentRoom }: SidebarProps) {
  const [activeTab, setActiveTab] = useState<TabType>('rooms');
  const { user } = useAuth();

  // Fetch friends
  const { data: friends = [] } = useQuery({
    queryKey: ['/api/friends'],
    enabled: !!user,
  });

  // Fetch rooms
  const { data: rooms = [] } = useQuery({
    queryKey: ['/api/rooms'],
    enabled: !!user,
  });

  // Fetch friend requests
  const { data: friendRequests = [] } = useQuery({
    queryKey: ['/api/friend-requests'],
    enabled: !!user,
  });

  const onlineFriends = Array.isArray(friends) ? friends.filter((friend: User) => friend.isOnline) : [];

  const defaultRooms: Room[] = [
    {
      id: 'general',
      name: 'General Chat',
      description: 'Main discussion room',
      icon: 'fas fa-hashtag',
      theme: 'theme-pastel-blue',
      isPrivate: false,
      createdBy: 'system',
      createdAt: new Date(),
    },
    {
      id: 'gaming',
      name: 'Gaming Lounge',
      description: 'Chat about games',
      icon: 'fas fa-gamepad',
      theme: 'theme-pastel-pink',
      isPrivate: false,
      createdBy: 'system',
      createdAt: new Date(),
    },
    {
      id: 'study',
      name: 'Study Group',
      description: 'Study together',
      icon: 'fas fa-book',
      theme: 'theme-pastel-purple',
      isPrivate: false,
      createdBy: 'system',
      createdAt: new Date(),
    },
  ];

  const allRooms = [...defaultRooms, ...(Array.isArray(rooms) ? rooms : [])];

  const renderTabButton = (tab: TabType, icon: string, label: string, count?: number) => (
    <Button
      onClick={() => setActiveTab(tab)}
      variant={activeTab === tab ? "default" : "ghost"}
      size="sm"
      className={`flex-1 relative ${
        activeTab === tab 
          ? 'gradient-purple-pink text-white' 
          : 'glass-effect text-gray-700'
      }`}
    >
      <i className={`${icon} mr-2`}></i>
      {label}
      {count !== undefined && count > 0 && (
        <Badge 
          variant="secondary" 
          className="ml-2 min-w-5 h-5 text-xs bg-red-500 text-white"
        >
          {count}
        </Badge>
      )}
    </Button>
  );

  const renderFriendItem = (friend: User) => (
    <div key={friend.id} className="flex items-center space-x-3 p-3 rounded-xl glass-effect hover:shadow-lg transition">
      <div className="relative">
        <Avatar className="w-10 h-10">
          <AvatarImage src={friend.profileImageUrl || undefined} alt={friend.displayName || friend.username} />
          <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
            {(friend.displayName || friend.username).charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        {friend.isOnline && (
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white"></div>
        )}
      </div>
      <div className="flex-1">
        <h4 className="font-semibold text-gray-800 text-sm">
          {friend.displayName || friend.username}
        </h4>
        <p className="text-xs text-gray-600">
          {friend.isOnline ? 'Online' : 'Offline'}
        </p>
      </div>
      <Button size="sm" variant="ghost" className="p-2">
        <i className="fas fa-comment"></i>
      </Button>
    </div>
  );

  const renderRoomItem = (room: Room) => (
    <Card 
      key={room.id}
      className={`p-4 cursor-pointer hover:shadow-lg transition ${
        currentRoom?.id === room.id ? 'border-purple-500 bg-purple-50' : 'glass-effect'
      }`}
      onClick={() => onRoomSelect(room)}
    >
      <div className="flex items-center space-x-3">
        <div className={`w-12 h-12 rounded-full ${room.theme || 'theme-pastel-blue'} flex items-center justify-center`}>
          <i className={`${room.icon} text-white`}></i>
        </div>
        <div className="flex-1">
          <h4 className="font-semibold text-gray-800">{room.name}</h4>
          <p className="text-sm text-gray-600">1 member online</p>
        </div>
        <div className="w-3 h-3 rounded-full bg-green-400"></div>
      </div>
    </Card>
  );

  return (
    <aside className="w-80 glass-effect border-r border-white/20 flex flex-col">
      {/* Navigation */}
      <nav className="p-4 border-b border-white/20">
        <div className="flex space-x-2 mb-4">
          {renderTabButton('friends', 'fas fa-users', 'Friends', onlineFriends.length)}
          {renderTabButton('rooms', 'fas fa-home', 'Rooms')}
          {renderTabButton('history', 'fas fa-history', 'History')}
        </div>
        
        {/* Add Friend Button */}
        <Button 
          onClick={onShowAddFriend}
          className="w-full gradient-blue-purple text-white hover:shadow-lg transition"
        >
          <i className="fas fa-user-plus mr-2"></i>
          Add Friend
        </Button>
      </nav>

      {/* Content */}
      <div className="flex-1 p-4 overflow-y-auto custom-scrollbar">
        {activeTab === 'friends' && (
          <>
            <h3 className="font-semibold text-gray-800 mb-4">
              Online Friends ({onlineFriends.length})
            </h3>
            
            {/* Friend Requests */}
            {Array.isArray(friendRequests) && friendRequests.length > 0 && (
              <div className="mb-6">
                <h4 className="font-medium text-gray-700 mb-2">Friend Requests</h4>
                <div className="space-y-2">
                  {(friendRequests as any[]).map((request: any) => (
                    <div key={request.friendship.id} className="glass-effect rounded-xl p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <Avatar className="w-8 h-8">
                            <AvatarImage src={request.user.profileImageUrl} />
                            <AvatarFallback>
                              {request.user.displayName?.[0] || request.user.username[0]}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-sm font-medium">
                            {request.user.displayName || request.user.username}
                          </span>
                        </div>
                        <div className="flex space-x-1">
                          <Button size="sm" variant="default" className="p-1 text-xs">
                            ✓
                          </Button>
                          <Button size="sm" variant="destructive" className="p-1 text-xs">
                            ✗
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            
            {/* Online Friends */}
            <div className="space-y-3">
              {onlineFriends.length > 0 ? (
                onlineFriends.map(renderFriendItem)
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <i className="fas fa-users text-4xl mb-4 opacity-50"></i>
                  <p>No friends online yet</p>
                  <p className="text-sm">Add friends to start chatting!</p>
                </div>
              )}
            </div>
            
            {/* Offline Friends */}
            {Array.isArray(friends) && friends.filter((f: User) => !f.isOnline).length > 0 && (
              <div className="mt-6">
                <h4 className="font-medium text-gray-700 mb-2">Offline Friends</h4>
                <div className="space-y-2">
                  {(friends as User[]).filter((f: User) => !f.isOnline).map(renderFriendItem)}
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'rooms' && (
          <>
            <h3 className="font-semibold text-gray-800 mb-4">Your Rooms</h3>
            <div className="space-y-3">
              {allRooms.map(renderRoomItem)}
            </div>
          </>
        )}

        {activeTab === 'history' && (
          <>
            <h3 className="font-semibold text-gray-800 mb-4">Recent Activity</h3>
            <div className="text-center py-8 text-gray-500">
              <i className="fas fa-clock text-4xl mb-4 opacity-50"></i>
              <p>No chat history yet</p>
              <p className="text-sm">Start a conversation to see history!</p>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}

import React from 'react';
import { Message, User } from '@shared/schema';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface ChatMessageProps {
  message: Message & { sender: User };
  isOwn: boolean;
}

export function ChatMessage({ message, isOwn }: ChatMessageProps) {
  const formatTime = (date: Date | string) => {
    const messageDate = new Date(date);
    const now = new Date();
    const diffInHours = (now.getTime() - messageDate.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return messageDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return messageDate.toLocaleDateString();
    }
  };

  const getMessageContent = () => {
    switch (message.type) {
      case 'file':
        return (
          <div className="flex items-center space-x-2">
            <i className="fas fa-paperclip text-blue-500"></i>
            <span>{message.content}</span>
          </div>
        );
      case 'image':
        return (
          <div className="space-y-2">
            {message.fileUrl && (
              <img 
                src={message.fileUrl} 
                alt={message.fileName || 'Shared image'}
                className="max-w-xs rounded-lg"
              />
            )}
            <p>{message.content}</p>
          </div>
        );
      case 'system':
        return (
          <div className="text-center">
            <div className="inline-flex items-center px-4 py-2 rounded-full glass-effect text-sm text-gray-600">
              <i className="fas fa-info-circle mr-2 text-blue-500"></i>
              {message.content}
            </div>
          </div>
        );
      default:
        return <p>{message.content}</p>;
    }
  };

  if (message.type === 'system') {
    return (
      <div className="text-center my-4">
        {getMessageContent()}
      </div>
    );
  }

  // AI Chatty messages
  if (message.sender.username === 'chatty' || message.senderId === 'chatty') {
    return (
      <div className="flex items-start space-x-3 chat-bubble">
        <div className="w-10 h-10 rounded-full gradient-purple-pink flex items-center justify-center flex-shrink-0">
          <i className="fas fa-robot text-white"></i>
        </div>
        <div className="flex-1">
          <div className="flex items-center space-x-2 mb-1">
            <h5 className="font-semibold text-gray-800">Chatty AI</h5>
            <span className="text-xs text-gray-500">Bot</span>
            <span className="text-xs text-gray-400">{formatTime(message.createdAt || new Date())}</span>
          </div>
          <div className="glass-effect rounded-2xl rounded-tl-sm p-4">
            <div className="text-gray-700">
              {getMessageContent()}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-start space-x-3 chat-bubble ${isOwn ? 'flex-row-reverse space-x-reverse' : ''}`}>
      <Avatar className="w-10 h-10 flex-shrink-0">
        <AvatarImage 
          src={message.sender.profileImageUrl || undefined} 
          alt={message.sender.displayName || message.sender.username}
        />
        <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
          {(message.sender.displayName || message.sender.username).charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      
      <div className={`flex-1 ${isOwn ? 'text-right' : ''}`}>
        <div className={`flex items-center space-x-2 mb-1 ${isOwn ? 'justify-end' : ''}`}>
          <h5 className="font-semibold text-gray-800">
            {isOwn ? 'You' : (message.sender.displayName || message.sender.username)}
          </h5>
          <span className="text-xs text-gray-400">{formatTime(message.createdAt || new Date())}</span>
        </div>
        
        <div className={`${
          isOwn 
            ? 'gradient-purple-pink text-white rounded-2xl rounded-tr-sm' 
            : 'glass-effect text-gray-700 rounded-2xl rounded-tl-sm'
        } p-4 max-w-lg ${isOwn ? 'ml-auto' : ''}`}>
          {getMessageContent()}
        </div>
      </div>
    </div>
  );
}

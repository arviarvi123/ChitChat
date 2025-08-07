import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { VideoCall } from '@/components/ui/video-call';
import { ChatMessage } from './chat-message';
import { EmojiPicker } from './emoji-picker';
import { FileUpload } from '@/components/ui/file-upload';
import { useAuth } from '@/hooks/useAuth';
import { socketManager } from '@/lib/socket';
import { webRTCManager } from '@/lib/webrtc';
import { Room, Message, User } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';

interface ChatInterfaceProps {
  room: Room;
  messages: (Message & { sender: User })[];
  members: User[];
  onSendMessage: (content: string, type?: string) => void;
  onLeaveRoom: () => void;
}

export function ChatInterface({ 
  room, 
  messages, 
  members, 
  onSendMessage, 
  onLeaveRoom 
}: ChatInterfaceProps) {
  const [messageContent, setMessageContent] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [isAudioCallActive, setIsAudioCallActive] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [localStream, setLocalStream] = useState<MediaStream | undefined>();
  const [remoteStream, setRemoteStream] = useState<MediaStream | undefined>();
  
  const { user } = useAuth();
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messageInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    // Setup WebRTC callbacks
    webRTCManager.initializeCall(false, {
      onLocalStream: setLocalStream,
      onRemoteStream: setRemoteStream,
      onCallEnded: () => {
        setIsVideoCallActive(false);
        setIsAudioCallActive(false);
        setIsScreenSharing(false);
        setLocalStream(undefined);
        setRemoteStream(undefined);
      },
      onError: (error) => {
        toast({
          title: "Call Error",
          description: error.message,
          variant: "destructive",
        });
      }
    });
  }, [toast]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const content = messageContent.trim();
    
    if (content) {
      onSendMessage(content);
      setMessageContent('');
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    setMessageContent(prev => prev + emoji);
    setShowEmojiPicker(false);
    messageInputRef.current?.focus();
  };

  const handleFileUpload = async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user?.id}`,
        },
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();
      
      // Send file message
      onSendMessage(`📎 ${file.name}`, 'file');
      
      toast({
        title: "File uploaded",
        description: `${file.name} has been shared`,
      });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload file. Please try again.",
        variant: "destructive",
      });
    }
  };

  const toggleVideoCall = async () => {
    if (!isVideoCallActive) {
      try {
        await webRTCManager.initializeCall(true, {
          onLocalStream: setLocalStream,
          onRemoteStream: setRemoteStream,
          onCallEnded: () => {
            setIsVideoCallActive(false);
            setLocalStream(undefined);
            setRemoteStream(undefined);
          }
        });
        setIsVideoCallActive(true);
      } catch (error) {
        toast({
          title: "Video call failed",
          description: "Could not start video call",
          variant: "destructive",
        });
      }
    } else {
      webRTCManager.endCall();
      setIsVideoCallActive(false);
    }
  };

  const toggleAudioCall = async () => {
    if (!isAudioCallActive) {
      try {
        await webRTCManager.initializeCall(false);
        setIsAudioCallActive(true);
      } catch (error) {
        toast({
          title: "Audio call failed",
          description: "Could not start audio call",
          variant: "destructive",
        });
      }
    } else {
      webRTCManager.endCall();
      setIsAudioCallActive(false);
    }
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        await webRTCManager.startScreenShare();
        setIsScreenSharing(true);
      } catch (error) {
        toast({
          title: "Screen share failed",
          description: "Could not start screen sharing",
          variant: "destructive",
        });
      }
    } else {
      await webRTCManager.stopScreenShare();
      setIsScreenSharing(false);
    }
  };

  const toggleVideo = () => {
    const newState = !isVideoEnabled;
    setIsVideoEnabled(newState);
    webRTCManager.toggleVideo(newState);
  };

  const toggleAudio = () => {
    const newState = !isAudioEnabled;
    setIsAudioEnabled(newState);
    webRTCManager.toggleAudio(newState);
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Chat Header */}
      <div className="glass-effect border-b border-white/20 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-12 h-12 rounded-full ${room.theme} flex items-center justify-center`}>
              <i className={`${room.icon} text-white`}></i>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">{room.name}</h3>
              <p className="text-sm text-gray-600">{members.length} member{members.length !== 1 ? 's' : ''} online</p>
            </div>
          </div>
          
          {/* Chat Controls */}
          <div className="flex items-center space-x-3">
            <Button
              onClick={toggleVideoCall}
              variant={isVideoCallActive ? "default" : "outline"}
              size="sm"
              className="p-3"
            >
              <i className="fas fa-video"></i>
            </Button>
            
            <Button
              onClick={toggleAudioCall}
              variant={isAudioCallActive ? "default" : "outline"}
              size="sm"
              className="p-3"
            >
              <i className="fas fa-microphone"></i>
            </Button>
            
            <Button
              onClick={toggleScreenShare}
              variant={isScreenSharing ? "secondary" : "outline"}
              size="sm"
              className="p-3"
            >
              <i className="fas fa-desktop"></i>
            </Button>
            
            <Button
              onClick={() => {/* Show whiteboard modal */}}
              variant="outline"
              size="sm"
              className="p-3"
            >
              <i className="fas fa-chalkboard"></i>
            </Button>
            
            <Button
              onClick={onLeaveRoom}
              variant="outline"
              size="sm"
              className="p-3"
            >
              <i className="fas fa-sign-out-alt"></i>
            </Button>
          </div>
        </div>
      </div>

      {/* Video Call Area */}
      {(isVideoCallActive || isAudioCallActive) && (
        <VideoCall
          localStream={localStream}
          remoteStream={remoteStream}
          isVideoEnabled={isVideoEnabled}
          isAudioEnabled={isAudioEnabled}
          isScreenSharing={isScreenSharing}
          onToggleVideo={toggleVideo}
          onToggleAudio={toggleAudio}
          onToggleScreenShare={toggleScreenShare}
          onEndCall={() => {
            webRTCManager.endCall();
            setIsVideoCallActive(false);
            setIsAudioCallActive(false);
          }}
        />
      )}

      {/* Screen Share Area */}
      {isScreenSharing && (
        <div className="p-4 border-b border-white/20">
          <Card className="aspect-video bg-gray-900 rounded-xl flex items-center justify-center">
            <div className="text-center text-white">
              <i className="fas fa-desktop text-6xl mb-4 opacity-50"></i>
              <p className="text-lg">Screen sharing active</p>
              <p className="text-sm opacity-75">Your screen is being shared with participants</p>
            </div>
          </Card>
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 p-4 overflow-y-auto custom-scrollbar space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 mx-auto rounded-full gradient-purple-pink flex items-center justify-center mb-4">
              <i className="fas fa-rocket text-white text-2xl"></i>
            </div>
            <h4 className="text-lg font-semibold text-gray-800 mb-2">Welcome to {room.name}!</h4>
            <p className="text-gray-600 text-sm">Start a conversation or invite friends to join!</p>
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessage 
              key={message.id} 
              message={message} 
              isOwn={message.senderId === user?.id}
            />
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div className="glass-effect border-t border-white/20 p-4">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
          {/* File Upload */}
          <FileUpload 
            onFileSelect={handleFileUpload}
            className="p-3 rounded-xl glass-effect text-gray-700 hover:shadow-lg transition"
          >
            <i className="fas fa-paperclip"></i>
          </FileUpload>
          
          {/* Emoji Picker */}
          <div className="relative">
            <Button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              variant="ghost"
              size="sm"
              className="p-3 rounded-xl glass-effect text-gray-700 hover:shadow-lg transition"
            >
              <i className="fas fa-smile"></i>
            </Button>
            
            {showEmojiPicker && (
              <EmojiPicker
                onEmojiSelect={handleEmojiSelect}
                onClose={() => setShowEmojiPicker(false)}
                className="absolute bottom-14 left-0 z-50"
              />
            )}
          </div>
          
          {/* Message Input */}
          <div className="flex-1">
            <Input
              ref={messageInputRef}
              value={messageContent}
              onChange={(e) => setMessageContent(e.target.value)}
              placeholder="Type a message..."
              className="w-full px-4 py-3 rounded-2xl glass-effect border-0 placeholder-gray-500 chat-input"
            />
          </div>
          
          {/* Send Button */}
          <Button
            type="submit"
            className="p-3 rounded-xl gradient-purple-pink text-white hover:shadow-lg transition"
          >
            <i className="fas fa-paper-plane"></i>
          </Button>
          
          {/* AI Assistant Toggle */}
          <Button
            type="button"
            onClick={() => setMessageContent('/chatty ')}
            variant="ghost"
            size="sm"
            className="p-3 rounded-xl glass-effect text-gray-700 hover:shadow-lg transition"
          >
            <i className="fas fa-robot"></i>
          </Button>
        </form>
      </div>
    </div>
  );
}

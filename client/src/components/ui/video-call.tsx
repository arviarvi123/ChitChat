import React, { useRef, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

interface VideoCallProps {
  localStream?: MediaStream;
  remoteStream?: MediaStream;
  isVideoEnabled?: boolean;
  isAudioEnabled?: boolean;
  isScreenSharing?: boolean;
  onToggleVideo?: () => void;
  onToggleAudio?: () => void;
  onToggleScreenShare?: () => void;
  onEndCall?: () => void;
  className?: string;
}

export function VideoCall({
  localStream,
  remoteStream,
  isVideoEnabled = true,
  isAudioEnabled = true,
  isScreenSharing = false,
  onToggleVideo,
  onToggleAudio,
  onToggleScreenShare,
  onEndCall,
  className
}: VideoCallProps) {
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [isLocalVideoVisible, setIsLocalVideoVisible] = useState(true);

  useEffect(() => {
    if (localVideoRef.current && localStream) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current && remoteStream) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  return (
    <div className={`p-4 border-b border-white/20 ${className}`}>
      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Local Video */}
        <Card className="video-container aspect-video relative overflow-hidden">
          {localStream && isVideoEnabled ? (
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-800">
              <div className="text-center text-white">
                <i className="fas fa-user text-4xl mb-2 opacity-50"></i>
                <p className="text-sm">Video Off</p>
              </div>
            </div>
          )}
          <div className="video-overlay">
            <p className="text-sm font-medium">You</p>
          </div>
          
          {/* Local video controls */}
          <div className="absolute top-2 right-2 space-x-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setIsLocalVideoVisible(!isLocalVideoVisible)}
              className="p-2"
            >
              <i className={`fas ${isLocalVideoVisible ? 'fa-eye' : 'fa-eye-slash'}`}></i>
            </Button>
          </div>
        </Card>

        {/* Remote Video */}
        <Card className="video-container aspect-video relative overflow-hidden">
          {remoteStream ? (
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-600">
              <div className="text-center text-white">
                <i className="fas fa-user-plus text-4xl mb-2 opacity-50"></i>
                <p className="text-sm">Waiting for participant...</p>
              </div>
            </div>
          )}
          {remoteStream && (
            <div className="video-overlay">
              <p className="text-sm font-medium">Remote User</p>
            </div>
          )}
        </Card>
      </div>

      {/* Video call controls */}
      <div className="flex justify-center space-x-3">
        <Button
          onClick={onToggleVideo}
          variant={isVideoEnabled ? "default" : "destructive"}
          size="sm"
          className="p-3"
        >
          <i className={`fas ${isVideoEnabled ? 'fa-video' : 'fa-video-slash'}`}></i>
        </Button>
        
        <Button
          onClick={onToggleAudio}
          variant={isAudioEnabled ? "default" : "destructive"}
          size="sm"
          className="p-3"
        >
          <i className={`fas ${isAudioEnabled ? 'fa-microphone' : 'fa-microphone-slash'}`}></i>
        </Button>
        
        <Button
          onClick={onToggleScreenShare}
          variant={isScreenSharing ? "secondary" : "outline"}
          size="sm"
          className="p-3"
        >
          <i className="fas fa-desktop"></i>
        </Button>
        
        <Button
          onClick={onEndCall}
          variant="destructive"
          size="sm"
          className="p-3"
        >
          <i className="fas fa-phone-slash"></i>
        </Button>
      </div>
    </div>
  );
}

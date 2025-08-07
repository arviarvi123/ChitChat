import { socketManager } from './socket';

interface WebRTCCallbacks {
  onLocalStream?: (stream: MediaStream) => void;
  onRemoteStream?: (stream: MediaStream) => void;
  onCallEnded?: () => void;
  onError?: (error: Error) => void;
}

class WebRTCManager {
  private peerConnection: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private remoteStream: MediaStream | null = null;
  private callbacks: WebRTCCallbacks = {};
  private isVideo: boolean = false;

  private rtcConfiguration: RTCConfiguration = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  };

  async initializeCall(isVideo: boolean = false, callbacks: WebRTCCallbacks = {}) {
    this.isVideo = isVideo;
    this.callbacks = callbacks;

    try {
      // Get user media
      this.localStream = await navigator.mediaDevices.getUserMedia({
        video: isVideo,
        audio: true
      });

      this.callbacks.onLocalStream?.(this.localStream);

      // Create peer connection
      this.peerConnection = new RTCPeerConnection(this.rtcConfiguration);

      // Add local stream to peer connection
      this.localStream.getTracks().forEach(track => {
        if (this.peerConnection && this.localStream) {
          this.peerConnection.addTrack(track, this.localStream);
        }
      });

      // Handle remote stream
      this.peerConnection.ontrack = (event) => {
        this.remoteStream = event.streams[0];
        this.callbacks.onRemoteStream?.(this.remoteStream);
      };

      // Handle ICE candidates
      this.peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          // Send ICE candidate through WebSocket
          // This would be implemented based on your signaling needs
        }
      };

      // Handle connection state changes
      this.peerConnection.onconnectionstatechange = () => {
        if (this.peerConnection?.connectionState === 'disconnected' || 
            this.peerConnection?.connectionState === 'failed') {
          this.endCall();
        }
      };

    } catch (error) {
      console.error('Error initializing WebRTC call:', error);
      this.callbacks.onError?.(error as Error);
    }
  }

  async createOffer(targetUserId: string) {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    try {
      const offer = await this.peerConnection.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: this.isVideo
      });

      await this.peerConnection.setLocalDescription(offer);
      socketManager.sendWebRTCOffer(targetUserId, offer);
    } catch (error) {
      console.error('Error creating offer:', error);
      this.callbacks.onError?.(error as Error);
    }
  }

  async handleOffer(offer: RTCSessionDescriptionInit, fromUserId: string) {
    if (!this.peerConnection) {
      await this.initializeCall(this.isVideo, this.callbacks);
    }

    try {
      await this.peerConnection!.setRemoteDescription(new RTCSessionDescription(offer));
      
      const answer = await this.peerConnection!.createAnswer();
      await this.peerConnection!.setLocalDescription(answer);
      
      socketManager.sendWebRTCAnswer(fromUserId, answer);
    } catch (error) {
      console.error('Error handling offer:', error);
      this.callbacks.onError?.(error as Error);
    }
  }

  async handleAnswer(answer: RTCSessionDescriptionInit) {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    try {
      await this.peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
    } catch (error) {
      console.error('Error handling answer:', error);
      this.callbacks.onError?.(error as Error);
    }
  }

  async handleIceCandidate(candidate: RTCIceCandidate) {
    if (!this.peerConnection) {
      throw new Error('Peer connection not initialized');
    }

    try {
      await this.peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (error) {
      console.error('Error handling ICE candidate:', error);
      this.callbacks.onError?.(error as Error);
    }
  }

  async startScreenShare() {
    try {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: false
      });

      if (this.peerConnection) {
        // Replace video track with screen share
        const videoTrack = screenStream.getVideoTracks()[0];
        const sender = this.peerConnection.getSenders().find(s => 
          s.track?.kind === 'video'
        );

        if (sender) {
          await sender.replaceTrack(videoTrack);
        }

        // Handle screen share end
        videoTrack.onended = () => {
          this.stopScreenShare();
        };
      }

      return screenStream;
    } catch (error) {
      console.error('Error starting screen share:', error);
      this.callbacks.onError?.(error as Error);
      throw error;
    }
  }

  async stopScreenShare() {
    if (this.localStream && this.peerConnection) {
      try {
        // Get original video track
        const videoTrack = this.localStream.getVideoTracks()[0];
        const sender = this.peerConnection.getSenders().find(s => 
          s.track?.kind === 'video'
        );

        if (sender && videoTrack) {
          await sender.replaceTrack(videoTrack);
        }
      } catch (error) {
        console.error('Error stopping screen share:', error);
        this.callbacks.onError?.(error as Error);
      }
    }
  }

  toggleAudio(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach(track => {
        track.enabled = enabled;
      });
    }
  }

  toggleVideo(enabled: boolean) {
    if (this.localStream) {
      this.localStream.getVideoTracks().forEach(track => {
        track.enabled = enabled;
      });
    }
  }

  endCall() {
    // Stop local stream
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
      this.localStream = null;
    }

    // Close peer connection
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }

    this.remoteStream = null;
    this.callbacks.onCallEnded?.();
  }
}

export const webRTCManager = new WebRTCManager();

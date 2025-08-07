import { User, Message } from '@shared/schema';

interface SocketMessage {
  type: string;
  [key: string]: any;
}

interface SocketCallbacks {
  onMessage?: (message: Message & { sender: User }) => void;
  onUserJoined?: (userId: string) => void;
  onUserLeft?: (userId: string) => void;
  onFriendOnline?: (user: User) => void;
  onFriendOffline?: (userId: string) => void;
  onWebRTCOffer?: (data: any) => void;
  onWebRTCAnswer?: (data: any) => void;
  onWebRTCIceCandidate?: (data: any) => void;
}

class SocketManager {
  private socket: WebSocket | null = null;
  private callbacks: SocketCallbacks = {};
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  connect(userId: string, callbacks: SocketCallbacks = {}) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      return;
    }

    this.callbacks = callbacks;
    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    
    try {
      this.socket = new WebSocket(wsUrl);
      
      this.socket.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
        this.authenticate(userId);
      };

      this.socket.onmessage = (event) => {
        try {
          const message: SocketMessage = JSON.parse(event.data);
          this.handleMessage(message);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.socket.onclose = () => {
        console.log('WebSocket disconnected');
        this.attemptReconnect(userId);
      };

      this.socket.onerror = (error) => {
        console.error('WebSocket error:', error);
      };
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error);
      this.attemptReconnect(userId);
    }
  }

  private attemptReconnect(userId: string) {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
      
      setTimeout(() => {
        console.log(`Reconnecting... Attempt ${this.reconnectAttempts}`);
        this.connect(userId, this.callbacks);
      }, delay);
    }
  }

  private handleMessage(message: SocketMessage) {
    switch (message.type) {
      case 'new_message':
        this.callbacks.onMessage?.(message.message);
        break;
      case 'user_joined_room':
        this.callbacks.onUserJoined?.(message.userId);
        break;
      case 'user_left_room':
        this.callbacks.onUserLeft?.(message.userId);
        break;
      case 'friend_online':
        this.callbacks.onFriendOnline?.(message.user);
        break;
      case 'friend_offline':
        this.callbacks.onFriendOffline?.(message.userId);
        break;
      case 'webrtc_offer':
        this.callbacks.onWebRTCOffer?.(message);
        break;
      case 'webrtc_answer':
        this.callbacks.onWebRTCAnswer?.(message);
        break;
      case 'webrtc_ice_candidate':
        this.callbacks.onWebRTCIceCandidate?.(message);
        break;
    }
  }

  authenticate(userId: string) {
    this.send({
      type: 'authenticate',
      userId
    });
  }

  joinRoom(roomId: string) {
    this.send({
      type: 'join_room',
      roomId
    });
  }

  leaveRoom() {
    this.send({
      type: 'leave_room'
    });
  }

  sendMessage(content: string, roomId: string, messageType: string = 'text', metadata?: any) {
    this.send({
      type: 'send_message',
      content,
      roomId,
      messageType,
      metadata
    });
  }

  sendWebRTCOffer(targetUserId: string, offer: RTCSessionDescriptionInit) {
    this.send({
      type: 'webrtc_offer',
      targetUserId,
      offer
    });
  }

  sendWebRTCAnswer(targetUserId: string, answer: RTCSessionDescriptionInit) {
    this.send({
      type: 'webrtc_answer',
      targetUserId,
      answer
    });
  }

  sendWebRTCIceCandidate(targetUserId: string, candidate: RTCIceCandidate) {
    this.send({
      type: 'webrtc_ice_candidate',
      targetUserId,
      candidate
    });
  }

  private send(message: SocketMessage) {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket is not connected');
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}

export const socketManager = new SocketManager();

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useMutation, useQueryClient } from '@tanstack/react-query';

interface AddFriendProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddFriend({ isOpen, onClose }: AddFriendProps) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('Hi! Let\'s chat on ChitChat!');
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const sendFriendRequestMutation = useMutation({
    mutationFn: async ({ friendEmail }: { friendEmail: string }) => {
      const response = await apiRequest('POST', '/api/friend-request', { friendEmail });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/friends'] });
      toast({
        title: "Friend request sent! 🎉",
        description: "Your friend invitation has been sent successfully.",
      });
      setEmail('');
      setMessage('Hi! Let\'s chat on ChitChat!');
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send request",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const sendInvitationMutation = useMutation({
    mutationFn: async (invitationData: any) => {
      const response = await apiRequest('POST', '/api/invitations', invitationData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Invitation sent! 📧",
        description: "An email invitation has been sent.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send invitation",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      toast({
        title: "Email required",
        description: "Please enter a friend's email address.",
        variant: "destructive",
      });
      return;
    }

    // Try to send friend request first (if user exists)
    sendFriendRequestMutation.mutate({ friendEmail: email.trim() });
    
    // Also send email invitation
    if (message.trim()) {
      sendInvitationMutation.mutate({
        email: email.trim(),
        message: message.trim(),
      });
    }
  };

  const handleClose = () => {
    setEmail('');
    setMessage('Hi! Let\'s chat on ChitChat!');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="glass-effect border-white/20 max-w-md">
        <DialogHeader>
          <div className="text-center mb-4">
            <div className="w-16 h-16 mx-auto rounded-full gradient-blue-purple flex items-center justify-center mb-4">
              <i className="fas fa-user-plus text-white text-2xl"></i>
            </div>
            <DialogTitle className="text-2xl font-bold text-gray-800 mb-2">
              Add Friend
            </DialogTitle>
            <p className="text-gray-600">Enter your friend's email to send an invitation</p>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="friendEmail">Friend's Email</Label>
            <Input
              id="friendEmail"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="friend@example.com"
              className="glass-effect border-white/20 focus:ring-2 focus:ring-purple-500"
            />
          </div>
          
          <div>
            <Label htmlFor="personalMessage">Personal Message (Optional)</Label>
            <Textarea
              id="personalMessage"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Hi! Let's chat on ChitChat!"
              className="glass-effect border-white/20 focus:ring-2 focus:ring-purple-500 h-20 resize-none"
            />
          </div>
          
          <div className="flex space-x-3">
            <Button
              type="button"
              onClick={handleClose}
              variant="outline"
              className="flex-1"
              disabled={sendFriendRequestMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 gradient-blue-purple text-white"
              disabled={sendFriendRequestMutation.isPending || sendInvitationMutation.isPending}
            >
              {sendFriendRequestMutation.isPending || sendInvitationMutation.isPending ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Sending...
                </>
              ) : (
                <>
                  <i className="fas fa-paper-plane mr-2"></i>
                  Send Invitation
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

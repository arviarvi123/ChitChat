import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { FileUpload } from '@/components/ui/file-upload';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

interface UserSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

export function UserSettings({ isOpen, onClose }: UserSettingsProps) {
  const { user, updateUser, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    displayName: user?.displayName || '',
    email: user?.email || '',
    statusMessage: user?.statusMessage || '',
  });

  // Fetch user settings
  const { data: settings } = useQuery({
    queryKey: ['/api/user/settings'],
    enabled: isOpen && !!user,
  });

  const [settingsData, setSettingsData] = useState({
    showOnlineStatus: (settings as any)?.showOnlineStatus ?? true,
    allowFriendRequests: (settings as any)?.allowFriendRequests ?? true,
    messageNotifications: (settings as any)?.messageNotifications ?? true,
    videoCallNotifications: (settings as any)?.videoCallNotifications ?? true,
    soundEnabled: (settings as any)?.soundEnabled ?? true,
  });

  React.useEffect(() => {
    if (settings) {
      setSettingsData({
        showOnlineStatus: (settings as any).showOnlineStatus ?? true,
        allowFriendRequests: (settings as any).allowFriendRequests ?? true,
        messageNotifications: (settings as any).messageNotifications ?? true,
        videoCallNotifications: (settings as any).videoCallNotifications ?? true,
        soundEnabled: (settings as any).soundEnabled ?? true,
      });
    }
  }, [settings]);

  const updateProfileMutation = useMutation({
    mutationFn: async (updates: any) => {
      const response = await apiRequest('PUT', `/api/user/${user?.id}`, updates);
      return response.json();
    },
    onSuccess: (updatedUser) => {
      updateUser(updatedUser);
      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateSettingsMutation = useMutation({
    mutationFn: async (settings: any) => {
      const response = await apiRequest('PUT', '/api/user/settings', settings);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/user/settings'] });
      toast({
        title: "Settings updated",
        description: "Your settings have been saved.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Update failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleProfileSave = () => {
    updateProfileMutation.mutate(formData);
  };

  const handleSettingsSave = () => {
    updateSettingsMutation.mutate(settingsData);
  };

  const handleFileUpload = async (file: File) => {
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${user?.id}`,
        },
        body: formDataUpload,
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const result = await response.json();
      
      // Update user profile image
      updateProfileMutation.mutate({ profileImageUrl: result.url });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload profile image.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = () => {
    logout();
    onClose();
    window.location.href = '/';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-effect border-white/20 max-w-2xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl font-bold text-gray-800">
            Account Settings
          </DialogTitle>
          <p className="text-center text-gray-600">Manage your profile and preferences</p>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Profile Photo */}
          <div className="text-center">
            <div className="relative inline-block">
              <Avatar className="w-24 h-24 border-4 border-white shadow-lg">
                <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.displayName || user?.username} />
                <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-500 text-white text-2xl">
                  {(user?.displayName || user?.username || 'U').charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <FileUpload
                onFileSelect={handleFileUpload}
                accept="image/*"
                maxSize={5}
                className="absolute -bottom-2 -right-2 p-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-full shadow-lg hover:shadow-xl transition"
              >
                <i className="fas fa-camera"></i>
              </FileUpload>
            </div>
          </div>

          {/* Profile Information */}
          <Card className="glass-effect border-white/20">
            <CardContent className="p-6">
              <h4 className="text-lg font-semibold text-gray-800 mb-4">Profile Information</h4>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="displayName">Display Name</Label>
                  <Input
                    id="displayName"
                    value={formData.displayName}
                    onChange={(e) => setFormData(prev => ({ ...prev, displayName: e.target.value }))}
                    className="glass-effect border-white/20"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="glass-effect border-white/20"
                  />
                </div>
                <div>
                  <Label htmlFor="statusMessage">Status Message</Label>
                  <Input
                    id="statusMessage"
                    placeholder="What's on your mind?"
                    value={formData.statusMessage}
                    onChange={(e) => setFormData(prev => ({ ...prev, statusMessage: e.target.value }))}
                    className="glass-effect border-white/20"
                  />
                </div>
                <Button onClick={handleProfileSave} className="gradient-purple-pink text-white">
                  <i className="fas fa-save mr-2"></i>
                  Save Profile
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Privacy Settings */}
          <Card className="glass-effect border-white/20">
            <CardContent className="p-6">
              <h4 className="text-lg font-semibold text-gray-800 mb-4">Privacy & Safety</h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="showOnlineStatus">Show online status</Label>
                  <Switch
                    id="showOnlineStatus"
                    checked={settingsData.showOnlineStatus}
                    onCheckedChange={(checked) => 
                      setSettingsData(prev => ({ ...prev, showOnlineStatus: checked }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="allowFriendRequests">Allow friend requests</Label>
                  <Switch
                    id="allowFriendRequests"
                    checked={settingsData.allowFriendRequests}
                    onCheckedChange={(checked) => 
                      setSettingsData(prev => ({ ...prev, allowFriendRequests: checked }))
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Notification Settings */}
          <Card className="glass-effect border-white/20">
            <CardContent className="p-6">
              <h4 className="text-lg font-semibold text-gray-800 mb-4">Notifications</h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="messageNotifications">Message notifications</Label>
                  <Switch
                    id="messageNotifications"
                    checked={settingsData.messageNotifications}
                    onCheckedChange={(checked) => 
                      setSettingsData(prev => ({ ...prev, messageNotifications: checked }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="videoCallNotifications">Video call notifications</Label>
                  <Switch
                    id="videoCallNotifications"
                    checked={settingsData.videoCallNotifications}
                    onCheckedChange={(checked) => 
                      setSettingsData(prev => ({ ...prev, videoCallNotifications: checked }))
                    }
                  />
                </div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="soundEnabled">Sound notifications</Label>
                  <Switch
                    id="soundEnabled"
                    checked={settingsData.soundEnabled}
                    onCheckedChange={(checked) => 
                      setSettingsData(prev => ({ ...prev, soundEnabled: checked }))
                    }
                  />
                </div>
                <Button onClick={handleSettingsSave} className="gradient-blue-purple text-white">
                  <i className="fas fa-bell mr-2"></i>
                  Save Notifications
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex space-x-4">
            <Button onClick={onClose} variant="outline" className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleLogout} variant="destructive" className="flex-1">
              <i className="fas fa-sign-out-alt mr-2"></i>
              Logout
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

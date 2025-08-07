import React from 'react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useTheme } from '@/components/ui/theme-provider';
import { useAuth } from '@/hooks/useAuth';

interface HeaderProps {
  onShowUserSettings: () => void;
  onShowGames: () => void;
}

export function Header({ onShowUserSettings, onShowGames }: HeaderProps) {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();

  const themes = [
    { id: 'pastel-blue', class: 'theme-pastel-blue' },
    { id: 'pastel-pink', class: 'theme-pastel-pink' },
    { id: 'pastel-purple', class: 'theme-pastel-purple' },
    { id: 'sunset', class: 'theme-sunset' },
    { id: 'ocean', class: 'theme-ocean' },
    { id: 'forest', class: 'theme-forest' },
  ] as const;

  return (
    <header className="glass-effect border-b border-white/20 sticky top-0 z-40">
      <div className="px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 rounded-full gradient-purple-pink flex items-center justify-center">
            <i className="fas fa-comments text-white"></i>
          </div>
          <h1 className="text-xl font-bold text-gray-800">ChitChat</h1>
          <span className="hidden sm:block text-sm text-gray-600">
            - Connect & Chat Everywhere
          </span>
        </div>
        
        {/* Theme Switcher & Controls */}
        <div className="flex items-center space-x-3">
          {/* Theme Buttons */}
          <div className="flex space-x-2">
            {themes.map((t) => (
              <Button
                key={t.id}
                onClick={() => setTheme(t.id as any)}
                className={`w-8 h-8 rounded-full ${t.class} border-2 border-white shadow-lg hover:scale-110 transition p-0 ${
                  theme === t.id ? 'ring-2 ring-purple-500' : ''
                }`}
                variant="ghost"
              />
            ))}
          </div>
          
          {/* Games Button */}
          <Button
            onClick={onShowGames}
            variant="ghost"
            size="sm"
            className="p-2 rounded-xl glass-effect text-gray-700 hover:shadow-lg transition"
          >
            <i className="fas fa-gamepad"></i>
          </Button>
          
          {/* User Profile */}
          <div className="flex items-center space-x-3">
            <Avatar className="w-10 h-10 border-2 border-white shadow-lg">
              <AvatarImage 
                src={user?.profileImageUrl || undefined} 
                alt={user?.displayName || user?.username}
              />
              <AvatarFallback className="bg-gradient-to-r from-purple-500 to-pink-500 text-white">
                {(user?.displayName || user?.username || 'U').charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800">
                {user?.displayName || user?.username}
              </p>
              <p className="text-xs text-gray-600">Online</p>
            </div>
            
            <Button
              onClick={onShowUserSettings}
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-gray-800 transition"
            >
              <i className="fas fa-cog"></i>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

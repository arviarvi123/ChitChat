import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'wouter';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';

export default function Register() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentLogo, setCurrentLogo] = useState(0);
  
  const { login } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const logos = [
    { id: 1, component: 'chat-bubbles' },
    { id: 2, component: 'modern-c-letters' },
    { id: 3, component: 'chat-network' },
    { id: 4, component: 'speech-wave' },
    { id: 5, component: 'hexagon-chat' },
    { id: 6, component: 'infinity-chat' },
  ];

  const cycleLogo = () => {
    setCurrentLogo((prev) => (prev + 1) % logos.length);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.firstName || !formData.lastName || !formData.username || !formData.email || !formData.password) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Password mismatch",
        description: "Passwords do not match. Please try again.",
        variant: "destructive",
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: "Password too short",
        description: "Password must be at least 6 characters long.",
        variant: "destructive",
      });
      return;
    }

    if (!agreeTerms) {
      toast({
        title: "Terms required",
        description: "Please agree to the terms and conditions.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    
    try {
      const registerData = {
        firstName: formData.firstName,
        lastName: formData.lastName,
        username: formData.username,
        email: formData.email,
        password: formData.password,
        displayName: `${formData.firstName} ${formData.lastName}`.trim(),
      };

      const response = await apiRequest('POST', '/api/auth/register', registerData);
      const data = await response.json();
      
      login(data.user);
      
      toast({
        title: "Welcome to ChitChat! 🎉",
        description: "Your account has been created successfully.",
      });
      
      setLocation('/home');
    } catch (error: any) {
      toast({
        title: "Registration failed",
        description: error.message || "Failed to create account. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const LogoComponent = ({ logoId }: { logoId: number }) => {
    switch (logoId) {
      case 0:
        return (
          <svg width="48" height="48" viewBox="0 0 48 48" className="relative z-10">
            <path d="M8 12c0-4.4 3.6-8 8-8h12c4.4 0 8 3.6 8 8v8c0 4.4-3.6 8-8 8h-4l-6 6v-6h-2c-4.4 0-8-3.6-8-8v-8z" fill="#667eea" opacity="0.9"/>
            <path d="M12 20c0-3.3 2.7-6 6-6h12c3.3 0 6 2.7 6 6v6c0 3.3-2.7 6-6 6h-4l-4 4v-4h-4c-3.3 0-6-2.7-6-6v-6z" fill="#764ba2" opacity="0.8"/>
            <circle cx="20" cy="16" r="1.5" fill="#fff" opacity="0.8"/>
            <circle cx="26" cy="18" r="1" fill="#fff" opacity="0.6"/>
            <circle cx="32" cy="24" r="1.5" fill="#fff" opacity="0.9"/>
            <path d="M22 14l4 2M24 20l6 2" stroke="#fff" strokeWidth="1" opacity="0.5" strokeLinecap="round"/>
          </svg>
        );
      case 1:
        return (
          <svg width="48" height="48" viewBox="0 0 48 48" className="relative z-10">
            <defs>
              <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: '#667eea', stopOpacity: 1 }} />
                <stop offset="100%" style={{ stopColor: '#764ba2', stopOpacity: 1 }} />
              </linearGradient>
            </defs>
            <path d="M12 8c-6 0-8 4-8 8v8c0 4 2 8 8 8h4v-4h-4c-2 0-4-2-4-4v-8c0-2 2-4 4-4h4V8h-4z" fill="url(#grad1)" opacity="0.9"/>
            <path d="M32 12c-6 0-8 4-8 8v8c0 4 2 8 8 8h4v-4h-4c-2 0-4-2-4-4v-8c0-2 2-4 4-4h4v-4h-4z" fill="url(#grad1)" opacity="0.7"/>
            <circle cx="20" cy="16" r="2" fill="#fff" opacity="0.8"/>
            <circle cx="28" cy="20" r="2" fill="#fff" opacity="0.6"/>
            <circle cx="36" cy="24" r="2" fill="#fff" opacity="0.9"/>
          </svg>
        );
      case 2:
        return (
          <svg width="48" height="48" viewBox="0 0 48 48" className="relative z-10">
            <circle cx="24" cy="24" r="8" fill="#667eea" opacity="0.9"/>
            <circle cx="12" cy="12" r="4" fill="#764ba2" opacity="0.8"/>
            <circle cx="36" cy="12" r="4" fill="#764ba2" opacity="0.8"/>
            <circle cx="12" cy="36" r="4" fill="#764ba2" opacity="0.8"/>
            <circle cx="36" cy="36" r="4" fill="#764ba2" opacity="0.8"/>
            <line x1="16" y1="16" x2="20" y2="20" stroke="#fff" strokeWidth="2" opacity="0.6"/>
            <line x1="32" y1="16" x2="28" y2="20" stroke="#fff" strokeWidth="2" opacity="0.6"/>
            <line x1="16" y1="32" x2="20" y2="28" stroke="#fff" strokeWidth="2" opacity="0.6"/>
            <line x1="32" y1="32" x2="28" y2="28" stroke="#fff" strokeWidth="2" opacity="0.6"/>
            <text x="24" y="28" textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">💬</text>
          </svg>
        );
      case 3:
        return (
          <svg width="48" height="48" viewBox="0 0 48 48" className="relative z-10">
            <path d="M8 20c4-8 8-8 12 0s8 8 12 0s8-8 12 0" stroke="#667eea" strokeWidth="3" fill="none" opacity="0.9"/>
            <path d="M8 24c4-6 8-6 12 0s8 6 12 0s8-6 12 0" stroke="#764ba2" strokeWidth="3" fill="none" opacity="0.8"/>
            <path d="M8 28c4-4 8-4 12 0s8 4 12 0s8-4 12 0" stroke="#667eea" strokeWidth="3" fill="none" opacity="0.7"/>
            <circle cx="8" cy="24" r="3" fill="#fff" opacity="0.9"/>
            <circle cx="40" cy="24" r="3" fill="#fff" opacity="0.9"/>
            <circle cx="16" cy="16" r="1" fill="#fff" opacity="0.8"/>
            <circle cx="32" cy="32" r="1" fill="#fff" opacity="0.8"/>
            <circle cx="24" cy="12" r="1.5" fill="#fff" opacity="0.9"/>
          </svg>
        );
      case 4:
        return (
          <svg width="48" height="48" viewBox="0 0 48 48" className="relative z-10">
            <polygon points="24,4 36,12 36,28 24,36 12,28 12,12" fill="#667eea" opacity="0.9"/>
            <polygon points="24,8 32,14 32,26 24,32 16,26 16,14" fill="#764ba2" opacity="0.8"/>
            <circle cx="20" cy="18" r="2" fill="#fff" opacity="0.9"/>
            <circle cx="28" cy="18" r="2" fill="#fff" opacity="0.9"/>
            <path d="M18 26c2-2 4-2 6 0s4 2 6 0" stroke="#fff" strokeWidth="2" fill="none" opacity="0.8"/>
            <circle cx="12" cy="8" r="1" fill="#fff" opacity="0.7"/>
            <circle cx="36" cy="8" r="1" fill="#fff" opacity="0.7"/>
            <circle cx="40" cy="24" r="1" fill="#fff" opacity="0.7"/>
          </svg>
        );
      case 5:
        return (
          <svg width="48" height="48" viewBox="0 0 48 48" className="relative z-10">
            <path d="M12 24c0-6 4-10 8-10s8 4 8 10-4 10-8 10-8-4-8-10z" fill="#667eea" opacity="0.9"/>
            <path d="M28 24c0-6 4-10 8-10s8 4 8 10-4 10-8 10-8-4-8-10z" fill="#764ba2" opacity="0.8"/>
            <circle cx="16" cy="20" r="1.5" fill="#fff" opacity="0.9"/>
            <circle cx="20" cy="24" r="1.5" fill="#fff" opacity="0.7"/>
            <circle cx="16" cy="28" r="1.5" fill="#fff" opacity="0.9"/>
            <circle cx="32" cy="20" r="1.5" fill="#fff" opacity="0.9"/>
            <circle cx="28" cy="24" r="1.5" fill="#fff" opacity="0.7"/>
            <circle cx="32" cy="28" r="1.5" fill="#fff" opacity="0.9"/>
            <circle cx="24" cy="16" r="1" fill="#fff" opacity="0.6"/>
            <circle cx="24" cy="32" r="1" fill="#fff" opacity="0.6"/>
          </svg>
        );
      default:
        return (
          <i className="fas fa-user-plus text-white text-2xl"></i>
        );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="glass-effect border-white/20 w-full max-w-md shadow-2xl">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <div className="floating mb-4">
              <div 
                className="w-20 h-20 mx-auto rounded-full gradient-blue-purple flex items-center justify-center relative overflow-hidden cursor-pointer"
                onClick={cycleLogo}
              >
                <LogoComponent logoId={currentLogo} />
                
                {/* Animated ring */}
                <div className="absolute inset-0 rounded-full border-2 border-white/30 pulse-ring"></div>
                
                {/* Logo indicator */}
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
                  <div className="flex space-x-1">
                    {logos.map((_, index) => (
                      <div 
                        key={index}
                        className={`w-2 h-2 rounded-full ${
                          index === currentLogo ? 'bg-white/60' : 'bg-white/30'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <h1 className="text-4xl font-bold text-gray-800 mb-2">Daftar ChitChat</h1>
            <p className="text-gray-600">Bergabung dengan komunitas ChitChat ✨</p>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData(prev => ({ ...prev, firstName: e.target.value }))}
                  placeholder="John"
                  className="glass-effect border-white/20 focus:ring-2 focus:ring-purple-300"
                  required
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={formData.lastName}
                  onChange={(e) => setFormData(prev => ({ ...prev, lastName: e.target.value }))}
                  placeholder="Doe"
                  className="glass-effect border-white/20 focus:ring-2 focus:ring-purple-300"
                  required
                />
              </div>
            </div>

            <div>
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={formData.username}
                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                placeholder="johndoe"
                className="glass-effect border-white/20 focus:ring-2 focus:ring-purple-300"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="your@email.com"
                className="glass-effect border-white/20 focus:ring-2 focus:ring-purple-300"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                placeholder="••••••••"
                className="glass-effect border-white/20 focus:ring-2 focus:ring-purple-300"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                placeholder="••••••••"
                className="glass-effect border-white/20 focus:ring-2 focus:ring-purple-300"
                required
              />
            </div>
            
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="agreeTerms"
                checked={agreeTerms}
                onCheckedChange={(checked) => setAgreeTerms(checked as boolean)}
              />
              <Label htmlFor="agreeTerms" className="text-sm text-gray-700">
                Saya setuju dengan{' '}
                <button
                  type="button"
                  className="text-purple-600 hover:text-purple-800 underline"
                  onClick={() => {
                    toast({
                      title: "Terms & Conditions",
                      description: "Terms and conditions page coming soon!",
                    });
                  }}
                >
                  syarat dan ketentuan
                </button>
              </Label>
            </div>
            
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full gradient-blue-purple text-white hover:opacity-90 transition-all duration-300 transform hover:scale-105"
            >
              {isLoading ? (
                <>
                  <i className="fas fa-spinner fa-spin mr-2"></i>
                  Creating account...
                </>
              ) : (
                <>
                  Daftar Sekarang 🚀
                </>
              )}
            </Button>
          </form>
          
          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              Sudah punya akun?{' '}
              <button
                onClick={() => setLocation('/login')}
                className="text-purple-600 hover:text-purple-800 font-medium cursor-pointer"
              >
                Masuk di sini
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

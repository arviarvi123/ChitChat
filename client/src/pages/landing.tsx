import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useLocation } from 'wouter';
import { useTheme } from '@/components/ui/theme-provider';

export default function Landing() {
  const [, setLocation] = useLocation();
  const { theme } = useTheme();

  const features = [
    {
      icon: 'fas fa-video',
      title: 'Video Calls',
      description: 'High-quality video calls with webcam integration for face-to-face conversations.',
      theme: 'theme-pastel-pink',
    },
    {
      icon: 'fas fa-desktop',
      title: 'Screen Sharing',
      description: 'Share your screen for presentations, gaming, or watching movies together.',
      theme: 'theme-pastel-blue',
    },
    {
      icon: 'fas fa-robot',
      title: 'AI Assistant',
      description: 'Meet Chatty, your AI companion that helps make conversations more engaging.',
      theme: 'theme-pastel-purple',
    },
    {
      icon: 'fas fa-palette',
      title: 'Custom Themes',
      description: 'Personalize your experience with beautiful pastel themes and aesthetic designs.',
      theme: 'theme-sunset',
    },
    {
      icon: 'fas fa-file-upload',
      title: 'File Sharing',
      description: 'Upload and share documents, photos, videos, and any files seamlessly.',
      theme: 'theme-ocean',
    },
    {
      icon: 'fas fa-gamepad',
      title: 'Fun Games',
      description: 'Play interactive games together and discover hidden easter eggs throughout the app.',
      theme: 'theme-forest',
    },
  ];

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="glass-effect fixed w-full top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full gradient-purple-pink flex items-center justify-center">
                <i className="fas fa-comments text-white text-lg"></i>
              </div>
              <h1 className="text-2xl font-bold text-gray-800">ChitChat</h1>
            </div>
            <nav className="hidden md:flex space-x-8">
              <a href="#features" className="text-gray-700 hover:text-gray-900 transition">
                Features
              </a>
              <a href="#about" className="text-gray-700 hover:text-gray-900 transition">
                About
              </a>
              <a href="#contact" className="text-gray-700 hover:text-gray-900 transition">
                Contact
              </a>
            </nav>
            <Button 
              onClick={() => setLocation('/login')}
              className="gradient-purple-pink text-white hover:shadow-lg transition"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-24 pb-12 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <div className="floating mb-8">
            <div className="w-24 h-24 mx-auto rounded-full gradient-purple-pink flex items-center justify-center text-4xl">
              💬
            </div>
          </div>
          <h2 className="text-5xl md:text-7xl font-bold text-gray-800 mb-6">
            Connect & Chat{' '}
            <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              Everywhere
            </span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            The ultimate communication platform for learning, gaming, watching movies together, and just having fun. 
            Connect with friends through video, voice, and chat in one beautiful app.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={() => setLocation('/login')}
              size="lg"
              className="gradient-blue-purple text-white text-lg hover:shadow-xl transition"
            >
              <i className="fas fa-rocket mr-2"></i>
              Start Chatting Now
            </Button>
            <Button 
              variant="outline"
              size="lg"
              className="glass-effect text-gray-700 text-lg hover:shadow-xl transition"
              onClick={() => {
                // Scroll to features section
                document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
              }}
            >
              <i className="fas fa-play mr-2"></i>
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h3 className="text-4xl font-bold text-center text-gray-800 mb-12">
            Amazing Features
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card 
                key={index}
                className="glass-effect border-white/20 hover:shadow-xl transition-all duration-300 transform hover:scale-105"
              >
                <CardContent className="p-8 text-center">
                  <div className={`w-16 h-16 mx-auto rounded-full ${feature.theme} flex items-center justify-center mb-4`}>
                    <i className={`${feature.icon} text-white text-2xl`}></i>
                  </div>
                  <h4 className="text-xl font-semibold text-gray-800 mb-4">
                    {feature.title}
                  </h4>
                  <p className="text-gray-600">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-4xl font-bold text-gray-800 mb-8">
            Why Choose ChitChat?
          </h3>
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 text-left">
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 rounded-full gradient-purple-pink flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-check text-white text-sm"></i>
                </div>
                <div>
                  <h5 className="font-semibold text-gray-800 mb-2">Gen-Z Design</h5>
                  <p className="text-gray-600">Beautiful pastel themes and minimalist aesthetic that represents modern communication.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 rounded-full gradient-blue-purple flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-check text-white text-sm"></i>
                </div>
                <div>
                  <h5 className="font-semibold text-gray-800 mb-2">All-in-One Platform</h5>
                  <p className="text-gray-600">Chat, video calls, screen sharing, games, and more - everything you need in one place.</p>
                </div>
              </div>
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 rounded-full theme-forest flex items-center justify-center flex-shrink-0">
                  <i className="fas fa-check text-white text-sm"></i>
                </div>
                <div>
                  <h5 className="font-semibold text-gray-800 mb-2">AI-Powered</h5>
                  <p className="text-gray-600">Smart AI assistant to enhance your conversations and make them more engaging.</p>
                </div>
              </div>
            </div>
            <div className="glass-effect rounded-3xl p-8 text-center">
              <div className="w-32 h-32 mx-auto rounded-full gradient-purple-pink flex items-center justify-center mb-6 floating">
                <i className="fas fa-heart text-white text-4xl"></i>
              </div>
              <h4 className="text-2xl font-bold text-gray-800 mb-4">
                Join the Community
              </h4>
              <p className="text-gray-600 mb-6">
                Connect with friends, make new ones, and be part of the ChitChat family.
              </p>
              <Button 
                onClick={() => setLocation('/register')}
                className="gradient-purple-pink text-white"
              >
                Join Now - It's Free!
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <Card className="glass-effect border-white/20">
            <CardContent className="p-12">
              <h3 className="text-3xl font-bold text-gray-800 mb-6">
                Ready to Start Chatting?
              </h3>
              <p className="text-xl text-gray-600 mb-8">
                Join thousands of users who are already connecting, learning, and having fun on ChitChat.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button 
                  onClick={() => setLocation('/register')}
                  size="lg"
                  className="gradient-purple-pink text-white text-lg"
                >
                  <i className="fas fa-user-plus mr-2"></i>
                  Create Account
                </Button>
                <Button 
                  onClick={() => setLocation('/login')}
                  variant="outline"
                  size="lg"
                  className="text-lg"
                >
                  <i className="fas fa-sign-in-alt mr-2"></i>
                  Sign In
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="glass-effect border-t border-white/20 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <div className="w-8 h-8 rounded-full gradient-purple-pink flex items-center justify-center">
              <i className="fas fa-comments text-white"></i>
            </div>
            <h4 className="text-lg font-bold text-gray-800">ChitChat</h4>
          </div>
          <p className="text-gray-600 mb-4">
            Connect & Chat Everywhere - The future of communication is here.
          </p>
          <div className="flex justify-center space-x-6 text-sm text-gray-500">
            <a href="#" className="hover:text-gray-700 transition">Privacy Policy</a>
            <a href="#" className="hover:text-gray-700 transition">Terms of Service</a>
            <a href="#" className="hover:text-gray-700 transition">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

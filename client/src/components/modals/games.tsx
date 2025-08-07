import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface GamesProps {
  isOpen: boolean;
  onClose: () => void;
}

type GameType = 'tictactoe' | 'quiz' | 'draw' | 'memory' | 'snake' | 'trivia';

interface Game {
  id: GameType;
  name: string;
  description: string;
  emoji: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

const games: Game[] = [
  {
    id: 'tictactoe',
    name: 'Tic Tac Toe',
    description: 'Classic strategy game for two players',
    emoji: '⭕',
    difficulty: 'Easy',
  },
  {
    id: 'quiz',
    name: 'Quiz Time',
    description: 'Test your knowledge with fun trivia',
    emoji: '🧠',
    difficulty: 'Medium',
  },
  {
    id: 'draw',
    name: 'Draw & Guess',
    description: 'Draw something and let friends guess',
    emoji: '🎨',
    difficulty: 'Easy',
  },
  {
    id: 'memory',
    name: 'Memory Match',
    description: 'Find matching pairs in this memory game',
    emoji: '🃏',
    difficulty: 'Medium',
  },
  {
    id: 'snake',
    name: 'Snake Game',
    description: 'Classic snake game with a modern twist',
    emoji: '🐍',
    difficulty: 'Hard',
  },
  {
    id: 'trivia',
    name: 'Trivia Challenge',
    description: 'Answer questions across various categories',
    emoji: '❓',
    difficulty: 'Medium',
  },
];

export function Games({ isOpen, onClose }: GamesProps) {
  const [selectedGame, setSelectedGame] = useState<GameType | null>(null);
  const { toast } = useToast();

  const handleGameStart = (gameId: GameType) => {
    // For now, just show a toast. In a real implementation, 
    // this would start the game or navigate to a game component
    toast({
      title: `Starting ${games.find(g => g.id === gameId)?.name}! 🎮`,
      description: "Game feature coming soon! Stay tuned for more fun.",
    });
    
    // Create sparkle effect
    const sparkles = ['✨', '🎉', '🌟', '💫', '⭐'];
    const randomSparkle = sparkles[Math.floor(Math.random() * sparkles.length)];
    
    // Add easter egg sparkle
    const sparkleElement = document.createElement('div');
    sparkleElement.innerHTML = randomSparkle;
    sparkleElement.className = 'easter-egg';
    sparkleElement.style.left = '50%';
    sparkleElement.style.top = '50%';
    document.body.appendChild(sparkleElement);
    
    setTimeout(() => {
      sparkleElement.remove();
    }, 2000);
    
    setSelectedGame(gameId);
  };

  const getDifficultyColor = (difficulty: Game['difficulty']) => {
    switch (difficulty) {
      case 'Easy':
        return 'text-green-600 bg-green-100';
      case 'Medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'Hard':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-effect border-white/20 max-w-4xl max-h-screen overflow-y-auto">
        <DialogHeader>
          <div className="text-center mb-4">
            <div className="w-16 h-16 mx-auto rounded-full gradient-purple-pink flex items-center justify-center mb-4 floating">
              <i className="fas fa-gamepad text-white text-2xl"></i>
            </div>
            <DialogTitle className="text-2xl font-bold text-gray-800 mb-2">
              Mini Games
            </DialogTitle>
            <p className="text-gray-600">Play fun games while chatting with friends!</p>
          </div>
        </DialogHeader>

        <div className="grid md:grid-cols-3 gap-6 mb-6">
          {games.map((game) => (
            <Card 
              key={game.id}
              className={`glass-effect border-white/20 cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:scale-105 ${
                selectedGame === game.id ? 'ring-2 ring-purple-500' : ''
              }`}
              onClick={() => handleGameStart(game.id)}
            >
              <CardContent className="p-6 text-center">
                <div className="text-6xl mb-4 floating" style={{ animationDelay: `${Math.random() * 2}s` }}>
                  {game.emoji}
                </div>
                <h4 className="font-semibold text-gray-800 mb-2 text-lg">{game.name}</h4>
                <p className="text-sm text-gray-600 mb-4">{game.description}</p>
                <div className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getDifficultyColor(game.difficulty)}`}>
                  {game.difficulty}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Game Features */}
        <div className="space-y-4">
          <Card className="glass-effect border-white/20">
            <CardContent className="p-6">
              <h4 className="font-semibold text-gray-800 mb-3 flex items-center">
                <i className="fas fa-star text-yellow-500 mr-2"></i>
                Coming Soon Features
              </h4>
              <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <i className="fas fa-trophy text-amber-500"></i>
                  <span>Leaderboards & Achievements</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="fas fa-users text-blue-500"></i>
                  <span>Multiplayer Support</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="fas fa-gift text-purple-500"></i>
                  <span>Daily Challenges</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="fas fa-coins text-green-500"></i>
                  <span>Reward System</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Easter Egg Hint */}
          <div className="text-center">
            <p className="text-xs text-gray-500 opacity-75">
              💫 Psst... Try double-clicking on floating elements for a surprise! ✨
            </p>
          </div>
        </div>

        <div className="flex justify-center space-x-4 mt-6">
          <Button onClick={onClose} variant="outline" className="px-8">
            <i className="fas fa-times mr-2"></i>
            Close
          </Button>
          <Button 
            className="gradient-purple-pink text-white px-8"
            onClick={() => {
              toast({
                title: "Games Hub Opening! 🎮",
                description: "Full gaming experience coming in the next update!",
              });
            }}
          >
            <i className="fas fa-external-link-alt mr-2"></i>
            Open Games Hub
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

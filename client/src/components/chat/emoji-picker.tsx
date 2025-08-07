import React from 'react';
import { Card } from '@/components/ui/card';

interface EmojiPickerProps {
  onEmojiSelect: (emoji: string) => void;
  onClose: () => void;
  className?: string;
}

const EMOJIS = [
  '😀', '😂', '🥰', '😎', '🤔', '👍', '❤️', '🎉',
  '🔥', '💯', '🚀', '⭐', '🎮', '📚', '☕', '🌈',
  '🎵', '🏠', '🌟', '💖', '✨', '🎊', '🎈', '🍕',
  '🐱', '🐶', '🦄', '🌸', '🌺', '🌻', '🌷', '🌹'
];

export function EmojiPicker({ onEmojiSelect, onClose, className }: EmojiPickerProps) {
  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 z-40" 
        onClick={onClose}
      />
      
      {/* Emoji Picker */}
      <Card className={`emoji-picker p-4 shadow-xl z-50 ${className}`}>
        <div className="grid grid-cols-8 gap-2 text-2xl">
          {EMOJIS.map((emoji, index) => (
            <button
              key={index}
              onClick={() => onEmojiSelect(emoji)}
              className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-gray-100 hover:scale-125 transition-all duration-200 cursor-pointer"
            >
              {emoji}
            </button>
          ))}
        </div>
      </Card>
    </>
  );
}

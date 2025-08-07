import React, { useRef, useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface WhiteboardProps {
  isOpen: boolean;
  onClose: () => void;
}

type Tool = 'pen' | 'eraser' | 'line' | 'rectangle' | 'circle';

export function Whiteboard({ isOpen, onClose }: WhiteboardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentTool, setCurrentTool] = useState<Tool>('pen');
  const [strokeColor, setStrokeColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(3);
  const { toast } = useToast();

  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas size
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
      
      // Set default styles
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [isOpen, strokeColor, strokeWidth]);

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDrawing(true);
    
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (currentTool === 'pen') {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = strokeWidth;
      ctx.lineTo(x, y);
      ctx.stroke();
    } else if (currentTool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = strokeWidth * 2;
      ctx.lineTo(x, y);
      ctx.stroke();
    }
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    toast({
      title: "Canvas cleared! 🧹",
      description: "Ready for your next masterpiece!",
    });
  };

  const downloadCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = 'chitchat-whiteboard.png';
    link.href = canvas.toDataURL();
    link.click();
    
    toast({
      title: "Whiteboard saved! 💾",
      description: "Your drawing has been downloaded.",
    });
  };

  const tools = [
    { id: 'pen' as Tool, icon: 'fas fa-pen', label: 'Pen', color: 'text-blue-600' },
    { id: 'eraser' as Tool, icon: 'fas fa-eraser', label: 'Eraser', color: 'text-red-600' },
    { id: 'line' as Tool, icon: 'fas fa-minus', label: 'Line', color: 'text-green-600' },
    { id: 'rectangle' as Tool, icon: 'fas fa-square', label: 'Rectangle', color: 'text-purple-600' },
    { id: 'circle' as Tool, icon: 'fas fa-circle', label: 'Circle', color: 'text-orange-600' },
  ];

  const colors = [
    '#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00',
    '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#FFC0CB'
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-white max-w-6xl h-5/6 flex flex-col border-0 p-0">
        {/* Header */}
        <DialogHeader className="glass-effect p-4 border-b border-white/20 rounded-t-3xl">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-xl font-bold text-gray-800">
              Collaborative Whiteboard
            </DialogTitle>
            <div className="flex items-center space-x-3">
              {/* Tools */}
              {tools.map((tool) => (
                <Button
                  key={tool.id}
                  onClick={() => setCurrentTool(tool.id)}
                  variant={currentTool === tool.id ? "default" : "ghost"}
                  size="sm"
                  className={`p-2 ${currentTool === tool.id ? 'gradient-purple-pink text-white' : 'glass-effect text-gray-700'} hover:shadow-lg transition`}
                  title={tool.label}
                >
                  <i className={tool.icon}></i>
                </Button>
              ))}
              
              {/* Color Picker */}
              <div className="flex space-x-1">
                {colors.slice(0, 5).map((color) => (
                  <button
                    key={color}
                    onClick={() => setStrokeColor(color)}
                    className={`w-6 h-6 rounded-full border-2 hover:scale-110 transition ${
                      strokeColor === color ? 'border-gray-800' : 'border-gray-300'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              
              {/* Stroke Width */}
              <input
                type="range"
                min="1"
                max="20"
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(parseInt(e.target.value))}
                className="w-16"
              />
              
              {/* Actions */}
              <Button
                onClick={clearCanvas}
                variant="outline"
                size="sm"
                className="p-2 glass-effect text-gray-700 hover:shadow-lg transition"
                title="Clear All"
              >
                <i className="fas fa-trash"></i>
              </Button>
              
              <Button
                onClick={downloadCanvas}
                variant="outline"
                size="sm"
                className="p-2 glass-effect text-gray-700 hover:shadow-lg transition"
                title="Download"
              >
                <i className="fas fa-download"></i>
              </Button>
              
              <Button
                onClick={onClose}
                variant="outline"
                size="sm"
                className="p-2 glass-effect text-gray-700 hover:shadow-lg transition"
              >
                <i className="fas fa-times"></i>
              </Button>
            </div>
          </div>
          
          {/* Tool Info */}
          <div className="flex items-center justify-between text-sm text-gray-600 mt-2">
            <div className="flex items-center space-x-4">
              <span>Tool: <strong>{tools.find(t => t.id === currentTool)?.label}</strong></span>
              <span>Size: <strong>{strokeWidth}px</strong></span>
              <span>Color: <div className="inline-block w-4 h-4 rounded-full border border-gray-300 ml-1" style={{ backgroundColor: strokeColor }}></div></span>
            </div>
            <div className="text-xs">
              💡 Click and drag to draw • Double-click tools for options
            </div>
          </div>
        </DialogHeader>
        
        {/* Canvas Container */}
        <div className="flex-1 bg-white p-4">
          <Card className="w-full h-full border-2 border-dashed border-gray-300 rounded-2xl overflow-hidden relative">
            <canvas
              ref={canvasRef}
              className="w-full h-full cursor-crosshair"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
            />
            
            {/* Watermark */}
            <div className="absolute bottom-4 right-4 opacity-50 pointer-events-none">
              <div className="glass-effect rounded-lg px-3 py-1 text-xs text-gray-600">
                ChitChat Whiteboard
              </div>
            </div>
            
            {/* Grid overlay for better drawing experience */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-10"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)
                `,
                backgroundSize: '20px 20px'
              }}
            />
          </Card>
        </div>
        
        {/* Footer */}
        <div className="glass-effect p-4 border-t border-white/20 rounded-b-3xl">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center space-x-4">
              <span className="flex items-center">
                <i className="fas fa-users mr-2 text-green-500"></i>
                1 person drawing
              </span>
              <span className="flex items-center">
                <i className="fas fa-wifi mr-2 text-blue-500"></i>
                Connected
              </span>
            </div>
            <div className="text-xs">
              Share this whiteboard with friends for real-time collaboration
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

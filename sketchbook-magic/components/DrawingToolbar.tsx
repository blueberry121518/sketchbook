import React from 'react';
import { Pencil, Eraser, Paintbrush } from 'lucide-react';

interface DrawingToolbarProps {
  activeTool: 'pencil' | 'watercolor' | 'eraser';
  onToolChange: (tool: 'pencil' | 'watercolor' | 'eraser') => void;
  color: string;
  onColorChange: (color: string) => void;
  size: number;
  onSizeChange: (size: number) => void;
  disabled?: boolean;
  orientation?: 'horizontal' | 'vertical';
}

const COLORS = [
  '#4A3B52', // Dark Text
  '#FF6B6B', // Red Accent
  '#FFA07A', // Light Salmon
  '#FBECAF', // Pastel Yellow
  '#2E8B57', // Sea Green
  '#99C7EC', // Pastel Blue
  '#E7D5FF', // Pastel Purple
  '#F5BDD1', // Pastel Pink
  '#8B4513', // Brown
  '#000000', // Black
];

const DrawingToolbar: React.FC<DrawingToolbarProps> = ({
  activeTool,
  onToolChange,
  color,
  onColorChange,
  size,
  onSizeChange,
  disabled,
  orientation = 'horizontal'
}) => {
  const isVertical = orientation === 'vertical';

  return (
    <div className={`
      flex ${isVertical ? 'flex-col' : 'flex-row'} gap-3 p-3 
      bg-gray-50/90 backdrop-blur rounded-2xl border border-gray-200 shadow-sm transition-opacity 
      ${disabled ? 'opacity-50 pointer-events-none' : ''}
    `}>
      
      {/* Tools Section */}
      <div className={`flex ${isVertical ? 'flex-col' : 'flex-row'} items-center justify-between gap-4`}>
        <div className={`flex ${isVertical ? 'flex-col' : 'flex-row'} gap-1 bg-white p-1 rounded-xl shadow-sm border border-gray-100`}>
          <button
            onClick={() => onToolChange('pencil')}
            className={`p-2 rounded-lg transition-all ${activeTool === 'pencil' ? 'bg-pastel-blue text-white shadow-sm' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
            title="Pencil"
          >
            <Pencil size={18} />
          </button>
          <button
            onClick={() => onToolChange('watercolor')}
            className={`p-2 rounded-lg transition-all ${activeTool === 'watercolor' ? 'bg-pastel-purple text-white shadow-sm' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
            title="Watercolor Brush"
          >
            <Paintbrush size={18} />
          </button>
          <button
            onClick={() => onToolChange('eraser')}
            className={`p-2 rounded-lg transition-all ${activeTool === 'eraser' ? 'bg-pastel-pink text-white shadow-sm' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
            title="Eraser"
          >
            <Eraser size={18} />
          </button>
        </div>

        {/* Size Slider */}
        <div className={`flex ${isVertical ? 'flex-col w-full' : 'flex-row flex-grow min-w-[100px]'} items-center gap-2 `}>
          {isVertical ? null : <div className="w-1.5 h-1.5 rounded-full bg-gray-300" />}
          <input
            type="range"
            min="2"
            max="40"
            value={size}
            onChange={(e) => onSizeChange(Number(e.target.value))}
            className={`
              ${isVertical ? 'w-full h-2' : 'w-full h-2'} 
              bg-gray-200 rounded-lg appearance-none cursor-pointer accent-pastel-mint
            `}
            title={`Brush size: ${size}`}
          />
          {isVertical ? null : <div className="w-4 h-4 rounded-full bg-gray-300" />}
        </div>
      </div>

      {/* Separator if vertical */}
      {isVertical && <div className="h-px w-full bg-gray-200 my-1" />}

      {/* Colors (Hidden if Eraser is active) */}
      {activeTool !== 'eraser' && (
        <div className={`flex flex-wrap gap-2 ${isVertical ? 'justify-center w-[40px]' : 'justify-center'}`}>
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => onColorChange(c)}
              className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${color === c ? 'border-gray-600 scale-110 shadow-sm' : 'border-transparent'}`}
              style={{ backgroundColor: c }}
              aria-label={`Select color ${c}`}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default DrawingToolbar;
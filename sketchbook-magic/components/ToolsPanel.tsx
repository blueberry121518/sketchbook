
import React, { ReactNode } from 'react';
import DrawingToolbar from './DrawingToolbar';

interface ToolsPanelProps {
  activeTool: 'pencil' | 'watercolor' | 'eraser';
  onToolChange: (tool: 'pencil' | 'watercolor' | 'eraser') => void;
  color: string;
  onColorChange: (color: string) => void;
  size: number;
  onSizeChange: (size: number) => void;
  isGenerating: boolean;
  error: string | null;
  children: ReactNode; // For Action Buttons
}

const ToolsPanel: React.FC<ToolsPanelProps> = ({
  activeTool,
  onToolChange,
  color,
  onColorChange,
  size,
  onSizeChange,
  isGenerating,
  error,
  children
}) => {
  return (
    <div className="flex flex-col gap-4 w-32 shrink-0 pt-4">
      {/* Drawing Toolbar - Vertical Mode */}
      <DrawingToolbar
        activeTool={activeTool}
        onToolChange={onToolChange}
        color={color}
        onColorChange={onColorChange}
        size={size}
        onSizeChange={onSizeChange}
        disabled={isGenerating}
        orientation="vertical"
      />

      {/* Error Message Bubble */}
      {error && (
        <div className="bg-red-100 text-red-500 text-xs py-2 px-3 rounded-xl font-bold animate-pulse text-center shadow-sm border border-red-200">
          {error}
        </div>
      )}

      {/* Action Buttons (Generate, Redraw, etc) */}
      <div className="flex flex-col gap-3 mt-2">
        {children}
      </div>
    </div>
  );
};

export default ToolsPanel;

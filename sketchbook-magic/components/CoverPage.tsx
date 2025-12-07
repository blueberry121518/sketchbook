
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArtStyle, BookState, Stroke } from '../types';
import { Wand2, BookOpen, Loader2, RefreshCcw } from 'lucide-react';
import DrawingCanvas from './DrawingCanvas';
import ToolsPanel from './ToolsPanel';
import { generateIllustration } from '../services/geminiService';

interface CoverPageProps {
  title: string;
  authors: string;
  style: ArtStyle;
  coverImage: string | null;
  strokes: Stroke[];
  isGenerating: boolean;
  onUpdate: (updates: Partial<BookState>) => void;
  onStartStory: () => void;
}

const CoverPage: React.FC<CoverPageProps> = ({
  title,
  authors,
  style,
  coverImage,
  strokes,
  isGenerating,
  onUpdate,
  onStartStory,
}) => {
  const [tool, setTool] = useState<'pencil' | 'eraser' | 'watercolor'>('pencil');
  const [color, setColor] = useState('#4A3B52');
  const [brushSize, setBrushSize] = useState(5);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateCover = async () => {
    if (!title.trim()) {
        setError("Please add a title!");
        return;
    }
    if (strokes.length === 0) {
        setError("Please draw something!");
        return;
    }
    
    setError(null);
    onUpdate({ isGeneratingCover: true });

    try {
        const canvas = document.querySelector('#cover-canvas canvas') as HTMLCanvasElement;
        if (!canvas) throw new Error("Canvas not found");
        
        const base64 = canvas.toDataURL();
        const prompt = `Book cover art for a story titled "${title}" by ${authors || 'an unknown author'}. ${style}. Colorful, inviting, storybook aesthetic.`;
        
        const imageUrl = await generateIllustration(base64, prompt);
        onUpdate({ coverImage: imageUrl, isGeneratingCover: false });
    } catch (e) {
        console.error(e);
        setError("Oops! Magic failed. Try again.");
        onUpdate({ isGeneratingCover: false });
    }
  };

  const handleRedraw = () => {
    onUpdate({ coverImage: null });
  };

  return (
    <div className="flex flex-row items-start justify-center gap-8 w-full max-w-5xl">
      
      {/* LEFT: Tools sitting on the desk */}
      {!coverImage && (
        <ToolsPanel
          activeTool={tool}
          onToolChange={setTool}
          color={color}
          onColorChange={setColor}
          size={brushSize}
          onSizeChange={setBrushSize}
          isGenerating={isGenerating}
          error={error}
        >
          <button
              onClick={handleGenerateCover}
              disabled={isGenerating}
              className="w-full bg-pastel-mint text-game-text py-4 rounded-2xl font-game font-bold shadow-game-btn border-b-4 border-teal-200 hover:brightness-105 active:border-b-0 active:translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex flex-col items-center justify-center gap-2"
          >
              {isGenerating ? <Loader2 className="animate-spin" size={24} /> : <Wand2 size={24} />}
              <span>Paint Cover!</span>
          </button>
        </ToolsPanel>
      )}

      {/* If cover is generated, we show the "Start/Redraw" buttons on the desk instead of drawing tools */}
      {coverImage && (
        <div className="flex flex-col gap-4 w-32 shrink-0 pt-4">
             <button
                onClick={onStartStory}
                className="w-full bg-pastel-purple text-white py-4 rounded-2xl font-game font-bold text-lg shadow-game-btn border-b-4 border-purple-300 hover:bg-purple-400 active:border-b-0 active:translate-y-1 transition-all flex flex-col items-center justify-center gap-1"
            >
                <BookOpen size={24} />
                <span>Read Story</span>
            </button>
            <button
                onClick={handleRedraw}
                className="w-full bg-white text-gray-500 py-3 rounded-2xl font-game font-bold text-sm shadow-sm border border-gray-200 hover:bg-red-50 hover:text-red-500 transition-all flex items-center justify-center gap-2"
            >
                <RefreshCcw size={16} />
                Redraw
            </button>
        </div>
      )}

      {/* RIGHT: The Paper Sheet */}
      <div className="bg-paper-white shadow-spine rounded-r-lg p-8 flex flex-col items-center gap-6 relative min-h-[600px]">
         {/* Texture Overlay */}
         <div className="absolute inset-0 bg-paper opacity-50 pointer-events-none rounded-r-lg" />
         
         {/* Style Badge */}
         <div className="absolute top-6 right-8 z-20">
            <span className="bg-pastel-purple/20 text-pastel-purple px-3 py-1 rounded-full text-xs font-bold border border-pastel-purple/50 uppercase tracking-wider">
                {style}
            </span>
         </div>

         {/* Title Section */}
         <div className="relative z-10 w-full max-w-lg pt-2 text-center flex flex-col gap-2">
            <input 
                type="text" 
                value={title}
                onChange={(e) => onUpdate({ title: e.target.value })}
                placeholder="Write your story title..."
                className="w-full text-center text-4xl font-game text-game-text bg-transparent border-b-2 border-dashed border-gray-300 focus:border-pastel-purple outline-none px-2 py-2 placeholder-gray-300 transition-colors"
            />
             <input 
                type="text"
                value={authors}
                onChange={(e) => onUpdate({ authors: e.target.value })}
                placeholder="By..."
                className="w-full text-center text-xl font-game text-game-text/80 bg-transparent border-b border-dashed border-gray-300 focus:border-pastel-purple outline-none px-2 py-1 placeholder-gray-300 transition-colors"
            />
        </div>

        {/* Canvas Area */}
        <div 
            id="cover-canvas"
            className="relative z-10 w-[512px] h-[512px] bg-white border-4 border-gray-200 rounded-lg shadow-inner overflow-hidden group"
        >
            <AnimatePresence mode="popLayout">
                {coverImage ? (
                        <motion.div 
                        key="image"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-20"
                        >
                        <img 
                            src={coverImage} 
                            alt="Cover Art" 
                            className="w-full h-full object-fill" 
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        key="canvas"
                        className="absolute inset-0 z-10"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                            <DrawingCanvas
                            width={512} 
                            height={512} 
                            strokes={strokes}
                            onStrokesChange={(s) => onUpdate({ coverStrokes: s })}
                            tool={tool}
                            color={color}
                            brushSize={brushSize}
                            readOnly={isGenerating}
                            onExport={() => {}} 
                        />
                    </motion.div>
                )}
            </AnimatePresence>

                {/* Loading Overlay */}
                {isGenerating && (
                <div className="absolute inset-0 z-30 bg-white/80 flex flex-col items-center justify-center backdrop-blur-sm">
                    <p className="font-game text-pastel-purple text-lg mt-4 animate-pulse">Creating Cover Art...</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default CoverPage;

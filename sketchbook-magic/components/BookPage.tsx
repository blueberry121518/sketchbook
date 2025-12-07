
import React, { useState, forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageData, ArtStyle } from '../types';
import DrawingCanvas from './DrawingCanvas';
import ToolsPanel from './ToolsPanel';
import { enhancePrompt, generateIllustration } from '../services/geminiService';
import { Loader2, Wand2, RefreshCcw } from 'lucide-react';

interface BookPageProps {
  page: PageData;
  pageNumber: number;
  style: ArtStyle;
  onUpdate: (id: string, updates: Partial<PageData>) => void;
  readOnly: boolean;
}

const BookPage = forwardRef<HTMLDivElement, BookPageProps>((props, ref) => {
  const { page, pageNumber, style, onUpdate, readOnly } = props;
  const [tool, setTool] = useState<'pencil' | 'eraser' | 'watercolor'>('pencil');
  const [color, setColor] = useState('#4A3B52');
  const [brushSize, setBrushSize] = useState(5);
  const [error, setError] = useState<string | null>(null);

  const handleRender = async () => {
    if (page.strokes.length === 0) {
      setError("Draw something!");
      return;
    }

    onUpdate(page.id, { isGenerating: true });
    setError(null);

    try {
      const canvas = document.querySelector(`[data-page-id="${page.id}"] canvas`) as HTMLCanvasElement;
      if (!canvas) throw new Error("Canvas not found");
      const base64 = canvas.toDataURL();
      const enhancedPrompt = await enhancePrompt(page.narrative || "A playful sketch", style);
      const imageUrl = await generateIllustration(base64, enhancedPrompt);

      onUpdate(page.id, { generatedImage: imageUrl, isGenerating: false });

    } catch (err: any) {
      console.error(err);
      setError("Magic failed. Try again.");
      onUpdate(page.id, { isGenerating: false });
    }
  };

  const handleReset = () => {
    onUpdate(page.id, { generatedImage: null });
  };

  return (
    <div ref={ref} className="flex flex-row items-start justify-center gap-8 w-full max-w-5xl">
       
      {/* LEFT: Tools sitting on the desk */}
      {!page.generatedImage && !readOnly && (
        <ToolsPanel
          activeTool={tool}
          onToolChange={setTool}
          color={color}
          onColorChange={setColor}
          size={brushSize}
          onSizeChange={setBrushSize}
          isGenerating={page.isGenerating}
          error={error}
        >
           <button
              onClick={handleRender}
              disabled={page.isGenerating}
              className="w-full bg-pastel-purple text-white py-4 rounded-2xl shadow-game-btn border-b-4 border-purple-300 hover:bg-purple-400 active:border-b-0 active:translate-y-1 transition-all font-game font-bold flex flex-col items-center gap-2"
           >
             {page.isGenerating ? <Loader2 className="animate-spin" /> : <Wand2 size={24} />}
             <span>Magic!</span>
           </button>
        </ToolsPanel>
      )}

      {/* If Image Generated: Show only Redraw button on desk */}
      {(page.generatedImage || readOnly) && !page.isGenerating && (
          <div className="flex flex-col gap-4 w-32 shrink-0 pt-4">
               {page.generatedImage && !readOnly && (
                    <button 
                    onClick={handleReset}
                    className="w-full bg-white text-gray-500 py-3 rounded-2xl shadow-sm border border-gray-200 hover:bg-red-50 hover:text-red-500 transition-all font-game text-sm flex items-center justify-center gap-2"
                    >
                    <RefreshCcw size={16} />
                    Redraw
                    </button>
                )}
          </div>
      )}

      {/* RIGHT: The Paper Sheet */}
      <div className="bg-paper-white shadow-spine rounded-r-lg p-8 flex flex-col items-center relative min-h-[600px] w-full max-w-2xl">
          {/* Paper Texture Overlay */}
          <div className="absolute inset-0 bg-paper opacity-40 pointer-events-none rounded-r-lg" />

          {/* Page Number */}
          <div className="absolute top-4 right-6 font-game text-gray-400 text-lg opacity-50 z-10">
            Page {pageNumber}
          </div>

          {/* Canvas Area */}
          <div className="relative z-10 w-full flex justify-center mt-6">
             <div 
                className="w-[512px] h-[512px] bg-white border-2 border-dashed border-gray-300 rounded-xl overflow-hidden shadow-inner relative"
                data-page-id={page.id}
            >
                <AnimatePresence mode="popLayout">
                {page.generatedImage ? (
                    <motion.div 
                    key="image"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-20"
                    >
                    <img 
                        src={page.generatedImage} 
                        alt="Generated Art" 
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
                        strokes={page.strokes}
                        onStrokesChange={(s) => onUpdate(page.id, { strokes: s })}
                        tool={tool}
                        color={color}
                        brushSize={brushSize}
                        readOnly={readOnly || page.isGenerating}
                        onExport={() => {}} 
                    />
                    </motion.div>
                )}
                </AnimatePresence>

                {/* Loading Overlay */}
                {page.isGenerating && (
                <div className="absolute inset-0 z-30 bg-white/90 flex flex-col items-center justify-center backdrop-blur-sm">
                    <p className="font-game text-xl text-pastel-purple animate-pulse">Working Magic...</p>
                </div>
                )}
            </div>
          </div>

          {/* Narrative Section */}
          <div className="mt-8 mb-2 relative z-10 w-full max-w-[512px]">
            {page.generatedImage ? (
              <div className="flex-grow flex items-center justify-center p-4 text-center bg-paper-cream rounded-xl border-2 border-dashed border-pastel-yellow shadow-sm">
                <p className="font-serif text-xl font-medium text-game-text leading-relaxed italic">
                  "{page.narrative}"
                </p>
              </div>
            ) : (
              <div className="relative group">
                <textarea
                  value={page.narrative}
                  onChange={(e) => onUpdate(page.id, { narrative: e.target.value })}
                  placeholder={readOnly ? "" : "Write your story here..."}
                  disabled={readOnly || page.isGenerating}
                  className="w-full bg-transparent border-b-2 border-gray-200 focus:border-pastel-purple outline-none resize-none font-body text-lg text-game-text placeholder-gray-300 p-2 transition-colors text-center"
                  rows={2}
                />
              </div>
            )}
          </div>

      </div>
    </div>
  );
});

BookPage.displayName = 'BookPage';
export default BookPage;

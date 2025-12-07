
import React, { useState } from 'react';
import { BookState, ArtStyle, PageData } from './types';
import StyleSelector from './components/StyleSelector';
import BookPage from './components/BookPage';
import CoverPage from './components/CoverPage';
import { ChevronLeft, ChevronRight, Home, Plus } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';
import { AnimatePresence, motion } from 'framer-motion';

const createPage = (): PageData => ({
  id: uuidv4(),
  strokes: [],
  narrative: '',
  generatedImage: null,
  isGenerating: false,
});

export default function App() {
  // Initial state includes one empty story page
  const [bookState, setBookState] = useState<BookState>({
    title: 'The Magic Story',
    authors: '',
    coverImage: null,
    coverStrokes: [],
    isGeneratingCover: false,
    style: ArtStyle.CRAYON,
    pages: [createPage()],
    currentPageIndex: 0, // 0 is Cover
    isComplete: false,
  });

  const [hasStarted, setHasStarted] = useState(false);

  // --- Actions ---

  const handleStyleSelect = (style: ArtStyle) => {
    setBookState(prev => ({ ...prev, style }));
    setHasStarted(true);
  };

  const handleUpdateCover = (updates: Partial<BookState>) => {
    setBookState(prev => ({ ...prev, ...updates }));
  };

  const handleStartStory = () => {
    setBookState(prev => ({ ...prev, currentPageIndex: 1 }));
  };

  const updatePage = (id: string, updates: Partial<PageData>) => {
    setBookState(prev => ({
      ...prev,
      pages: prev.pages.map(p => p.id === id ? { ...p, ...updates } : p)
    }));
  };

  const nextPage = () => {
    const isLastPage = bookState.currentPageIndex === bookState.pages.length;
    
    if (isLastPage) {
        // Add new page automatically if at end
        setBookState(prev => ({
            ...prev,
            pages: [...prev.pages, createPage()],
            currentPageIndex: prev.currentPageIndex + 1
        }));
    } else {
        setBookState(prev => ({
            ...prev,
            currentPageIndex: prev.currentPageIndex + 1
        }));
    }
  };

  const prevPage = () => {
    if (bookState.currentPageIndex > 0) {
        setBookState(prev => ({
            ...prev,
            currentPageIndex: prev.currentPageIndex - 1
        }));
    }
  };

  const goHome = () => {
    setHasStarted(false);
    setBookState({
        title: 'The Magic Story',
        authors: '',
        coverImage: null,
        coverStrokes: [],
        isGeneratingCover: false,
        style: ArtStyle.CRAYON,
        pages: [createPage()],
        currentPageIndex: 0,
        isComplete: false,
    });
  };

  // --- Rendering ---

  if (!hasStarted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-pastel-mint via-pastel-blue to-pastel-purple relative overflow-hidden">
        <div className="wood-texture absolute inset-0 opacity-20 pointer-events-none"></div>
        <StyleSelector onSelect={handleStyleSelect} />
      </div>
    );
  }

  const isCover = bookState.currentPageIndex === 0;
  const currentPageData = !isCover ? bookState.pages[bookState.currentPageIndex - 1] : null;

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center relative overflow-hidden shadow-desk">
      {/* Wood Desk is handled by body background in CSS, this container ensures layout */}
      
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start pointer-events-none z-30">
         <button onClick={goHome} className="pointer-events-auto bg-white/90 backdrop-blur text-game-text p-3 rounded-full shadow-game-btn border-b-4 border-gray-200 hover:scale-105 active:border-b-0 active:translate-y-1 transition-all">
            <Home size={24} />
         </button>

         {!isCover && (
             <div className="bg-white/90 backdrop-blur px-6 py-2 rounded-2xl shadow-game-card border-2 border-white/50 transform rotate-1">
                 <h2 className="font-game text-game-text text-lg">{bookState.title}</h2>
             </div>
         )}
      </div>

      {/* Main Container - Transparent wrapper for transition effects */}
      <div className="relative z-10 w-full max-w-5xl p-4 perspective-1000">
        <AnimatePresence mode="wait">
            <motion.div
                key={bookState.currentPageIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="w-full relative min-h-[600px] flex justify-center"
            >
                {isCover ? (
                    <CoverPage 
                        title={bookState.title}
                        authors={bookState.authors}
                        style={bookState.style}
                        coverImage={bookState.coverImage}
                        strokes={bookState.coverStrokes}
                        isGenerating={bookState.isGeneratingCover}
                        onUpdate={handleUpdateCover}
                        onStartStory={handleStartStory}
                    />
                ) : (
                    <BookPage
                        page={currentPageData!}
                        pageNumber={bookState.currentPageIndex}
                        style={bookState.style}
                        onUpdate={updatePage}
                        readOnly={bookState.isComplete}
                    />
                )}
            </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Arrows (Far Left/Right) */}
      <div className="fixed inset-y-0 left-0 w-32 flex items-center justify-center z-20 pointer-events-none">
         <button 
            onClick={prevPage}
            disabled={bookState.currentPageIndex === 0}
            className="pointer-events-auto p-4 rounded-full bg-white text-pastel-blue shadow-game-btn border-4 border-white hover:scale-110 disabled:opacity-0 disabled:scale-90 transition-all m-4"
         >
             <ChevronLeft size={40} strokeWidth={3} />
         </button>
      </div>

      <div className="fixed inset-y-0 right-0 w-32 flex items-center justify-center z-20 pointer-events-none">
         {/* Only show Next arrow if we are NOT on the cover (Cover uses "Start Story" button) */}
         {!isCover && (
             <button 
                onClick={nextPage}
                className="pointer-events-auto p-4 rounded-full bg-white text-pastel-blue shadow-game-btn border-4 border-white hover:scale-110 hover:text-blue-500 transition-all m-4 flex flex-col items-center group"
                title={bookState.currentPageIndex === bookState.pages.length ? "New Page" : "Next Page"}
            >
                {bookState.currentPageIndex === bookState.pages.length ? (
                    <Plus size={40} strokeWidth={3} />
                ) : (
                    <ChevronRight size={40} strokeWidth={3} />
                )}
             </button>
         )}
      </div>

    </div>
  );
}

import React from 'react';
import { ArtStyle } from '../types';
import { Palette, Sparkles, Brush, PaintBucket, Scissors } from 'lucide-react';

interface StyleSelectorProps {
  onSelect: (style: ArtStyle) => void;
}

const styles = [
  { id: ArtStyle.CRAYON, label: 'Crayon', desc: 'Fun & Textured', bg: 'bg-pastel-yellow', border: 'border-yellow-400', icon: Brush },
  { id: ArtStyle.WATERCOLOR, label: 'Watercolor', desc: 'Soft & Dreamy', bg: 'bg-pastel-blue', border: 'border-blue-400', icon: PaintBucket },
  { id: ArtStyle.PIXAR_3D, label: '3D Toon', desc: 'Vibrant & Shiny', bg: 'bg-pastel-purple', border: 'border-purple-400', icon: Sparkles },
  { id: ArtStyle.COMIC_BOOK, label: 'Comic Book', desc: 'Bold & Pop', bg: 'bg-pastel-pink', border: 'border-pink-400', icon: Palette },
  { id: ArtStyle.PAPER_CUTOUT, label: 'Paper Craft', desc: 'Layered & Cute', bg: 'bg-pastel-mint', border: 'border-teal-400', icon: Scissors },
  { id: ArtStyle.PENCIL_SKETCH, label: 'Sketch', desc: 'Classic Pencil', bg: 'bg-white', border: 'border-gray-300', icon: Brush },
];

const StyleSelector: React.FC<StyleSelectorProps> = ({ onSelect }) => {
  return (
    <div className="max-w-4xl mx-auto px-4">
      <div className="text-center mb-10">
        <div className="inline-block p-4 bg-white rounded-full mb-4 shadow-xl animate-bounce">
          <Sparkles className="text-pastel-purple w-12 h-12 fill-current" />
        </div>
        <h1 className="text-5xl font-game text-white drop-shadow-md mb-2 stroke-black">Pick Your Magic Style!</h1>
        <p className="text-white/90 text-xl font-medium">How should your story look?</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {styles.map((s) => {
          const Icon = s.icon;
          return (
            <button
              key={s.id}
              onClick={() => onSelect(s.id)}
              className={`
                relative overflow-hidden
                flex flex-col items-center justify-center p-8 
                rounded-3xl border-b-8 transition-all duration-200
                hover:scale-105 active:scale-95 active:border-b-0 active:translate-y-2
                ${s.bg} ${s.border} shadow-xl
              `}
            >
              <div className="bg-white/40 p-4 rounded-full mb-4 backdrop-blur-sm">
                <Icon className="w-8 h-8 text-game-text" />
              </div>
              <h3 className="font-game text-2xl text-game-text mb-1">{s.label}</h3>
              <p className="font-body text-game-text/70">{s.desc}</p>
              
              {/* Decorative circle */}
              <div className="absolute -top-6 -right-6 w-20 h-20 bg-white/20 rounded-full" />
              <div className="absolute bottom-4 left-4 w-4 h-4 bg-white/40 rounded-full" />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default StyleSelector;

export enum ArtStyle {
  CRAYON = 'Crayon Drawing',
  WATERCOLOR = 'Watercolor Painting',
  PIXAR_3D = '3D Rendered Animation Style',
  COMIC_BOOK = 'Vintage Comic Book',
  PENCIL_SKETCH = 'Detailed Graphite Sketch',
  PAPER_CUTOUT = 'Layered Paper Cutout Craft'
}

export interface Point {
  x: number;
  y: number;
}

export interface Stroke {
  tool: 'pencil' | 'eraser' | 'watercolor';
  color: string;
  width: number;
  opacity?: number;
  points: number[]; // Flat array [x1, y1, x2, y2, ...]
}

export interface PageData {
  id: string;
  strokes: Stroke[];
  narrative: string;
  generatedImage: string | null; // Base64 or URL
  isGenerating: boolean;
}

export interface BookState {
  title: string;
  authors: string;
  coverImage: string | null;
  coverStrokes: Stroke[];
  isGeneratingCover: boolean;
  style: ArtStyle;
  pages: PageData[];
  currentPageIndex: number; // 0 = Cover, 1 = Page 1, etc.
  isComplete: boolean;
}

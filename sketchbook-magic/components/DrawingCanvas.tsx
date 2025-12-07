
import React, { useRef, useState, useEffect } from 'react';
import { Stage, Layer, Line } from 'react-konva';
import { Stroke } from '../types';
import Konva from 'konva';

interface DrawingCanvasProps {
  width: number;
  height: number;
  strokes: Stroke[];
  onStrokesChange: (strokes: Stroke[]) => void;
  tool: 'pencil' | 'eraser' | 'watercolor';
  color: string;
  brushSize: number;
  readOnly: boolean;
  onExport: (base64: string) => void;
}

const DrawingCanvas: React.FC<DrawingCanvasProps> = ({
  width,
  height,
  strokes,
  onStrokesChange,
  tool,
  color,
  brushSize,
  readOnly,
  onExport
}) => {
  const isDrawing = useRef(false);
  const stageRef = useRef<Konva.Stage>(null);

  const handleMouseDown = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (readOnly) return;
    isDrawing.current = true;
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    
    // Determine properties based on tool
    let strokeColor = color;
    let strokeWidth = brushSize;
    let strokeOpacity = 1;

    if (tool === 'eraser') {
        strokeColor = '#ffffff';
        strokeWidth = brushSize * 1.5; // Eraser feels better a bit larger
    } else if (tool === 'watercolor') {
        strokeOpacity = 0.4; // Semi-transparent
        strokeWidth = brushSize * 1.5; // Watercolor brush usually wider
    }

    const newStroke: Stroke = {
      tool,
      color: strokeColor,
      width: strokeWidth,
      opacity: strokeOpacity,
      points: [pos.x, pos.y],
    };
    onStrokesChange([...strokes, newStroke]);
  };

  const handleMouseMove = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (!isDrawing.current || readOnly) return;
    const stage = e.target.getStage();
    const point = stage?.getPointerPosition();
    if (!point) return;

    const lastStroke = strokes[strokes.length - 1];
    const newPoints = lastStroke.points.concat([point.x, point.y]);
    
    const newStrokes = strokes.slice(0, strokes.length - 1).concat({
      ...lastStroke,
      points: newPoints,
    });
    
    onStrokesChange(newStrokes);
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
  };
  
  useEffect(() => {
    if(stageRef.current) {
        (stageRef.current as any).getCanvasDataURL = () => {
             return stageRef.current?.toDataURL({ pixelRatio: 2 });
        };
    }
  }, []);

  return (
    <div className={readOnly ? "pointer-events-none" : "cursor-crosshair"}>
      <Stage
        width={width}
        height={height}
        onMouseDown={handleMouseDown}
        onMousemove={handleMouseMove}
        onMouseup={handleMouseUp}
        onTouchStart={handleMouseDown}
        onTouchMove={handleMouseMove}
        onTouchEnd={handleMouseUp}
        ref={stageRef}
      >
        <Layer>
            {/* White Background for export consistency matching the new design */}
           <Line
            points={[0, 0, width, 0, width, height, 0, height]}
            closed
            fill="#ffffff" 
          />
          {strokes.map((stroke, i) => (
            <Line
              key={i}
              points={stroke.points}
              stroke={stroke.color}
              strokeWidth={stroke.width}
              opacity={stroke.opacity || 1}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
              // Watercolor uses multiply to blend nicely, Eraser removes, Pencil puts on top
              globalCompositeOperation={
                stroke.tool === 'eraser' ? 'destination-out' : 
                stroke.tool === 'watercolor' ? 'multiply' : 'source-over'
              }
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
};

export default DrawingCanvas;

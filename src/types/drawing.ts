export type Tool = 'brush' | 'eraser';

export interface Point {
  x: number;
  y: number;
}

export interface Stroke {
  id: number;
  tool: Tool;
  color: string;
  size: number;
  points: Point[];
}

export interface DrawingSnapshot {
  canUndo: boolean;
  canRedo: boolean;
  strokeCount: number;
  isDrawing: boolean;
}

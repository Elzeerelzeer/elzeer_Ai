export type ShapeType = 'cube' | 'sphere' | 'pyramid';

export interface GameLevel {
  id: 'beginner' | 'easy' | 'medium' | 'hard';
  name: string;
  minVal: number;
  maxVal: number;
  description: string;
}

export interface Question {
  num1: number;
  num2: number;
  answer: number;
  options: number[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
}

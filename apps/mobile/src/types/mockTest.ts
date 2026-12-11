
export type Subject = "Physics" | "Chemistry" | "Mathematics";


export type QuestionStatus =
  | "notVisited"
  | "notAnswered"
  | "answered"
  | "marked"
  | "answeredMarked";


export interface MockOption {
  id: string;
  text: string;
}

export interface MockQuestion {
  id: number;
  subject: Subject;
  question: string;
  options: MockOption[];
  correctAnswer: string;
  marks: number;
  negativeMarks: number;
  explanation?: string;
}

export interface QuestionState {
  selectedAnswer: string | null;
  markedForReview: boolean;
  visited: boolean;
}

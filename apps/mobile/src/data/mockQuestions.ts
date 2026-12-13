
import { MockQuestion } from "../types/mockTest";

export const mockQuestions: MockQuestion[] = [
  {
    id: 1,
    subject: "Physics",
    question:
      "A body of mass 5 kg is moving with a velocity of 10 m/s. What is its kinetic energy?",
    options: [
      { id: "A", text: "100 J" },
      { id: "B", text: "150 J" },
      { id: "C", text: "250 J" },
      { id: "D", text: "500 J" },
    ],
    correctAnswer: "C",
    marks: 4,
    negativeMarks: 1,
    explanation: "Kinetic energy = 1/2 × mass × velocity² = 250 J.",
  },
  {
    id: 2,
    subject: "Physics",
    question:
      "Which of the following is the SI unit of electric current?",
    options: [
      { id: "A", text: "Volt" },
      { id: "B", text: "Ampere" },
      { id: "C", text: "Ohm" },
      { id: "D", text: "Watt" },
    ],
    correctAnswer: "B",
    marks: 4,
    negativeMarks: 1,
  },
  {
    id: 3,
    subject: "Physics",
    question:
      "The dimensional formula of force is:",
    options: [
      { id: "A", text: "[MLT⁻²]" },
      { id: "B", text: "[ML²T⁻²]" },
      { id: "C", text: "[ML⁻¹T⁻²]" },
      { id: "D", text: "[M⁰LT⁻¹]" },
    ],
    correctAnswer: "A",
    marks: 4,
    negativeMarks: 1,
  },
  {
    id: 4,
    subject: "Chemistry",
    question:
      "What is the chemical symbol of Sodium?",
    options: [
      { id: "A", text: "So" },
      { id: "B", text: "S" },
      { id: "C", text: "Na" },
      { id: "D", text: "N" },
    ],
    correctAnswer: "C",
    marks: 4,
    negativeMarks: 1,
  },
  {
    id: 5,
    subject: "Chemistry",
    question:
      "The pH value of a neutral solution at 25°C is:",
    options: [
      { id: "A", text: "0" },
      { id: "B", text: "5" },
      { id: "C", text: "7" },
      { id: "D", text: "14" },
    ],
    correctAnswer: "C",
    marks: 4,
    negativeMarks: 1,
  },
  {
    id: 6,
    subject: "Mathematics",
    question:
      "What is the derivative of x² with respect to x?",
    options: [
      { id: "A", text: "x" },
      { id: "B", text: "2x" },
      { id: "C", text: "x³" },
      { id: "D", text: "2" },
    ],
    correctAnswer: "B",
    marks: 4,
    negativeMarks: 1,
  },
  {
    id: 7,
    subject: "Mathematics",
    question:
      "What is the value of sin 90°?",
    options: [
      { id: "A", text: "0" },
      { id: "B", text: "1" },
      { id: "C", text: "-1" },
      { id: "D", text: "1/2" },
    ],
    correctAnswer: "B",
    marks: 4,
    negativeMarks: 1,
  },
];

export const subjects = [
  "Physics",
  "Chemistry",
  "Mathematics",
] as const;

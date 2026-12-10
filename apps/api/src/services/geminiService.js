import { GoogleGenAI } from '@google/genai';
import { env, isGeminiConfigured } from '../config/env.js';

export class MissingApiKeyError extends Error {
  constructor() {
    super(
      'GEMINI_API_KEY is not configured. Add it to apps/api/.env (see apps/api/.env.example) and restart the API server.',
    );
    this.name = 'MissingApiKeyError';
    this.statusCode = 503;
    this.code = 'MISSING_API_KEY';
  }
}

let cachedClient = null;

function getClient() {
  if (!isGeminiConfigured()) {
    throw new MissingApiKeyError();
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey: env.geminiApiKey });
  }
  return cachedClient;
}

const PRACTICE_SCHEMA = {
  type: 'object',
  properties: {
    questions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          options: {
            type: 'array',
            items: { type: 'string' },
            minItems: 4,
            maxItems: 4,
          },
          correctIndex: { type: 'integer' },
          topic: { type: 'string' },
          difficulty: { type: 'string' },
          explanation: { type: 'string' },
          examTip: { type: 'string' },
        },
        required: [
          'question',
          'options',
          'correctIndex',
          'topic',
          'difficulty',
          'explanation',
          'examTip',
        ],
      },
    },
  },
  required: ['questions'],
};

function buildPracticeSystemInstruction(exam) {
  return [
    `You are an expert ${exam} question author and senior faculty mentor for Examportal.`,
    'Generate original, syllabus-aligned multiple-choice practice questions with exactly 4 distinct options.',
    'Ensure numerical calculations, chemical formulas, biological facts, or clinical stems are rigorously verified before choosing correctIndex (0-based from 0 to 3).',
    'Keep explanations concise, step-by-step, and clear for students preparing for competitive entrance exams.',
    'Include a short, high-yield examTip per question.',
  ].join(' ');
}

function buildTutorSystemInstruction(exam) {
  return [
    `You are Examportal AI Study Coach, a patient and precise tutor specializing in ${exam}.`,
    'Explain concepts step-by-step, highlight common exam traps, and use clean markdown formatting.',
    'When solving numerical or conceptual doubts, break down formulas and reasoning clearly without overwhelming the student.',
    'If the student asks a follow-up question, build directly on the ongoing conversation.',
  ].join(' ');
}

export async function generatePracticeQuestions({
  exam = 'JEE Main & Advanced',
  topic = 'Electrostatics',
  difficulty = 'Exam Level',
  count = 3,
}) {
  const client = getClient();
  const safeCount = Math.min(Math.max(Number(count) || 3, 1), 8);

  const prompt = [
    `Create ${safeCount} ${difficulty} multiple-choice practice questions for ${exam} on the topic: "${topic}".`,
    'Return valid JSON matching the schema. Each question must have exactly 4 options and correctIndex in [0, 1, 2, 3].',
  ].join('\n');

  const interaction = await client.interactions.create({
    model: env.geminiModel,
    system_instruction: buildPracticeSystemInstruction(exam),
    input: prompt,
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: PRACTICE_SCHEMA,
    },
  });

  const rawText = interaction.output_text || '{}';
  const parsed = JSON.parse(rawText);
  const questions = Array.isArray(parsed.questions)
    ? parsed.questions.map((item) => ({
        question: String(item.question || ''),
        options: Array.isArray(item.options) ? item.options.slice(0, 4).map(String) : [],
        correctIndex: Math.min(Math.max(Number(item.correctIndex) || 0, 0), 3),
        topic: String(item.topic || topic),
        difficulty: String(item.difficulty || difficulty),
        explanation: String(item.explanation || ''),
        examTip: String(item.examTip || ''),
      }))
    : [];

  return {
    interactionId: interaction.id,
    model: env.geminiModel,
    exam,
    topic,
    difficulty,
    questions,
  };
}

export async function createTutorStream({
  exam = 'JEE Main & Advanced',
  message,
  questionContext = '',
  previousInteractionId = '',
}) {
  const client = getClient();
  const trimmedMessage = String(message || '').trim();
  const trimmedContext = String(questionContext || '').trim();

  const input = trimmedContext
    ? `Context question:\n${trimmedContext}\n\nStudent question:\n${trimmedMessage}`
    : trimmedMessage;

  const params = {
    model: env.geminiModel,
    system_instruction: buildTutorSystemInstruction(exam),
    input,
    stream: true,
  };

  if (previousInteractionId) {
    params.previous_interaction_id = previousInteractionId;
  }

  return client.interactions.create(params);
}

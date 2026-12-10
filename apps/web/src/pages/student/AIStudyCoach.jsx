import React, { useEffect, useRef, useState } from 'react';
import {
  generatePracticeQuiz,
  getGeminiHealth,
  streamTutorChat,
} from '../../services/geminiClient';
import '../../styles/AIStudyCoach.css';

const EXAMS = [
  'JEE Main & Advanced',
  'NEET UG',
  'CET / MHT-CET',
  'FMGE',
];

const TOPIC_SUGGESTIONS = {
  'JEE Main & Advanced': [
    'Electrostatics & Gauss Law',
    'Definite Integration',
    'Chemical Bonding & Hybridization',
    'Rotational Dynamics',
  ],
  'NEET UG': [
    'Human Physiology: Cardiac Cycle',
    'Molecular Basis of Inheritance',
    'Aldehydes & Ketones',
    'Ray Optics & Lenses',
  ],
  'CET / MHT-CET': [
    'Matrices & Determinants',
    'Thermodynamics',
    'Coordination Compounds',
    'Plant Growth & Respiration',
  ],
  FMGE: [
    'Cardiology & ECG Interpretation',
    'Autonomic Pharmacology',
    'Antimicrobial Spectrum',
    'Obstetric Emergencies',
  ],
};

const STARTER_DOUBTS = {
  'JEE Main & Advanced': [
    'Explain how to quickly check if Gauss Law symmetry applies.',
    'Compare SN1 vs SN2 reaction conditions with key traps.',
  ],
  'NEET UG': [
    'Summarize the cardiac cycle phases and heart sounds.',
    'How do I remember Lac Operon regulation cleanly?',
  ],
  'CET / MHT-CET': [
    'Give me shortcut formulas for definite integrals.',
    'Explain crystal field splitting in octahedral complexes.',
  ],
  FMGE: [
    'How do I differentiate anterior vs inferior MI on ECG?',
    'High-yield side effects of anti-tubercular drugs.',
  ],
};

export default function AIStudyCoach({ initialExam = 'JEE Main & Advanced', onBackHome }) {
  const [selectedExam, setSelectedExam] = useState(
    EXAMS.includes(initialExam) ? initialExam : EXAMS[0],
  );
  const [activeTab, setActiveTab] = useState('practice');
  const [health, setHealth] = useState({
    checked: false,
    reachable: false,
    geminiConfigured: false,
    model: 'gemini-4-hydrogen',
  });

  // Smart Practice state
  const [topic, setTopic] = useState(TOPIC_SUGGESTIONS[selectedExam][0]);
  const [difficulty, setDifficulty] = useState('Exam Level');
  const [questionCount, setQuestionCount] = useState(3);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState('');
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});

  // Streaming Doubt Solver state
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [questionContext, setQuestionContext] = useState('');
  const [previousInteractionId, setPreviousInteractionId] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [chatError, setChatError] = useState('');
  const abortRef = useRef(null);

  useEffect(() => {
    let active = true;
    getGeminiHealth()
      .then((data) => {
        if (!active) return;
        setHealth({
          checked: true,
          reachable: true,
          geminiConfigured: Boolean(data.geminiConfigured),
          model: data.model || 'gemini-4-hydrogen',
        });
      })
      .catch(() => {
        if (!active) return;
        setHealth((prev) => ({ ...prev, checked: true, reachable: false }));
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (EXAMS.includes(initialExam)) {
      setSelectedExam(initialExam);
      setTopic(TOPIC_SUGGESTIONS[initialExam][0]);
    }
  }, [initialExam]);

  const handleExamChange = (exam) => {
    setSelectedExam(exam);
    setTopic(TOPIC_SUGGESTIONS[exam][0]);
  };

  const handleGenerateQuiz = async (event) => {
    event?.preventDefault();
    if (!topic.trim()) return;
    setQuizLoading(true);
    setQuizError('');
    setAnswers({});

    try {
      const result = await generatePracticeQuiz({
        exam: selectedExam,
        topic: topic.trim(),
        difficulty,
        count: questionCount,
      });
      setQuestions(result.questions || []);
    } catch (error) {
      setQuizError(error.message || 'Could not generate practice questions.');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleSelectOption = (questionIndex, optionIndex) => {
    if (answers[questionIndex] !== undefined) return;
    setAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  };

  const askAboutQuestion = (questionItem) => {
    const formatted = [
      `[${selectedExam} · ${questionItem.topic}]`,
      questionItem.question,
      ...questionItem.options.map((opt, idx) => `${String.fromCharCode(65 + idx)}. ${opt}`),
    ].join('\n');

    setQuestionContext(formatted);
    setPreviousInteractionId('');
    setActiveTab('tutor');
  };

  const handleSendDoubt = async (overridePrompt) => {
    const promptText = String(overridePrompt ?? chatInput).trim();
    if (!promptText || streaming) return;

    setChatError('');
    setStreaming(true);
    if (!overridePrompt) setChatInput('');

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: promptText };
    const assistantId = `a-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: 'assistant', text: '' },
    ]);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await streamTutorChat({
        exam: selectedExam,
        message: promptText,
        questionContext: previousInteractionId ? '' : questionContext,
        previousInteractionId,
        signal: controller.signal,
        onMeta: (meta) => {
          if (meta?.interactionId) {
            setPreviousInteractionId(meta.interactionId);
          }
        },
        onDelta: (chunk) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantId ? { ...m, text: m.text + chunk } : m)),
          );
        },
        onDone: (done) => {
          if (done?.interactionId) {
            setPreviousInteractionId(done.interactionId);
          }
        },
      });
    } catch (error) {
      if (error.name !== 'AbortError') {
        setChatError(error.message || 'Streaming failed.');
        setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.text.length > 0));
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  };

  const handleResetChat = () => {
    abortRef.current?.abort();
    setMessages([]);
    setPreviousInteractionId('');
    setQuestionContext('');
    setChatError('');
  };

  const answeredCount = Object.keys(answers).length;
  const correctCount = questions.reduce(
    (sum, q, idx) => (answers[idx] === q.correctIndex ? sum + 1 : sum),
    0,
  );

  return (
    <div className="coach-page">
      <header className="coach-header">
        <div className="coach-topbar">
          <div className="coach-brand-group">
            <button
              type="button"
              className="coach-back-btn"
              onClick={() => (onBackHome ? onBackHome() : (window.location.hash = '/'))}
            >
              ← Home
            </button>
            <div className="coach-brand">
              Exam<span>portal</span> AI
            </div>
          </div>

          <div
            className={`coach-status-pill ${
              health.reachable && health.geminiConfigured ? 'is-ready' : 'is-warning'
            }`}
          >
            <span className="coach-status-dot" />
            {!health.checked
              ? 'Checking Gemini API…'
              : !health.reachable
                ? 'API Server Offline (port 4000)'
                : health.geminiConfigured
                  ? `Connected · ${health.model}`
                  : 'API Key Missing in apps/api/.env'}
          </div>
        </div>

        <div className="coach-hero-row">
          <div>
            <span className="coach-eyebrow">POWERED BY GEMINI INTERACTIONS API</span>
            <h1>AI Study Coach &amp; Smart Practice</h1>
            <p>
              Generate exam-calibrated MCQs with structured explanations or stream live
              step-by-step doubt solving tailored to your target entrance exam.
            </p>
          </div>

          <div className="coach-exam-pills" role="group" aria-label="Target exam">
            {EXAMS.map((exam) => (
              <button
                key={exam}
                type="button"
                className={`coach-exam-pill ${selectedExam === exam ? 'is-active' : ''}`}
                onClick={() => handleExamChange(exam)}
              >
                {exam}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="coach-main">
        {health.checked && (!health.reachable || !health.geminiConfigured) && (
          <div className="coach-setup-banner">
            <strong>Quick setup to enable live Gemini responses:</strong> Copy{' '}
            <code>apps/api/.env.example</code> to <code>apps/api/.env</code>, add your{' '}
            <code>GEMINI_API_KEY</code>, and run <code>npm --prefix apps/api run dev</code>{' '}
            alongside the web app.
          </div>
        )}

        <div className="coach-tabs" role="tablist" aria-label="AI Study Coach modes">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'practice'}
            className={`coach-tab ${activeTab === 'practice' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('practice')}
          >
            🎯 Smart Practice Quiz
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tutor'}
            className={`coach-tab ${activeTab === 'tutor' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('tutor')}
          >
            💬 Live Doubt Solver
          </button>
        </div>

        {activeTab === 'practice' ? (
          <section>
            <form className="coach-card" onSubmit={handleGenerateQuiz}>
              <div className="coach-controls-grid">
                <div className="coach-field">
                  <label htmlFor="coach-topic">Topic or Concept</label>
                  <input
                    id="coach-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., Gauss Law, Organic Mechanisms, ECG"
                  />
                </div>

                <div className="coach-field">
                  <label htmlFor="coach-difficulty">Difficulty</label>
                  <select
                    id="coach-difficulty"
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                  >
                    <option>Foundation</option>
                    <option>Exam Level</option>
                    <option>Challenge</option>
                  </select>
                </div>

                <div className="coach-field">
                  <label htmlFor="coach-count">Questions</label>
                  <select
                    id="coach-count"
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                  >
                    <option value={3}>3 Questions</option>
                    <option value={5}>5 Questions</option>
                  </select>
                </div>

                <button type="submit" className="coach-primary-btn" disabled={quizLoading}>
                  {quizLoading ? 'Generating…' : 'Generate Quiz ✨'}
                </button>
              </div>

              <div className="coach-topic-chips">
                {TOPIC_SUGGESTIONS[selectedExam].map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="coach-chip"
                    onClick={() => setTopic(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              {quizError && <div className="coach-error">{quizError}</div>}
            </form>

            {questions.length > 0 && (
              <>
                <div className="coach-scorebar">
                  <span>
                    {selectedExam} · {questions.length} Generated Questions
                  </span>
                  <span>
                    Score: {correctCount} / {answeredCount} answered
                  </span>
                </div>

                <div className="coach-question-list">
                  {questions.map((item, qIdx) => {
                    const picked = answers[qIdx];
                    const isAnswered = picked !== undefined;
                    return (
                      <article className="coach-question-card" key={`${qIdx}-${item.topic}`}>
                        <div className="coach-question-meta">
                          <span>
                            Q{qIdx + 1} · {item.topic}
                          </span>
                          <span>{item.difficulty}</span>
                        </div>

                        <p className="coach-question-text">{item.question}</p>

                        <div className="coach-options">
                          {item.options.map((option, optIdx) => {
                            let stateClass = '';
                            if (isAnswered) {
                              if (optIdx === item.correctIndex) stateClass = 'is-correct';
                              else if (optIdx === picked) stateClass = 'is-wrong';
                            }
                            return (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={isAnswered}
                                className={`coach-option-btn ${stateClass}`}
                                onClick={() => handleSelectOption(qIdx, optIdx)}
                              >
                                <strong>{String.fromCharCode(65 + optIdx)}.</strong>
                                <span>{option}</span>
                              </button>
                            );
                          })}
                        </div>

                        {isAnswered && (
                          <div className="coach-explanation">
                            <div>
                              <strong>Explanation:</strong> {item.explanation}
                            </div>
                            {item.examTip && (
                              <div style={{ marginTop: 6 }}>
                                <strong>Exam Tip:</strong> {item.examTip}
                              </div>
                            )}
                            <div className="coach-explanation-actions">
                              <button
                                type="button"
                                className="coach-link-btn"
                                onClick={() => askAboutQuestion(item)}
                              >
                                Ask AI Coach about this question →
                              </button>
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        ) : (
          <section className="coach-card coach-chat-shell">
            <div className="coach-chat-header">
              <div>
                <strong>{selectedExam} Doubt Solver</strong>
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  {previousInteractionId
                    ? `Stateful session active (${previousInteractionId.slice(0, 12)}…)`
                    : 'Ask any conceptual doubt or paste a problem to solve step-by-step'}
                </div>
              </div>
              <button type="button" className="coach-link-btn" onClick={handleResetChat}>
                New Topic
              </button>
            </div>

            {questionContext && (
              <div className="coach-context-pill">
                <div style={{ whiteSpace: 'pre-wrap' }}>
                  <strong>Attached Question:</strong>
                  {'\n'}
                  {questionContext}
                </div>
                <button
                  type="button"
                  className="coach-link-btn"
                  onClick={() => setQuestionContext('')}
                >
                  Clear
                </button>
              </div>
            )}

            <div className="coach-topic-chips" style={{ marginTop: 0 }}>
              {STARTER_DOUBTS[selectedExam].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="coach-chip"
                  onClick={() => handleSendDoubt(prompt)}
                  disabled={streaming}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <div className="coach-messages" aria-live="polite">
              {messages.length === 0 ? (
                <div style={{ color: '#64748b', fontSize: 14 }}>
                  Pick a starter prompt above or ask your first {selectedExam} question below.
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`coach-msg ${msg.role === 'user' ? 'is-user' : 'is-assistant'}`}
                  >
                    {msg.text || (streaming ? 'Thinking…' : '')}
                  </div>
                ))
              )}
            </div>

            {chatError && <div className="coach-error">{chatError}</div>}

            <form
              className="coach-chat-form"
              onSubmit={(e) => {
                e.preventDefault();
                handleSendDoubt();
              }}
            >
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Ask a ${selectedExam} doubt…`}
                disabled={streaming}
              />
              <button
                type="submit"
                className="coach-primary-btn"
                disabled={streaming || !chatInput.trim()}
              >
                {streaming ? 'Streaming…' : 'Ask Coach'}
              </button>
            </form>
          </section>
        )}
      </main>
    </div>
  );
}

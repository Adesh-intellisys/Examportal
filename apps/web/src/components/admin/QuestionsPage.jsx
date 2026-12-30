import React, { useEffect, useMemo, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import "../../styles/admin-questions.css";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const initialQuestions = [
  { id: 1, text: "What is the SI unit of force?", options: { A: "Joule", B: "Newton", C: "Watt", D: "Pascal" }, exam: "JEE", subject: "Physics", answer: "B", marks: 4, difficulty: "Medium", status: "Active" },
  { id: 2, text: "How many chambers are present in the human heart?", exam: "NEET", subject: "Biology", answer: "C", marks: 4, difficulty: "Easy", status: "Active" },
  { id: 3, text: "What is the value of sin 90°?", exam: "CET", subject: "Mathematics", answer: "A", marks: 2, difficulty: "Easy", status: "Active" },
  { id: 4, text: "Which vitamin deficiency causes scurvy?", exam: "FMGE", subject: "Medicine", answer: "C", marks: 4, difficulty: "Medium", status: "Draft" },
  { id: 5, text: "Which law explains the relation between pressure and volume?", exam: "JEE", subject: "Chemistry", answer: "D", marks: 4, difficulty: "Hard", status: "Active" },
  { id: 6, text: "Which cell organelle is known as the powerhouse of the cell?", exam: "NEET", subject: "Biology", answer: "A", marks: 4, difficulty: "Easy", status: "Active" },
  { id: 7, text: "What is the derivative of x²?", exam: "CET", subject: "Mathematics", answer: "B", marks: 2, difficulty: "Medium", status: "Draft" },
  { id: 8, text: "Which cranial nerve controls the sense of smell?", exam: "FMGE", subject: "Anatomy", answer: "A", marks: 4, difficulty: "Medium", status: "Active" },
  { id: 9, text: "What is the chemical symbol for sodium?", exam: "JEE", subject: "Chemistry", answer: "C", marks: 4, difficulty: "Easy", status: "Active" },
  { id: 10, text: "Which blood cells help the body fight infections?", exam: "NEET", subject: "Biology", answer: "B", marks: 4, difficulty: "Easy", status: "Active" },
  { id: 11, text: "What is the SI unit of electric current?", exam: "CET", subject: "Physics", answer: "A", marks: 2, difficulty: "Easy", status: "Draft" },
  { id: 12, text: "Which part of the brain helps maintain balance?", exam: "FMGE", subject: "Anatomy", answer: "D", marks: 4, difficulty: "Medium", status: "Active" },
  { id: 13, text: "What is the approximate value of the gas constant R?", exam: "JEE", subject: "Chemistry", answer: "B", marks: 4, difficulty: "Medium", status: "Active" },
  { id: 14, text: "Where does gas exchange take place in the lungs?", exam: "NEET", subject: "Biology", answer: "C", marks: 4, difficulty: "Medium", status: "Draft" },
  { id: 15, text: "What is the slope of a horizontal line?", exam: "CET", subject: "Mathematics", answer: "A", marks: 2, difficulty: "Easy", status: "Active" },
  { id: 16, text: "Which vitamin is essential for normal blood clotting?", exam: "FMGE", subject: "Medicine", answer: "D", marks: 4, difficulty: "Medium", status: "Active" },
];

function pdfTextToLines(items) {
  const positioned = items
    .filter((item) => item.str?.trim())
    .map((item) => ({ text: item.str.trim(), x: item.transform?.[4] ?? 0, y: item.transform?.[5] ?? 0 }))
    .sort((a, b) => b.y - a.y || a.x - b.x);
  const lines = [];
  for (const item of positioned) {
    let line = lines.find((candidate) => Math.abs(candidate.y - item.y) <= 2.5);
    if (!line) {
      line = { y: item.y, parts: [] };
      lines.push(line);
    }
    line.parts.push(item);
  }
  return lines
    .sort((a, b) => b.y - a.y)
    .map((line) => line.parts.sort((a, b) => a.x - b.x).map((part) => part.text).join(" ").replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function splitQuestionOptions(value) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  const emptyOptions = { A: "", B: "", C: "", D: "" };
  const markers = [...text.matchAll(/(?:^|\s|\()([A-D])(?:\)|[.:])\s*/g)];
  const firstFour = markers.slice(0, 4);
  const hasFourOptions = firstFour.length === 4 && firstFour.every((marker, index) => marker[1] === "ABCD"[index]);
  if (!hasFourOptions) return { text, options: emptyOptions, answer: "" };

  const options = { ...emptyOptions };
  firstFour.forEach((marker, index) => {
    const start = marker.index + marker[0].length;
    const end = index < 3 ? markers[index + 1].index : text.length;
    options[marker[1]] = text.slice(start, end).trim();
  });
  const answerMatch = options.D.match(/\s+(?:correct\s*)?(?:answer|ans\.?)\s*[:\-]?\s*\(?([A-D])\)?\s*$/i);
  if (answerMatch) options.D = options.D.slice(0, answerMatch.index).trim();
  return { text: text.slice(0, markers[0].index).trim(), options, answer: answerMatch?.[1]?.toUpperCase() || "" };
}

function normalizeQuestion(question) {
  const parsed = splitQuestionOptions(question.text);
  return { ...question, text: parsed.text, options: { ...parsed.options, ...question.options } };
}

function parseImportedQuestions(lines, defaultExam) {
  const startPattern = /^(?:(?:question|q)\s*)?(\d{1,3})\s*[.)\-:]\s*(.*)$/i;
  const starts = [];
  const answerKeyIndex = lines.findIndex((line) => /^\s*(?:answer\s*key|correct\s*answers|answers)\b/i.test(line));
  const answerKey = new Map();
  if (answerKeyIndex >= 0) {
    const answerKeyText = lines.slice(answerKeyIndex).join(" ");
    const answerPairPattern = /(?:^|[\s,;|])(?:q(?:uestion)?\s*)?(\d{1,3})(?:[).:\-]\s*|\s+)\(?([A-D])\)?(?=$|[\s,;|])/gi;
    for (const match of answerKeyText.matchAll(answerPairPattern)) answerKey.set(match[1], match[2].toUpperCase());
  }
  lines.forEach((line, index) => {
    const match = line.match(startPattern);
    if (match && match[2].trim().length >= 8) starts.push({ index, number: match[1], firstLine: match[2].trim() });
  });
  const imported = [];
  starts.forEach((start, position) => {
    const nextQuestionIndex = starts[position + 1]?.index ?? lines.length;
    const end = answerKeyIndex >= start.index ? Math.min(nextQuestionIndex, answerKeyIndex) : nextQuestionIndex;
    const section = [start.firstLine, ...lines.slice(start.index + 1, end)];
    let answer = "";
    const content = [];
    for (const line of section) {
      const answerMatch = line.match(/\b(?:correct\s*answer|answer|ans\.?)\s*(?:is\s*)?[:\-]?\s*\(?([A-D])\)?\b/i);
      if (answerMatch) {
        answer = answerMatch[1].toUpperCase();
        const questionContent = line.replace(answerMatch[0], "").trim();
        if (questionContent) content.push(questionContent);
      } else if (!/^page\s+\d+\s+(?:of\s+\d+)?$/i.test(line)) {
        content.push(line);
      }
    }
    const { text, options, answer: inlineAnswer } = splitQuestionOptions(content.join(" "));
    if (!answer) answer = inlineAnswer || answerKey.get(start.number) || "";
    if (text.length >= 8) {
      imported.push({ text, options, answer, sourceNumber: start.number });
    }
  });
  return imported.map(({ sourceNumber, ...question }) => ({ ...question, sourceNumber, exam: defaultExam, subject: "General", marks: 4, difficulty: "Medium", status: question.answer ? "Active" : "Draft", answer: question.answer || "" }));
}

async function extractQuestionsFromPdf(file, defaultExam) {
  const document = await pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  const lines = [];
  for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
    const page = await document.getPage(pageNumber);
    const content = await page.getTextContent();
    lines.push(...pdfTextToLines(content.items));
  }
  return parseImportedQuestions(lines, defaultExam);
}

function Icon({ name, size = 18 }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };
  const paths = {
    search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    upload: <><path d="M12 16V4m0 0L7 9m5-5 5 5"/><path d="M4 16v4h16v-4"/></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
    edit: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/></>,
    trash: <><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/></>,
    chevron: <path d="m9 18 6-6-6-6"/>,
    close: <><path d="m18 6-12 12M6 6l12 12"/></>,
    filter: <><path d="M4 7h16M7 12h10m-7 5h4"/><circle cx="8" cy="7" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function QuestionModal({ question, onClose, onSave }) {
  const [form, setForm] = useState(question ? { ...question, options: { A: "", B: "", C: "", D: "", ...question.options } } : { text: "", options: { A: "", B: "", C: "", D: "" }, exam: "NEET", subject: "Biology", answer: "A", marks: 4, difficulty: "Medium", status: "Draft" });
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  return (
    <div className="q-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="q-modal" role="dialog" aria-modal="true" aria-labelledby="q-modal-title">
        <div className="q-modal-head"><div><span className="q-kicker">QUESTION BANK</span><h2 id="q-modal-title">{question ? "Edit question" : "Add a question"}</h2><p className="q-modal-description">Add the question details and set its answer, marks, and review status.</p></div><button type="button" className="q-icon-button" onClick={onClose} aria-label="Close question form"><Icon name="close" /></button></div>
        <form className="q-editor-form" onSubmit={(event) => { event.preventDefault(); onSave(form); }}>
          <label className="q-field q-field-wide"><span>Question <b className="q-required">Required</b></span><textarea autoFocus required value={form.text} onChange={(e) => update("text", e.target.value)} placeholder="Write your question here..." rows={3} /></label>
          <div className="q-form-grid q-option-fields"><div className="q-options-heading">Answer options</div>{["A", "B", "C", "D"].map((letter) => <label className="q-field" key={letter}><span>Option {letter}</span><input value={form.options?.[letter] || ""} onChange={(e) => update("options", { ...form.options, [letter]: e.target.value })} placeholder={`Enter option ${letter}`} /></label>)}</div>
          <div className="q-form-grid">
            <label className="q-field"><span>Exam</span><select value={form.exam} onChange={(e) => update("exam", e.target.value)}><option>NEET</option><option>JEE</option><option>CET</option><option>FMGE</option></select></label>
            <label className="q-field"><span>Subject <b className="q-required">Required</b></span><input required value={form.subject} onChange={(e) => update("subject", e.target.value)} placeholder="e.g. Biology" /></label>
            <label className="q-field"><span>Correct answer</span><select value={form.answer} onChange={(e) => update("answer", e.target.value)}><option value="">Not set</option>{["A", "B", "C", "D"].map((answer) => <option key={answer}>{answer}</option>)}</select></label>
            <label className="q-field"><span>Marks</span><input type="number" min="1" value={form.marks} onChange={(e) => update("marks", Number(e.target.value))} /></label>
            <label className="q-field"><span>Difficulty</span><select value={form.difficulty} onChange={(e) => update("difficulty", e.target.value)}><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
            <label className="q-field"><span>Status</span><select value={form.status} onChange={(e) => update("status", e.target.value)}><option>Active</option><option>Draft</option></select></label>
          </div>
          <div className="q-modal-actions"><button type="button" className="q-button q-button-quiet" onClick={onClose}>Cancel</button><button type="submit" className="q-button q-button-primary" disabled={!form.text.trim() || !form.subject.trim()}>Save question</button></div>
        </form>
      </section>
    </div>
  );
}

export default function QuestionsPage() {
  const [questions, setQuestions] = useState(() => {
    try {
      const savedQuestions = window.localStorage.getItem("examportal.admin.questions.v1");
      const parsedQuestions = savedQuestions ? JSON.parse(savedQuestions) : null;
      return Array.isArray(parsedQuestions) ? parsedQuestions : initialQuestions;
    } catch {
      return initialQuestions;
    }
  });
  const [query, setQuery] = useState("");
  const [exam, setExam] = useState("All exams");
  const [status, setStatus] = useState("All status");
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState("");
  const [deleteCandidate, setDeleteCandidate] = useState(null);
  const filtered = useMemo(() => questions.filter((q) => (exam === "All exams" || q.exam === exam) && (status === "All status" || q.status === status) && `${q.text} ${q.subject} ${q.exam}`.toLowerCase().includes(query.toLowerCase())), [questions, exam, status, query]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visibleQuestions = filtered.slice((page - 1) * pageSize, page * pageSize);
  const firstVisible = filtered.length ? (page - 1) * pageSize + 1 : 0;
  const lastVisible = Math.min(page * pageSize, filtered.length);
  useEffect(() => setPage(1), [query, exam, status]);
  useEffect(() => setPage((current) => Math.min(current, pageCount)), [pageCount]);
  useEffect(() => {
    try {
      window.localStorage.setItem("examportal.admin.questions.v1", JSON.stringify(questions));
    } catch {
      setNotice("Could not save the question bank in this browser.");
    }
  }, [questions]);
  const counts = { total: questions.length, active: questions.filter((q) => q.status === "Active").length, draft: questions.filter((q) => q.status === "Draft").length };
  const saveQuestion = (item) => {
    item = normalizeQuestion(item);
    const isNewQuestion = !item.id;
    setQuestions((current) => item.id ? current.map((q) => q.id === item.id ? item : q) : [{ ...item, id: Date.now() }, ...current]);
    if (isNewQuestion) setPage(1);
    setModal(null);
    setNotice(item.id ? "Question updated" : "Question added to your bank");
    window.setTimeout(() => setNotice(""), 2600);
  };
  const deleteQuestion = (item) => setDeleteCandidate(item);
  const confirmDeleteQuestion = () => {
    if (!deleteCandidate) return;
    setQuestions((current) => current.filter((question) => question.id !== deleteCandidate.id));
    setDeleteCandidate(null);
    setNotice("Question deleted");
    window.setTimeout(() => setNotice(""), 2600);
  };
  const importFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setNotice("Please choose a PDF file to import questions.");
      event.target.value = "";
      window.setTimeout(() => setNotice(""), 4500);
      return;
    }

    setNotice(`Reading ${file.name}…`);
    try {
      const pdfExam = file.name.toUpperCase().match(/\b(JEE|NEET|CET|FMGE)\b/)?.[1];
      const defaultExam = exam !== "All exams" ? exam : (pdfExam || "JEE");
      const parsed = await extractQuestionsFromPdf(file, defaultExam);
      if (!parsed.length) {
        setNotice("No numbered text questions found. Scanned/image-only PDFs need OCR before they can be imported.");
      } else {
        const known = new Set(questions.map((question) => normalizeQuestion(question).text.trim().toLowerCase()));
        const parsedByText = new Map(parsed.map((question) => [question.text.trim().toLowerCase(), question]));
        const duplicateQuestions = parsed.filter((question) => known.has(question.text.trim().toLowerCase()));
        const unique = parsed.filter((question) => {
          const key = question.text.trim().toLowerCase();
          if (known.has(key)) return false;
          known.add(key);
          return true;
        });
        if (duplicateQuestions.length) {
          setQuestions((current) => current.map((existing) => {
            const imported = parsedByText.get(normalizeQuestion(existing).text.trim().toLowerCase());
            if (!imported) return existing;
            const parsedOptions = Object.fromEntries(Object.entries(imported.options || {}).filter(([, value]) => value?.trim()));
            const hasAnswerData = Boolean(imported.answer || Object.keys(parsedOptions).length);
            if (!hasAnswerData) return existing;
            return {
              ...normalizeQuestion(existing),
              options: { ...normalizeQuestion(existing).options, ...parsedOptions },
              answer: imported.answer || existing.answer,
              status: imported.answer ? "Active" : existing.status,
            };
          }));
        }
        if (!unique.length) {
          setNotice(duplicateQuestions.length ? "Existing questions updated with PDF options and answer key." : "These questions are already in the Question Bank.");
        } else {
          const nextId = Math.max(0, ...questions.map((question) => Number(question.id) || 0)) + 1;
          setQuestions((current) => [
            ...unique.map((question, index) => ({ ...question, id: nextId + index })),
            ...current,
          ]);
          setPage(1);
          const draftCount = unique.filter((question) => question.status === "Draft").length;
          setNotice(`${unique.length} question${unique.length === 1 ? "" : "s"} imported${duplicateQuestions.length ? `; ${duplicateQuestions.length} existing question${duplicateQuestions.length === 1 ? "" : "s"} updated from the PDF` : ""}${draftCount ? `; ${draftCount} saved as draft because no answer key was found` : ""}.`);
        }
      }
    } catch (error) {
      console.error("Question PDF import failed", error);
      setNotice("Could not read this PDF. Please check that it is a valid, text-based PDF.");
    } finally {
      event.target.value = "";
      window.setTimeout(() => setNotice(""), 6000);
    }
  };

  return (
    <main className="questions-page">
      <div className="q-content">
        <div className="q-heading-row"><div><div className="q-breadcrumb">ADMIN PANEL <Icon name="chevron" size={13}/> CONTENT MANAGEMENT</div><h1>Questions <span className="q-heading-count">{counts.total}</span></h1><p>Manage your question bank, review content and build better exams.</p></div><div className="q-heading-actions"><label className="q-button q-button-secondary q-import-button"><Icon name="upload" size={16}/>Import questions<input type="file" accept=".pdf,application/pdf" onChange={importFile} /></label><button className="q-button q-button-primary" onClick={() => setModal({ type: "add" })}><Icon name="plus" size={17}/>Add question</button></div></div>
        <section className="q-stats" aria-label="Filter questions by status">
          <button type="button" className={`q-stat-card${status === "All status" ? " q-stat-selected" : ""}`} aria-pressed={status === "All status"} onClick={() => setStatus("All status")}><span className="q-stat-icon q-stat-violet"><Icon name="file" size={19}/></span><span className="q-stat-copy"><span>Total questions</span><strong>{counts.total.toLocaleString()}</strong><small><b className="q-trend-up">↗ 12.5%</b> vs last week</small></span><span className="q-stat-decoration">01</span></button>
          <button type="button" className={`q-stat-card${status === "Active" ? " q-stat-selected" : ""}`} aria-pressed={status === "Active"} onClick={() => setStatus("Active")}><span className="q-stat-icon q-stat-green"><Icon name="check" size={19}/></span><span className="q-stat-copy"><span>Active questions</span><strong>{counts.active.toLocaleString()}</strong><small><b className="q-trend-up">↗ 8.3%</b> ready for exams</small></span><span className="q-stat-decoration">02</span></button>
          <button type="button" className={`q-stat-card${status === "Draft" ? " q-stat-selected" : ""}`} aria-pressed={status === "Draft"} onClick={() => setStatus("Draft")}><span className="q-stat-icon q-stat-amber"><Icon name="clock" size={19}/></span><span className="q-stat-copy"><span>Draft questions</span><strong>{counts.draft.toLocaleString()}</strong><small>Waiting for review</small></span><span className="q-stat-decoration">03</span></button>
        </section>
        <section className="q-bank-panel">
          <div className="q-bank-heading"><div><div className="q-section-title"><span className="q-title-accent"/>Question bank</div><p>Manage your exam content in one place</p></div><span className="q-total-chip">{filtered.length} questions</span></div>
          <div className="q-toolbar"><label className="q-filter"><span>EXAM CATEGORY</span><select value={exam} onChange={(e) => setExam(e.target.value)}><option>All exams</option><option>JEE</option><option>NEET</option><option>CET</option><option>FMGE</option></select></label><label className="q-search-field"><span>SEARCH QUESTION BANK</span><div><Icon name="search" size={17}/><input placeholder="Search by question or subject..." value={query} onChange={(e) => setQuery(e.target.value)} /></div></label><label className="q-filter q-status-filter"><span>QUESTION STATUS</span><select value={status} onChange={(e) => setStatus(e.target.value)}><option>All status</option><option>Active</option><option>Draft</option></select></label></div>
          <div className="q-table-wrap"><table className="q-table"><thead><tr><th className="q-question-col">Question</th><th>Exam / Subject</th><th>Answer</th><th>Marks</th><th>Difficulty</th><th>Status</th><th className="q-actions-col">Actions</th></tr></thead><tbody>{visibleQuestions.map((item) => <tr className="q-question-row" key={item.id}><td className="q-question-cell"><div className="q-question-copy"><span className="q-row-number">Q{String(item.id).padStart(2, "0")}</span><span>{splitQuestionOptions(item.text).text}</span></div></td><td><span className={`q-exam-tag q-exam-${item.exam.toLowerCase()}`}>{item.exam}</span><span className="q-subject">{item.subject}</span></td><td><span className="q-answer-chip">{item.answer || "—"}</span></td><td><span className="q-marks">{item.marks}<small> pts</small></span></td><td><span className={`q-difficulty q-difficulty-${item.difficulty.toLowerCase()}`}><i/>{item.difficulty}</span></td><td><span className={`q-status q-status-${item.status.toLowerCase()}`}><i/>{item.status}</span></td><td><div className="q-row-actions"><button className="q-icon-button" aria-label="Preview question" onClick={() => setModal({ type: "view", question: normalizeQuestion(item) })}><Icon name="eye" size={16}/></button><button className="q-icon-button" aria-label="Edit question" onClick={() => setModal({ type: "edit", question: normalizeQuestion(item) })}><Icon name="edit" size={16}/></button><button className="q-icon-button q-delete-action" aria-label="Delete question" onClick={() => deleteQuestion(item)}><Icon name="trash" size={16}/></button></div></td></tr>)}{filtered.length === 0 && <tr className="q-empty-row"><td className="q-empty" colSpan="7"><span className="q-empty-icon"><Icon name="filter" size={21}/></span><strong>No questions found</strong><span>Try changing your search or filters.</span><button onClick={() => { setQuery(""); setExam("All exams"); setStatus("All status"); }}>Clear filters</button></td></tr>}</tbody></table></div>
          <div className="q-table-footer"><span>Showing <strong>{firstVisible}–{lastVisible}</strong> of <strong>{filtered.length}</strong> questions</span><div className="q-pagination"><button onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1}>Previous</button>{Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => <button key={pageNumber} className={pageNumber === page ? "q-page-current" : ""} aria-current={pageNumber === page ? "page" : undefined} aria-label={`Page ${pageNumber}`} onClick={() => setPage(pageNumber)}>{pageNumber}</button>)}<button onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page === pageCount}>Next <Icon name="chevron" size={13}/></button></div></div>
        </section>
        <footer className="q-footer"><span><i/> All changes saved locally</span><span>Exam Hub <b>·</b> Question management</span></footer>
      </div>
      {deleteCandidate && <div className="q-confirm-overlay" onMouseDown={(event) => event.target === event.currentTarget && setDeleteCandidate(null)}><section className="q-confirm-dialog" role="alertdialog" aria-modal="true" aria-labelledby="q-delete-title" aria-describedby="q-delete-description"><span className="q-confirm-icon" aria-hidden="true">!</span><div className="q-confirm-copy"><h2 id="q-delete-title">Delete question?</h2><p id="q-delete-description">&quot;{deleteCandidate.text}&quot; will be removed from your question bank. This action cannot be undone.</p></div><footer><button type="button" className="q-button q-button-quiet" onClick={() => setDeleteCandidate(null)}>Cancel</button><button type="button" className="q-button q-danger-button" onClick={confirmDeleteQuestion}>Delete question</button></footer></section></div>}
      {notice && <div className="q-toast"><span><Icon name="check" size={16}/></span>{notice}</div>}
      {modal?.type === "view" && <div className="q-modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setModal(null)}><section className="q-modal q-preview-modal" role="dialog" aria-modal="true"><div className="q-modal-head"><div><span className="q-kicker">QUESTION PREVIEW</span><h2>{modal.question.exam} · {modal.question.subject}</h2></div><button className="q-icon-button" onClick={() => setModal(null)} aria-label="Close"><Icon name="close"/></button></div><p className="q-preview-text">{modal.question.text}</p><div className="q-preview-options" aria-label="Answer options">{["A", "B", "C", "D"].map((letter) => <div className={`q-preview-option${letter === modal.question.answer ? " q-preview-option-correct" : ""}`} key={letter}><strong>{letter}</strong><span>{modal.question.options?.[letter]?.trim() || "Option not added"}</span></div>)}</div><div className="q-preview-answer">Correct answer <strong>{modal.question.answer || "Not set"}{modal.question.options?.[modal.question.answer]?.trim() ? `. ${modal.question.options[modal.question.answer]}` : ""}</strong></div><div className="q-preview-meta"><span>Marks <strong>{modal.question.marks}</strong></span><span>Difficulty <strong>{modal.question.difficulty}</strong></span></div><div className="q-modal-actions"><button className="q-button q-button-quiet" onClick={() => setModal(null)}>Close preview</button><button className="q-button q-button-primary" onClick={() => setModal({ type: "edit", question: modal.question })}><Icon name="edit" size={15}/>Edit question</button></div></section></div>}
      {(modal?.type === "add" || modal?.type === "edit") && <QuestionModal question={modal.question} onClose={() => setModal(null)} onSave={saveQuestion}/>}
    </main>
  );
}

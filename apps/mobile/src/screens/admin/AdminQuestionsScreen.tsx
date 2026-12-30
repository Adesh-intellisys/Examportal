import { adminQuestionsScreenStyles as styles } from '../../theme/admin-questions';
import React, { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  StatusBar as NativeStatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from "react-native-safe-area-context";
import { WebView } from 'react-native-webview';
import type { WebViewMessageEvent } from 'react-native-webview';
import type { AdminPage } from "../../theme/admin-navigation";
import { useAdminStoredState } from './useAdminStoredState';
import { ADMIN_QUESTION_PALETTE as palette, adminQuestionsTheme } from '../../theme/admin-questions';

type Exam = "JEE" | "NEET" | "CET" | "FMGE";
type QuestionStatus = "Active" | "Draft";
type Difficulty = "Easy" | "Medium" | "Hard";
type Question = {
  id: number;
  text: string;
  options?: { A: string; B: string; C: string; D: string };
  exam: Exam;
  subject: string;
  answer: string;
  marks: number;
  difficulty: Difficulty;
  status: QuestionStatus;
};

const seedQuestions: Question[] = [
  { id: 1, text: "What is the SI unit of force?", options: { A: 'Joule', B: 'Newton', C: 'Watt', D: 'Pascal' }, exam: "JEE", subject: "Physics", answer: "B", marks: 4, difficulty: "Medium", status: "Active" },
  { id: 2, text: "How many chambers are present in the human heart?", exam: "NEET", subject: "Biology", answer: "C", marks: 4, difficulty: "Easy", status: "Active" },
  { id: 3, text: "What is the value of sin 90 degrees?", exam: "CET", subject: "Mathematics", answer: "A", marks: 2, difficulty: "Easy", status: "Active" },
  { id: 4, text: "Which vitamin deficiency causes scurvy?", exam: "FMGE", subject: "Medicine", answer: "C", marks: 4, difficulty: "Medium", status: "Draft" },
  { id: 5, text: "Which law explains the relation between pressure and volume?", exam: "JEE", subject: "Chemistry", answer: "D", marks: 4, difficulty: "Hard", status: "Active" },
  { id: 6, text: "Which cell organelle is known as the powerhouse of the cell?", exam: "NEET", subject: "Biology", answer: "A", marks: 4, difficulty: "Easy", status: "Active" },
  { id: 7, text: "What is the derivative of x squared?", exam: "CET", subject: "Mathematics", answer: "B", marks: 2, difficulty: "Medium", status: "Draft" },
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

const exams: Array<"All exams" | Exam> = ["All exams", "JEE", "NEET", "CET", "FMGE"];
const statuses: Array<"All status" | QuestionStatus> = ["All status", "Active", "Draft"];
const answers = ["A", "B", "C", "D"];
const difficulties: Difficulty[] = ["Easy", "Medium", "Hard"];
const optionLetters = ['A', 'B', 'C', 'D'] as const;
const pdfImportHtml = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font:16px sans-serif;color:#24314c;padding:24px}input{display:block;width:100%;padding:15px;border:1px solid #dfe4ec;border-radius:10px}p{color:#64748b;font-size:13px}</style></head><body><h3>Choose a question PDF</h3><p>Text-based PDFs are supported. Scanned image PDFs need OCR.</p><input id="pdf" type="file" accept="application/pdf,.pdf"><p id="status"></p><script src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js"></script><script>pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';document.getElementById('pdf').addEventListener('change',async e=>{try{const file=e.target.files[0];if(!file)return;document.getElementById('status').textContent='Reading PDFâ€¦';const doc=await pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise;const pages=[];for(let n=1;n<=doc.numPages;n++){const page=await doc.getPage(n);const content=await page.getTextContent();const positioned=content.items.filter(x=>x.str&&x.str.trim()).map(x=>({text:x.str.trim(),x:x.transform[4],y:x.transform[5]})).sort((a,b)=>b.y-a.y||a.x-b.x);const lines=[];for(const item of positioned){let line=lines.find(candidate=>Math.abs(candidate.y-item.y)<=2.5);if(!line){line={y:item.y,parts:[]};lines.push(line)}line.parts.push(item)}pages.push(...lines.sort((a,b)=>b.y-a.y).map(line=>line.parts.sort((a,b)=>a.x-b.x).map(part=>part.text).join(' ').replace(/\\s+/g,' ').trim()).filter(Boolean))}window.ReactNativeWebView.postMessage(JSON.stringify({type:'pdf-lines',name:file.name,lines:pages}));document.getElementById('status').textContent='PDF read. Return to the app.'}catch(error){window.ReactNativeWebView.postMessage(JSON.stringify({type:'pdf-error',message:error.message||'Could not read PDF'}))}})</script></body></html>`;

function parsePdfQuestionLines(lines: string[], defaultExam: Exam): Question[] {
  const starts: Array<{ index: number; number: string; first: string }> = [];
  const startPattern = /^(?:(?:question|q)\s*)?(\d{1,3})\s*[.)\-:]\s*(.*)$/i;
  const answerKeyIndex = lines.findIndex((line) => /^\s*(?:answer\s*key|correct\s*answers|answers)\b/i.test(line));
  const answers = new Map<string, string>();
  if (answerKeyIndex >= 0) for (const match of lines.slice(answerKeyIndex).join(' ').matchAll(/(?:^|[\s,;|])(?:q(?:uestion)?\s*)?(\d{1,3})(?:[).:\-]\s*|\s+)\(?([A-D])\)?(?=$|[\s,;|])/gi)) answers.set(match[1], match[2].toUpperCase());
  lines.forEach((line, index) => { const match = line.match(startPattern); if (match && match[2].trim().length >= 8) starts.push({ index, number: match[1], first: match[2].trim() }); });
  return starts.flatMap((start, i) => {
    const stop = Math.min(starts[i + 1]?.index ?? lines.length, answerKeyIndex >= start.index ? answerKeyIndex : lines.length);
    const section = [start.first, ...lines.slice(start.index + 1, stop)].filter((line) => !/^page\s+\d+\s+(?:of\s+\d+)?$/i.test(line));
    let answer = '';
    const content: string[] = [];
    section.forEach((line) => { const found = line.match(/\b(?:correct\s*answer|answer|ans\.?)\s*(?:is\s*)?[:\-]?\s*\(?([A-D])\)?\b/i); if (found) { answer = found[1].toUpperCase(); const rest = line.replace(found[0], '').trim(); if (rest) content.push(rest); } else content.push(line); });
    const text = content.join(' ').replace(/\s+/g, ' ').trim();
    const markers = [...text.matchAll(/(?:^|\s|\()([A-D])(?:\)|[.:])\s*/g)];
    const options = { A: '', B: '', C: '', D: '' };
    let questionText = text;
    if (markers.length >= 4 && markers.slice(0, 4).every((marker, idx) => marker[1] === optionLetters[idx])) {
      markers.slice(0, 4).forEach((marker, idx) => { const begin = (marker.index ?? 0) + marker[0].length; const end = idx < 3 ? markers[idx + 1].index ?? text.length : text.length; options[optionLetters[idx]] = text.slice(begin, end).trim(); });
      const inline = options.D.match(/\s+(?:correct\s*)?(?:answer|ans\.?)\s*[:\-]?\s*\(?([A-D])\)?\s*$/i);
      if (inline) { answer ||= inline[1].toUpperCase(); options.D = options.D.slice(0, inline.index).trim(); }
      questionText = text.slice(0, markers[0].index).trim();
    }
    answer ||= answers.get(start.number) || '';
    return questionText.length >= 8 ? [{ id: Date.now() + i, text: questionText, options, answer, exam: defaultExam, subject: 'General', marks: 4, difficulty: 'Medium', status: answer ? 'Active' : 'Draft' }] : [];
  });
}

function Chip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={[styles.filterChip, active && styles.filterChipActive]}>
      <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function QuestionEditor({
  visible,
  question,
  onClose,
  onSave,
}: {
  visible: boolean;
  question: Question | null;
  onClose: () => void;
  onSave: (question: Question) => void;
}) {
  const [text, setText] = useState(question?.text  ??  "");
  const [exam, setExam] = useState<Exam>(question?.exam  ??  "NEET");
  const [subject, setSubject] = useState(question?.subject  ??  "Biology");
  const [answer, setAnswer] = useState(question?.answer  ??  "A");
  const [options, setOptions] = useState(question?.options ?? { A: '', B: '', C: '', D: '' });
  const [marks, setMarks] = useState(String(question?.marks  ??  4));
  const [difficulty, setDifficulty] = useState<Difficulty>(question?.difficulty  ??  "Medium");
  const [status, setStatus] = useState<QuestionStatus>(question?.status  ??  "Draft");

  React.useEffect(() => {
    setText(question?.text  ??  "");
    setExam(question?.exam  ??  "NEET");
    setSubject(question?.subject  ??  "Biology");
    setAnswer(question?.answer  ??  "A");
    setOptions(question?.options ?? { A: '', B: '', C: '', D: '' });
    setMarks(String(question?.marks  ??  4));
    setDifficulty(question?.difficulty  ??  "Medium");
    setStatus(question?.status  ??  "Draft");
  }, [question, visible]);

  const save = () => {
    if (!text.trim()) {
      Alert.alert("Question required", "Enter the question before saving.");
      return;
    }
    onSave({ id: question?.id  ??  Date.now(), text: text.trim(), options, exam, subject: subject.trim() || "General", answer, marks: Math.max(1, Number(marks) || 1), difficulty, status });
  };

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={styles.modalSafe}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.modalContent}>
          <View style={styles.modalHeader}>
            <View><Text style={styles.modalKicker}>QUESTION BANK</Text><Text style={styles.modalTitle}>{question ? "Edit question" : "Add a question"}</Text></View>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}><Text style={styles.closeButtonText}>Close</Text></TouchableOpacity>
          </View>
          <Text style={styles.inputLabel}>Question</Text>
          <TextInput value={text} onChangeText={setText} multiline placeholder="Write your question here..." placeholderTextColor="#9ba5b6" style={[styles.textInput, styles.questionInput]} />
          <Text style={styles.inputLabel}>Exam</Text>
          <View style={styles.optionRow}>{exams.filter((item) => item !== "All exams").map((item) => <Chip key={item} label={item} active={exam === item} onPress={() => setExam(item)} />)}</View>
          <Text style={styles.inputLabel}>Subject</Text>
          <TextInput value={subject} onChangeText={setSubject} placeholder="e.g. Biology" placeholderTextColor="#9ba5b6" style={styles.textInput} />
          <Text style={styles.inputLabel}>Answer choices</Text>
          {optionLetters.map((letter) => <View key={letter} style={styles.optionInputRow}><Text style={styles.optionLetter}>{letter}</Text><TextInput value={options[letter]} onChangeText={(value) => setOptions((current) => ({ ...current, [letter]: value }))} placeholder={`Option ${letter}`} placeholderTextColor="#9ba5b6" style={[styles.textInput, styles.optionInput]} /></View>)}
          <Text style={styles.inputLabel}>Correct answer</Text>
          <View style={styles.optionRow}>{answers.map((item) => <Chip key={item} label={`Option ${item}`} active={answer === item} onPress={() => setAnswer(item)} />)}</View>
          <Text style={styles.inputLabel}>Marks</Text>
          <TextInput value={marks} onChangeText={setMarks} keyboardType="number-pad" style={styles.textInput} />
          <Text style={styles.inputLabel}>Difficulty</Text>
          <View style={styles.optionRow}>{difficulties.map((item) => <Chip key={item} label={item} active={difficulty === item} onPress={() => setDifficulty(item)} />)}</View>
          <Text style={styles.inputLabel}>Status</Text>
          <View style={styles.optionRow}>{statuses.filter((item) => item !== "All status").map((item) => <Chip key={item} label={item} active={status === item} onPress={() => setStatus(item)} />)}</View>
          <View style={styles.modalActions}><TouchableOpacity style={styles.cancelButton} onPress={onClose}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity><TouchableOpacity style={styles.primaryButton} onPress={save}><Text style={styles.primaryButtonText}>Save question</Text></TouchableOpacity></View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

export default function QuestionsScreen({ onNavigate }: { onNavigate?: (page: AdminPage) => void }) {
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const isPhone = width < 420;
  const [questions, setQuestions] = useAdminStoredState<Question[]>('examportal_admin_questions_v1', seedQuestions);
  const [query, setQuery] = useState("");
  const [exam, setExam] = useState<"All exams" | Exam>("All exams");
  const [status, setStatus] = useState<"All status" | QuestionStatus>("All status");
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [editorVisible, setEditorVisible] = useState(false);
  const [editing, setEditing] = useState<Question | null>(null);
  const [toast, setToast] = useState("");
  const [previewQuestion, setPreviewQuestion] = useState<Question | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<Question | null>(null);
  const [importVisible, setImportVisible] = useState(false);
  const [importExam, setImportExam] = useState<Exam>('JEE');

  const filtered = useMemo(() => questions.filter((q) => (exam === "All exams" || q.exam === exam) && (status === "All status" || q.status === status) && `${q.text} ${q.subject} ${q.exam}`.toLowerCase().includes(query.toLowerCase())), [questions, exam, status, query]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visibleQuestions = filtered.slice((page - 1) * pageSize, page * pageSize);
  const firstVisible = filtered.length ? (page - 1) * pageSize + 1 : 0;
  const lastVisible = Math.min(page * pageSize, filtered.length);
  React.useEffect(() => setPage(1), [query, exam, status]);
  React.useEffect(() => setPage((current) => Math.min(current, pageCount)), [pageCount]);
  const activeCount = questions.filter((q) => q.status === "Active").length;
  const draftCount = questions.filter((q) => q.status === "Draft").length;

  const openEditor = (question: Question | null = null) => {
    setEditing(question);
    setEditorVisible(true);
  };
  const saveQuestion = (item: Question) => {
    setQuestions((current) => editing ? current.map((q) => q.id === item.id ? item : q) : [item, ...current]);
    if (!editing) setPage(1);
    setEditorVisible(false);
    setToast(editing ? "Question updated" : "Question added");
    setTimeout(() => setToast(""), 2200);
  };
  const deleteQuestion = (question: Question) => setDeleteCandidate(question);
  const confirmDeleteQuestion = () => {
    if (!deleteCandidate) return;
    setQuestions((current) => current.filter((q) => q.id !== deleteCandidate.id));
    setDeleteCandidate(null);
    setToast("Question deleted");
    setTimeout(() => setToast(""), 2200);
  };
  const handlePdfMessage = (event: WebViewMessageEvent) => {
    try {
      const message = JSON.parse(event.nativeEvent.data) as { type: string; lines?: string[]; message?: string };
      if (message.type === 'pdf-error') { Alert.alert('PDF import failed', message.message || 'Could not read this PDF.'); return; }
      if (message.type !== 'pdf-lines' || !message.lines) return;
      const imported = parsePdfQuestionLines(message.lines, importExam);
      if (!imported.length) { Alert.alert('No questions found', 'Use a text-based PDF with numbered questions. Scanned PDF pages need OCR.'); return; }
      let addedCount = 0;
      setQuestions((current) => {
        const known = new Set(current.map((item) => item.text.trim().toLowerCase()));
        const unique = imported.filter((item) => {
          const key = item.text.trim().toLowerCase();
          if (known.has(key)) return false;
          known.add(key);
          return true;
        });
        addedCount = unique.length;
        return [...unique, ...current];
      });
      setImportVisible(false);
      setPage(1);
      setToast(addedCount ? `${addedCount} question${addedCount === 1 ? '' : 's'} imported` : 'All imported questions already exist');
      setTimeout(() => setToast(''), 2400);
    } catch { Alert.alert('PDF import failed', 'Could not read the selected PDF.'); }
  };

  return (
    <View style={[styles.safeArea, adminQuestionsTheme.screen]}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled">
        <LinearGradient colors={['#101D42', '#4033A8', '#6957FF']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={[styles.pageHeading, isWide && styles.pageHeadingWide]}>
          <View style={styles.headingText}><Text style={styles.kicker}>ADMIN PANEL  ›  CONTENT MANAGEMENT</Text><View style={styles.titleLine}><Text style={styles.pageTitle}>Questions</Text><Text style={styles.titleCount}>{questions.length}</Text></View><Text style={styles.pageSubtitle}>Manage your question bank, review content and build better exams.</Text><TouchableOpacity onPress={() => onNavigate?.("fmgeQuestions")} style={styles.fmgeLink}><Text style={styles.fmgeLinkText}>Open FMGE question management ›</Text></TouchableOpacity></View>
          <View style={[styles.headingActions, isWide && styles.headingActionsWide]}><TouchableOpacity style={[styles.addButton, styles.importButton]} onPress={() => setImportVisible(true)}><Ionicons name="cloud-upload-outline" size={17} color="#FFFFFF"/><Text style={styles.addButtonText}>Import questions</Text></TouchableOpacity><TouchableOpacity style={[styles.addButton, styles.addButtonBlue]} onPress={() => openEditor()}><Ionicons name="add" size={20} color="#5141DB"/><Text style={[styles.addButtonText, styles.addButtonTextPrimary]}>Add question</Text></TouchableOpacity></View>
        </LinearGradient>

          <View style={[styles.statsRow, isWide && styles.statsRowWide]}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Show all questions" onPress={() => setStatus("All status")} style={[styles.statCard, !isWide && styles.statCardHalf, isPhone && styles.statCardPhone, isWide && styles.statCardWide, styles.statCardPurple, status === "All status" && styles.statCardSelected]}><View style={[styles.statIcon, styles.statIconPurple]}><Ionicons name="document-text-outline" size={19} color="#6958E8"/></View><View style={[styles.statBody, isWide && styles.statBodyWide]}><Text style={styles.statLabel}>Total questions</Text><Text style={styles.statValue}>{questions.length.toLocaleString()}</Text><Text style={styles.statFoot}><Text style={styles.trend}>↗ 12.5%</Text> vs last week</Text></View></TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Show active questions" onPress={() => setStatus("Active")} style={[styles.statCard, !isWide && styles.statCardHalf, isPhone && styles.statCardPhone, isWide && styles.statCardWide, styles.statCardGreen, status === "Active" && styles.statCardSelected]}><View style={[styles.statIcon, styles.statIconGreen]}><Ionicons name="checkmark" size={20} color="#168B71"/></View><View style={[styles.statBody, isWide && styles.statBodyWide]}><Text style={styles.statLabel}>Active questions</Text><Text style={styles.statValue}>{activeCount.toLocaleString()}</Text><Text style={styles.statFoot}><Text style={styles.trend}>↗ 8.3%</Text> ready for exams</Text></View></TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Show draft questions" onPress={() => setStatus("Draft")} style={[styles.statCard, !isWide && styles.statCardLast, isWide && styles.statCardWide, styles.statCardAmber, status === "Draft" && styles.statCardSelected]}><View style={[styles.statIcon, styles.statIconAmber]}><Ionicons name="time-outline" size={19} color="#C38A25"/></View><View style={[styles.statBody, isWide && styles.statBodyWide]}><Text style={styles.statLabel}>Draft questions</Text><Text style={styles.statValue}>{draftCount.toLocaleString()}</Text><Text style={styles.statFoot}>Waiting for review</Text></View></TouchableOpacity>
        </View>

        <View style={styles.bankCard}>
          <View style={styles.bankHeading}><View><View style={styles.bankTitleLine}><View style={styles.purpleBar}/><Text style={styles.bankTitle}>Question bank</Text></View><Text style={styles.bankSubtitle}>Manage your exam content in one place</Text></View><Text style={styles.resultCount}>{filtered.length} questions</Text></View>
          <View style={[styles.filterToolbar, isWide && styles.filterToolbarWide]}><View style={[styles.searchBox, isWide && styles.searchBoxWide]}><Ionicons name="search-outline" size={18} color="#8190A9"/><TextInput value={query} onChangeText={setQuery} placeholder="Search by question or subject..." placeholderTextColor="#8b97ab" style={styles.bankSearch} accessibilityLabel="Search question bank" /></View>
          <View style={[styles.filtersGrid, isWide && styles.filtersGridWide]}>
            <View style={styles.filterGroup}><Text style={styles.filterLabel}>EXAM CATEGORY</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>{exams.map((item) => <Chip key={item} label={item} active={exam === item} onPress={() => setExam(item)} />)}</ScrollView></View>
            <View style={styles.filterGroup}><Text style={styles.filterLabel}>QUESTION STATUS</Text><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>{statuses.map((item) => <Chip key={item} label={item} active={status === item} onPress={() => setStatus(item)} />)}</ScrollView></View>
          </View></View>
          <View style={styles.listHeader}><Text style={styles.listHeaderText}>QUESTION BANK</Text><Text style={styles.listHeaderCount}>{filtered.length} shown</Text></View>
          {isWide && <View style={styles.tableHeader}><Text style={[styles.tableHeaderText, styles.tableQuestionCell]}>QUESTION</Text><Text style={[styles.tableHeaderText, styles.tableExamCell]}>EXAM / SUBJECT</Text><Text style={[styles.tableHeaderText, styles.tableAnswerCell]}>ANSWER</Text><Text style={[styles.tableHeaderText, styles.tableSmallCell]}>MARKS</Text><Text style={[styles.tableHeaderText, styles.tableDifficultyCell]}>DIFFICULTY</Text><Text style={[styles.tableHeaderText, styles.tableStatusCell]}>STATUS</Text><Text style={[styles.tableHeaderText, styles.tableActionsCell]}>ACTIONS</Text></View>}
          {isWide ? visibleQuestions.map((item, index) => <View key={item.id} style={[styles.tableQuestionRow, index % 2 === 0 && styles.tableQuestionAlternate]}><View style={[styles.tableQuestionCell, styles.tableQuestionCopy]}><Text style={styles.tableQuestionId}>Q{String(item.id).padStart(2, '0')}</Text><Text numberOfLines={2} style={styles.tableQuestionText}>{item.text}</Text></View><View style={[styles.tableExamCell, styles.tableExamCopy]}><Text style={[styles.examBadge, item.exam === 'NEET' ? styles.examNeet : item.exam === 'CET' ? styles.examCet : item.exam === 'FMGE' ? styles.examFmge : styles.examJee, styles.tableExamBadge]}>{item.exam}</Text><Text style={styles.tableSubject}>{item.subject}</Text></View><View style={styles.tableAnswerCell}><Text style={styles.tableAnswer}>{item.answer || '—'}</Text></View><Text style={[styles.tableSmallCell, styles.tableMarks]}>{item.marks}<Text style={styles.tablePts}> pts</Text></Text><View style={[styles.tableDifficultyCell, styles.tableDifficulty]}><View style={[styles.statusDot, item.difficulty === 'Easy' ? styles.activeDot : item.difficulty === 'Hard' ? styles.draftDot : styles.mediumDot]}/><Text style={styles.tableCellText}>{item.difficulty}</Text></View><View style={[styles.tableStatusCell, styles.tableStatus]}><View style={[styles.statusDot, item.status === 'Active' ? styles.activeDot : styles.draftDot]}/><Text style={[styles.statusText, item.status === 'Active' ? styles.activeText : styles.draftText]}>{item.status}</Text></View><View style={[styles.tableActionsCell, styles.tableActions]}><TouchableOpacity style={[styles.tableActionButton, styles.viewAction]} accessibilityLabel="Preview question" onPress={() => setPreviewQuestion(item)}><Ionicons name="eye-outline" size={16} color="#5369D8"/></TouchableOpacity><TouchableOpacity style={[styles.tableActionButton, styles.editAction]} accessibilityLabel="Edit question" onPress={() => openEditor(item)}><Ionicons name="create-outline" size={16} color="#16846F"/></TouchableOpacity><TouchableOpacity style={[styles.tableActionButton, styles.deleteAction]} accessibilityLabel="Delete question" onPress={() => deleteQuestion(item)}><Ionicons name="trash-outline" size={16} color="#C74758"/></TouchableOpacity></View></View>) : visibleQuestions.map((item, index) => (
            <View key={item.id} style={styles.questionCard}>
              <View style={styles.questionTopline}><Text style={styles.questionNumber}>QUESTION {String((page - 1) * pageSize + index + 1).padStart(2, "0")}</Text><View style={[styles.statusBadge, item.status === "Active" ? styles.activeBadge : styles.draftBadge]}><View style={[styles.statusDot, item.status === "Active" ? styles.activeDot : styles.draftDot]}/><Text style={[styles.statusText, item.status === "Active" ? styles.activeText : styles.draftText]}>{item.status}</Text></View></View>
              <Text style={styles.questionText}>{item.text}</Text>
              {item.options && optionLetters.some((letter) => !!item.options?.[letter]) ? <View style={styles.questionOptions}>{optionLetters.filter((letter) => !!item.options?.[letter]).map((letter) => <Text key={letter} style={[styles.questionOption, item.answer === letter && styles.correctQuestionOption]}><Text style={styles.questionOptionLetter}>{letter}. </Text>{item.options?.[letter]}</Text>)}</View> : null}
              <View style={styles.questionMeta}>
                <View style={styles.metaGroup}><View style={[styles.examBadge, item.exam === "NEET" ? styles.examNeet : item.exam === "CET" ? styles.examCet : item.exam === "FMGE" ? styles.examFmge : styles.examJee]}><Text style={[styles.examText, item.exam === "NEET" ? styles.examNeetText : item.exam === "CET" ? styles.examCetText : item.exam === "FMGE" ? styles.examFmgeText : styles.examJeeText]}>{item.exam}</Text></View><Text style={styles.subjectText}>{item.subject}</Text></View>
                <View style={styles.metaGroup}><Text style={styles.metaText}>Answer</Text><Text style={styles.metaStrong}>{item.answer}</Text></View>
                <View style={styles.metaGroup}><Text style={styles.metaText}>Marks</Text><Text style={styles.metaStrong}>{item.marks}</Text></View>
                <View style={styles.metaGroup}><Text style={styles.metaText}>Difficulty</Text><Text style={styles.metaStrong}>{item.difficulty}</Text></View>
              </View>
              <View style={styles.questionActions}><TouchableOpacity style={[styles.actionButton, styles.viewAction]} accessibilityRole="button" accessibilityLabel="Preview question" onPress={() => setPreviewQuestion(item)}><Ionicons name="eye-outline" size={17} color="#5369D8"/><Text style={[styles.actionText, styles.viewText]}>View</Text></TouchableOpacity><TouchableOpacity style={[styles.actionButton, styles.editAction]} accessibilityRole="button" accessibilityLabel="Edit question" onPress={() => openEditor(item)}><Ionicons name="create-outline" size={17} color="#16846F"/><Text style={[styles.actionText, styles.editText]}>Edit</Text></TouchableOpacity><TouchableOpacity style={[styles.actionButton, styles.deleteAction]} accessibilityRole="button" accessibilityLabel="Delete question" onPress={() => deleteQuestion(item)}><Ionicons name="trash-outline" size={17} color="#C74758"/><Text style={[styles.actionText, styles.deleteText]}>Delete</Text></TouchableOpacity></View>
            </View>
          ))}
          {filtered.length === 0 && <View style={styles.emptyState}><Text style={styles.emptyIcon}></Text><Text style={styles.emptyTitle}>No questions found</Text><Text style={styles.emptyText}>Try another search or filter.</Text><TouchableOpacity onPress={() => { setQuery(""); setExam("All exams"); setStatus("All status"); }}><Text style={styles.clearFilters}>Clear filters</Text></TouchableOpacity></View>}
          <View style={styles.listFooter}><Text style={styles.listFooterText}>Showing {firstVisible}-{lastVisible} of {filtered.length}</Text><View style={styles.pagination}><TouchableOpacity accessibilityRole="button" accessibilityLabel="Previous page" disabled={page === 1} onPress={() => setPage((current) => Math.max(1, current - 1))} style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}><Text style={[styles.pageButtonText, page === 1 && styles.pageButtonTextDisabled]}>Previous</Text></TouchableOpacity>{Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => <TouchableOpacity key={pageNumber} accessibilityRole="button" accessibilityLabel={`Page ${pageNumber}`} accessibilityState={{ selected: pageNumber === page }} onPress={() => setPage(pageNumber)} style={[styles.pageButton, pageNumber === page && styles.pagePill]}><Text style={[styles.pageButtonText, pageNumber === page && styles.pageButtonTextActive]}>{pageNumber}</Text></TouchableOpacity>)}<TouchableOpacity accessibilityRole="button" accessibilityLabel="Next page" disabled={page === pageCount} onPress={() => setPage((current) => Math.min(pageCount, current + 1))} style={[styles.pageButton, page === pageCount && styles.pageButtonDisabled]}><Text style={[styles.pageButtonText, page === pageCount && styles.pageButtonTextDisabled]}>Next </Text></TouchableOpacity></View></View>
        </View>
        <Text style={styles.footerText}>OK  All changes are saved locally</Text>
      </ScrollView>

      {toast ? <View style={styles.toast}><Text style={styles.toastCheck}>OK</Text><Text style={styles.toastText}>{toast}</Text></View> : null}
      <Modal visible={!!previewQuestion} transparent animationType="fade" onRequestClose={() => setPreviewQuestion(null)}><View style={styles.dialogBackdrop}><View style={styles.previewDialog}><View style={styles.modalHeader}><View><Text style={styles.modalKicker}>QUESTION PREVIEW</Text><Text style={styles.modalTitle}>{previewQuestion?.exam} Â· {previewQuestion?.subject}</Text></View><TouchableOpacity style={styles.closeButton} accessibilityLabel="Close preview" onPress={() => setPreviewQuestion(null)}><Text style={styles.closeButtonText}>Ã—</Text></TouchableOpacity></View><Text style={styles.previewQuestionText}>{previewQuestion?.text}</Text>{previewQuestion?.options ? <View style={styles.questionOptions}>{optionLetters.filter((letter) => !!previewQuestion.options?.[letter]).map((letter) => <Text key={letter} style={[styles.questionOption, previewQuestion.answer === letter && styles.correctQuestionOption]}><Text style={styles.questionOptionLetter}>{letter}. </Text>{previewQuestion.options?.[letter]}</Text>)}</View> : null}<View style={styles.previewMeta}><Text style={styles.previewMetaText}>Correct answer <Text style={styles.metaStrong}>{previewQuestion?.answer}</Text></Text><Text style={styles.previewMetaText}>Marks <Text style={styles.metaStrong}>{previewQuestion?.marks}</Text></Text><Text style={styles.previewMetaText}>Difficulty <Text style={styles.metaStrong}>{previewQuestion?.difficulty}</Text></Text></View><View style={styles.dialogActions}><TouchableOpacity style={styles.cancelButton} onPress={() => setPreviewQuestion(null)}><Text style={styles.cancelText}>Close preview</Text></TouchableOpacity><TouchableOpacity style={styles.primaryButton} onPress={() => { const question = previewQuestion; setPreviewQuestion(null); if (question) openEditor(question); }}><Text style={styles.primaryButtonText}>Edit question</Text></TouchableOpacity></View></View></View></Modal>
      <Modal visible={!!deleteCandidate} transparent animationType="fade" onRequestClose={() => setDeleteCandidate(null)}><View style={styles.dialogBackdrop}><View style={styles.confirmDialog}><View style={styles.confirmIcon}><Text style={styles.confirmMark}>!</Text></View><View style={styles.confirmCopy}><Text style={styles.confirmTitle}>Delete question?</Text><Text style={styles.confirmMessage}>â€œ{deleteCandidate?.text}â€ will be removed from your question bank. This action canâ€™t be undone.</Text></View><View style={styles.confirmActions}><TouchableOpacity style={styles.cancelButton} onPress={() => setDeleteCandidate(null)}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity><TouchableOpacity style={styles.deleteConfirmButton} onPress={confirmDeleteQuestion}><Text style={styles.deleteConfirmText}>Delete question</Text></TouchableOpacity></View></View></View></Modal>
      <Modal visible={importVisible} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setImportVisible(false)}><SafeAreaView style={styles.modalSafe}><View style={styles.importHeader}><View><Text style={styles.modalKicker}>QUESTION BANK</Text><Text style={styles.modalTitle}>Import from PDF</Text></View><TouchableOpacity onPress={() => setImportVisible(false)} style={styles.closeButton}><Text style={styles.closeButtonText}>Ã—</Text></TouchableOpacity></View><Text style={styles.importLabel}>Assign exam to imported questions</Text><View style={styles.importExamRow}>{exams.filter((item): item is Exam => item !== 'All exams').map((item) => <Chip key={item} label={item} active={importExam === item} onPress={() => setImportExam(item)} />)}</View><WebView originWhitelist={['*']} source={{ html: pdfImportHtml }} onMessage={handlePdfMessage} javaScriptEnabled domStorageEnabled allowFileAccess mixedContentMode="always" style={styles.pdfWebView} /></SafeAreaView></Modal>
      <QuestionEditor visible={editorVisible} question={editing} onClose={() => setEditorVisible(false)} onSave={saveQuestion} />
    </View>
  );
}

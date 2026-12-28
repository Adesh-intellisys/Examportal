import { adminQuestionsScreenStyles as styles } from '../../theme/admin-questions';
﻿import React, { useMemo, useState } from "react";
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
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { AdminPage } from "../../theme/admin-navigation";
import { useAdminStoredState } from './useAdminStoredState';
import { ADMIN_QUESTION_PALETTE as palette, adminQuestionsTheme } from '../../theme/admin-questions';

type Exam = "JEE" | "NEET" | "CET" | "FMGE";
type QuestionStatus = "Active" | "Draft";
type Difficulty = "Easy" | "Medium" | "Hard";
type Question = {
  id: number;
  text: string;
  exam: Exam;
  subject: string;
  answer: string;
  marks: number;
  difficulty: Difficulty;
  status: QuestionStatus;
};

const seedQuestions: Question[] = [
  { id: 1, text: "What is the SI unit of force?", exam: "JEE", subject: "Physics", answer: "B", marks: 4, difficulty: "Medium", status: "Active" },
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
  const [marks, setMarks] = useState(String(question?.marks  ??  4));
  const [difficulty, setDifficulty] = useState<Difficulty>(question?.difficulty  ??  "Medium");
  const [status, setStatus] = useState<QuestionStatus>(question?.status  ??  "Draft");

  React.useEffect(() => {
    setText(question?.text  ??  "");
    setExam(question?.exam  ??  "NEET");
    setSubject(question?.subject  ??  "Biology");
    setAnswer(question?.answer  ??  "A");
    setMarks(String(question?.marks  ??  4));
    setDifficulty(question?.difficulty  ??  "Medium");
    setStatus(question?.status  ??  "Draft");
  }, [question, visible]);

  const save = () => {
    if (!text.trim()) {
      Alert.alert("Question required", "Enter the question before saving.");
      return;
    }
    onSave({ id: question?.id  ??  Date.now(), text: text.trim(), exam, subject: subject.trim() || "General", answer, marks: Math.max(1, Number(marks) || 1), difficulty, status });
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

  return (
    <SafeAreaView style={[styles.safeArea, adminQuestionsTheme.screen]}>
      <View style={styles.topBar}>
        <View style={styles.brandMark}><Text style={styles.brandMarkText}>E</Text></View>
        <View style={styles.brandWords}><Text style={styles.brandName}>EXAM<Text style={styles.brandNameAccent}>HUB</Text></Text><Text style={styles.brandCaption}>ADMIN WORKSPACE</Text></View>
        <View style={styles.avatar}><Text style={styles.avatarText}>A</Text></View>
      </View>

      <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled">
        <View style={styles.pageHeading}>
          <View style={styles.headingText}><Text style={styles.kicker}>ADMIN PANEL / CONTENT</Text><View style={styles.titleLine}><Text style={styles.pageTitle}>Questions</Text><Text style={styles.titleCount}>{questions.length}</Text></View><Text style={styles.pageSubtitle}>Manage your question bank and exam content.</Text><TouchableOpacity onPress={() => onNavigate?.("fmgeQuestions")} style={styles.fmgeLink}><Text style={styles.fmgeLinkText}>Open FMGE question management ›</Text></TouchableOpacity></View>
          <TouchableOpacity style={[styles.addButton, styles.addButtonBlue]} onPress={() => openEditor()}><Text style={styles.addButtonPlus}>+</Text><Text style={styles.addButtonText}>Add question</Text></TouchableOpacity>
        </View>

          <View style={styles.statsRow}>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Show all questions" onPress={() => setStatus("All status")} style={[styles.statCard, styles.statCardPurple, status === "All status" && styles.statCardSelected]}><View style={[styles.statIcon, styles.statIconPurple]}><Text style={styles.statGlyph}>Q</Text></View><View style={styles.statBody}><Text style={styles.statLabel}>Total questions</Text><Text style={styles.statValue}>{questions.length.toLocaleString()}</Text><Text style={styles.statFoot}><Text style={styles.trend}>+ 12.5%</Text> vs last week</Text></View></TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Show active questions" onPress={() => setStatus("Active")} style={[styles.statCard, styles.statCardGreen, status === "Active" && styles.statCardSelected]}><View style={[styles.statIcon, styles.statIconGreen]}><Text style={[styles.statGlyph, { color: "#168b71" }]}>✓</Text></View><View style={styles.statBody}><Text style={styles.statLabel}>Active questions</Text><Text style={styles.statValue}>{activeCount.toLocaleString()}</Text><Text style={styles.statFoot}><Text style={styles.trend}>+ 8.3%</Text> ready for exams</Text></View></TouchableOpacity>
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Show draft questions" onPress={() => setStatus("Draft")} style={[styles.statCard, styles.statCardAmber, status === "Draft" && styles.statCardSelected]}><View style={[styles.statIcon, styles.statIconAmber]}><Text style={[styles.statGlyph, { color: "#c38a25" }]}>D</Text></View><View style={styles.statBody}><Text style={styles.statLabel}>Draft questions</Text><Text style={styles.statValue}>{draftCount.toLocaleString()}</Text><Text style={styles.statFoot}>Waiting for review</Text></View></TouchableOpacity>
        </View>

        <View style={styles.bankCard}>
          <View style={styles.bankHeading}><View><View style={styles.bankTitleLine}><View style={styles.purpleBar}/><Text style={styles.bankTitle}>Question bank</Text></View><Text style={styles.bankSubtitle}>Browse and manage your exam questions</Text></View><Text style={styles.resultCount}>{filtered.length} questions</Text></View>
          <TextInput value={query} onChangeText={setQuery} placeholder="Search by question or subject..." placeholderTextColor="#8b97ab" style={styles.bankSearch} accessibilityLabel="Search question bank" />
          <Text style={styles.filterLabel}>EXAM CATEGORY</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>{exams.map((item) => <Chip key={item} label={item} active={exam === item} onPress={() => setExam(item)} />)}</ScrollView>
          <Text style={styles.filterLabel}>QUESTION STATUS</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipScroll}>{statuses.map((item) => <Chip key={item} label={item} active={status === item} onPress={() => setStatus(item)} />)}</ScrollView>
          <View style={styles.listHeader}><Text style={styles.listHeaderText}>QUESTION / EXAM / STATUS</Text><Text style={styles.listHeaderCount}>{filtered.length} shown</Text></View>
          {visibleQuestions.map((item, index) => (
            <View key={item.id} style={styles.questionCard}>
              <View style={styles.questionTopline}><Text style={styles.questionNumber}>QUESTION {String((page - 1) * pageSize + index + 1).padStart(2, "0")}</Text><View style={[styles.statusBadge, item.status === "Active" ? styles.activeBadge : styles.draftBadge]}><View style={[styles.statusDot, item.status === "Active" ? styles.activeDot : styles.draftDot]}/><Text style={[styles.statusText, item.status === "Active" ? styles.activeText : styles.draftText]}>{item.status}</Text></View></View>
              <Text style={styles.questionText}>{item.text}</Text>
              <View style={styles.questionMeta}>
                <View style={styles.metaGroup}><View style={[styles.examBadge, item.exam === "NEET" ? styles.examNeet : item.exam === "CET" ? styles.examCet : item.exam === "FMGE" ? styles.examFmge : styles.examJee]}><Text style={[styles.examText, item.exam === "NEET" ? styles.examNeetText : item.exam === "CET" ? styles.examCetText : item.exam === "FMGE" ? styles.examFmgeText : styles.examJeeText]}>{item.exam}</Text></View><Text style={styles.subjectText}>{item.subject}</Text></View>
                <View style={styles.metaGroup}><Text style={styles.metaText}>Answer</Text><Text style={styles.metaStrong}>{item.answer}</Text></View>
                <View style={styles.metaGroup}><Text style={styles.metaText}>Marks</Text><Text style={styles.metaStrong}>{item.marks}</Text></View>
                <View style={styles.metaGroup}><Text style={styles.metaText}>Difficulty</Text><Text style={styles.metaStrong}>{item.difficulty}</Text></View>
              </View>
              <View style={styles.questionActions}><TouchableOpacity style={[styles.actionButton, styles.viewAction]} accessibilityLabel="Preview question" onPress={() => setPreviewQuestion(item)}><Text style={[styles.actionText, styles.viewText]}>View</Text></TouchableOpacity><TouchableOpacity style={[styles.actionButton, styles.editAction]} accessibilityLabel="Edit question" onPress={() => openEditor(item)}><Text style={[styles.actionText, styles.editText]}>Edit</Text></TouchableOpacity><TouchableOpacity style={[styles.actionButton, styles.deleteAction]} accessibilityLabel="Delete question" onPress={() => deleteQuestion(item)}><Text style={[styles.actionText, styles.deleteText]}>Delete</Text></TouchableOpacity></View>
            </View>
          ))}
          {filtered.length === 0 && <View style={styles.emptyState}><Text style={styles.emptyIcon}></Text><Text style={styles.emptyTitle}>No questions found</Text><Text style={styles.emptyText}>Try another search or filter.</Text><TouchableOpacity onPress={() => { setQuery(""); setExam("All exams"); setStatus("All status"); }}><Text style={styles.clearFilters}>Clear filters</Text></TouchableOpacity></View>}
          <View style={styles.listFooter}><Text style={styles.listFooterText}>Showing {firstVisible}-{lastVisible} of {filtered.length}</Text><View style={styles.pagination}><TouchableOpacity accessibilityRole="button" accessibilityLabel="Previous page" disabled={page === 1} onPress={() => setPage((current) => Math.max(1, current - 1))} style={[styles.pageButton, page === 1 && styles.pageButtonDisabled]}><Text style={[styles.pageButtonText, page === 1 && styles.pageButtonTextDisabled]}>Previous</Text></TouchableOpacity>{Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => <TouchableOpacity key={pageNumber} accessibilityRole="button" accessibilityLabel={`Page ${pageNumber}`} accessibilityState={{ selected: pageNumber === page }} onPress={() => setPage(pageNumber)} style={[styles.pageButton, pageNumber === page && styles.pagePill]}><Text style={[styles.pageButtonText, pageNumber === page && styles.pageButtonTextActive]}>{pageNumber}</Text></TouchableOpacity>)}<TouchableOpacity accessibilityRole="button" accessibilityLabel="Next page" disabled={page === pageCount} onPress={() => setPage((current) => Math.min(pageCount, current + 1))} style={[styles.pageButton, page === pageCount && styles.pageButtonDisabled]}><Text style={[styles.pageButtonText, page === pageCount && styles.pageButtonTextDisabled]}>Next </Text></TouchableOpacity></View></View>
        </View>
        <Text style={styles.footerText}>OK  All changes are saved locally</Text>
      </ScrollView>

      {toast ? <View style={styles.toast}><Text style={styles.toastCheck}>OK</Text><Text style={styles.toastText}>{toast}</Text></View> : null}
      <Modal visible={!!previewQuestion} transparent animationType="fade" onRequestClose={() => setPreviewQuestion(null)}><View style={styles.dialogBackdrop}><View style={styles.previewDialog}><View style={styles.modalHeader}><View><Text style={styles.modalKicker}>QUESTION PREVIEW</Text><Text style={styles.modalTitle}>{previewQuestion?.exam} · {previewQuestion?.subject}</Text></View><TouchableOpacity style={styles.closeButton} accessibilityLabel="Close preview" onPress={() => setPreviewQuestion(null)}><Text style={styles.closeButtonText}>×</Text></TouchableOpacity></View><Text style={styles.previewQuestionText}>{previewQuestion?.text}</Text><View style={styles.previewMeta}><Text style={styles.previewMetaText}>Correct answer <Text style={styles.metaStrong}>{previewQuestion?.answer}</Text></Text><Text style={styles.previewMetaText}>Marks <Text style={styles.metaStrong}>{previewQuestion?.marks}</Text></Text><Text style={styles.previewMetaText}>Difficulty <Text style={styles.metaStrong}>{previewQuestion?.difficulty}</Text></Text></View><View style={styles.dialogActions}><TouchableOpacity style={styles.cancelButton} onPress={() => setPreviewQuestion(null)}><Text style={styles.cancelText}>Close preview</Text></TouchableOpacity><TouchableOpacity style={styles.primaryButton} onPress={() => { const question = previewQuestion; setPreviewQuestion(null); if (question) openEditor(question); }}><Text style={styles.primaryButtonText}>Edit question</Text></TouchableOpacity></View></View></View></Modal>
      <Modal visible={!!deleteCandidate} transparent animationType="fade" onRequestClose={() => setDeleteCandidate(null)}><View style={styles.dialogBackdrop}><View style={styles.confirmDialog}><View style={styles.confirmIcon}><Text style={styles.confirmMark}>!</Text></View><View style={styles.confirmCopy}><Text style={styles.confirmTitle}>Delete question?</Text><Text style={styles.confirmMessage}>“{deleteCandidate?.text}” will be removed from your question bank. This action can’t be undone.</Text></View><View style={styles.confirmActions}><TouchableOpacity style={styles.cancelButton} onPress={() => setDeleteCandidate(null)}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity><TouchableOpacity style={styles.deleteConfirmButton} onPress={confirmDeleteQuestion}><Text style={styles.deleteConfirmText}>Delete question</Text></TouchableOpacity></View></View></View></Modal>
      <QuestionEditor visible={editorVisible} question={editing} onClose={() => setEditorVisible(false)} onSave={saveQuestion} />
    </SafeAreaView>
  );
}









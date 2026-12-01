import React, { useMemo, useState } from "react";
import AdminMobileNavigation, { type AdminPage } from "../../components/AdminMobileNavigation";
import {
  Alert,
  Modal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  StatusBar as NativeStatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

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

const palette = {
  navy: "#07152D",
  purple: "#6957FF",
  bg: "#F7F8FF",
  ink: "#102344",
  muted: "#71809A",
  border: "#E4E8F1",
  white: "#ffffff",
};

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
  const [questions, setQuestions] = useState(seedQuestions);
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
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.topBar}>
        <View style={styles.brandMark}><Text style={styles.brandMarkText}>E</Text></View>
        <View style={styles.brandWords}><Text style={styles.brandName}>EXAM<Text style={styles.brandNameAccent}>HUB</Text></Text><Text style={styles.brandCaption}>ADMIN WORKSPACE</Text></View>
        <View style={styles.avatar}><Text style={styles.avatarText}>A</Text></View>
      </View>
      <AdminMobileNavigation activePage="Questions" onNavigate={onNavigate} />

      <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled">
        <View style={styles.pageHeading}>
          <View style={styles.headingText}><Text style={styles.kicker}>ADMIN PANEL / CONTENT</Text><View style={styles.titleLine}><Text style={styles.pageTitle}>Questions</Text><Text style={styles.titleCount}>{questions.length}</Text></View><Text style={styles.pageSubtitle}>Manage your question bank and exam content.</Text></View>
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

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: palette.bg },
  topBar: { minHeight: 70, paddingTop: Platform.OS === "android" ? NativeStatusBar.currentHeight ?? 0 : 0, paddingBottom: 8, paddingHorizontal: 16, flexDirection: "row", alignItems: "center", backgroundColor: palette.navy, gap: 10 },
  brandMark: { width: 42, height: 42, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: palette.purple },
  brandMarkText: { color: "#fff", fontSize: 20, fontWeight: "800" },
  brandWords: { marginRight: 4 },
  brandName: { color: "#fff", fontSize: 14, fontWeight: "800" },
  brandNameAccent: { color: "#9B7BFF" },
  brandCaption: { marginTop: 2, color: "#9aabc9", fontSize: 8, letterSpacing: 1.1 },
  headerSearch: { height: 40, flex: 1, minWidth: 0, marginLeft: 3, paddingHorizontal: 10, flexDirection: "row", alignItems: "center", gap: 8, borderWidth: 1, borderColor: "#26375C", borderRadius: 11, backgroundColor: "#142544" },
  searchIcon: { width: 17, height: 17, position: "relative" },
  searchLens: { width: 11, height: 11, borderWidth: 1.7, borderColor: "#AAB7CF", borderRadius: 6 },
  searchHandle: { position: "absolute", left: 10, top: 10, width: 6, height: 1.7, borderRadius: 1, backgroundColor: "#AAB7CF", transform: [{ rotate: "45deg" }] },
  headerSearchInput: { flex: 1, minWidth: 0, paddingVertical: 0, color: "#fff", fontSize: 12 },
  avatar: { width: 33, height: 33, marginLeft: 2, alignItems: "center", justifyContent: "center", borderRadius: 18, backgroundColor: "#6957FF" },
  avatarText: { color: "#fff", fontWeight: "700", fontSize: 12 },
  screen: { flex: 1 },
  screenContent: { width: "100%", maxWidth: 900, alignSelf: "center", padding: 16, paddingBottom: 32 },
  pageHeading: { marginBottom: 17, flexDirection: "column", alignItems: "flex-start", gap: 12 },
  headingText: { width: "100%" },
  kicker: { marginBottom: 5, color: "#6957ff", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  titleLine: { flexDirection: "row", alignItems: "center", gap: 9 },
  pageTitle: { color: palette.ink, fontSize: 27, fontWeight: "800", letterSpacing: -0.6 },
  titleCount: { overflow: "hidden", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, color: "#5D4BD8", backgroundColor: "#efedff", fontSize: 12, fontWeight: "700" },
  pageSubtitle: { marginTop: 5, color: palette.muted, fontSize: 13, lineHeight: 19 },
  addButton: { minHeight: 44, alignSelf: "flex-start", paddingHorizontal: 16, flexDirection: "row", alignItems: "center", gap: 7, borderRadius: 9, backgroundColor: palette.purple },
  addButtonBlue: { backgroundColor: "#2563eb" },
  addButtonPlus: { color: "#fff", fontSize: 21, lineHeight: 24 },
  addButtonText: { color: "#fff", fontSize: 13, fontWeight: "700" },
  statsRow: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginBottom: 16 },
  statCard: { width: "100%", minHeight: 82, paddingHorizontal: 14, paddingVertical: 12, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderRadius: 13, elevation: 2 },
  statCardPurple: { borderColor: "#d7e4fb", backgroundColor: "#eff5ff" },
  statCardSelected: { borderColor: "#a9c4f5", borderWidth: 1.5 },
  statCardGreen: { borderColor: "#d3eee4", backgroundColor: "#e5f7ef" },
  statCardAmber: { borderColor: "#f6e4cc", backgroundColor: "#fff2e3" },
  statIcon: { width: 40, height: 40, alignItems: "center", justifyContent: "center", borderRadius: 10 },
  statIconPurple: { backgroundColor: "#ffffffc9" }, statIconGreen: { backgroundColor: "#ffffffc9" }, statIconAmber: { backgroundColor: "#ffffffc9" },
  statGlyph: { color: "#6958e8", fontSize: 19, fontWeight: "700" },
  statBody: { flex: 1 },
  statLabel: { color: "#768196", fontSize: 12 },
  statValue: { marginTop: 1, color: palette.ink, fontSize: 25, fontWeight: "800", letterSpacing: -0.4 },
  statFoot: { marginTop: 2, color: "#738097", fontSize: 11 },
  trend: { color: "#1da881", fontWeight: "700" },
  bankCard: { padding: 14, borderWidth: 1, borderColor: "#e1e7f0", borderRadius: 15, backgroundColor: "#fff", elevation: 2 },
  bankSearch: { minHeight: 45, marginTop: 10, marginBottom: 4, paddingHorizontal: 12, borderWidth: 1, borderColor: "#e0e7f1", borderRadius: 9, color: palette.ink, backgroundColor: "#fff", fontSize: 13 },
  bankHeading: { marginBottom: 13, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  bankTitleLine: { flexDirection: "row", alignItems: "center", gap: 8 },
  purpleBar: { width: 4, height: 16, borderRadius: 4, backgroundColor: palette.purple },
  bankTitle: { color: "#1a2740", fontSize: 17, fontWeight: "800" },
  bankSubtitle: { marginTop: 4, marginLeft: 12, color: "#71809A", fontSize: 12 },
  resultCount: { paddingHorizontal: 8, paddingVertical: 5, overflow: "hidden", borderRadius: 6, color: "#6659bf", backgroundColor: "#f4f2ff", fontSize: 9, fontWeight: "600" },
  filterLabel: { marginTop: 9, marginBottom: 8, color: "#65738a", fontSize: 11, fontWeight: "800", letterSpacing: 0.8 },
  chipScroll: { paddingBottom: 6, gap: 6 },
  filterChip: { minHeight: 40, paddingHorizontal: 14, paddingVertical: 9, justifyContent: "center", borderWidth: 1, borderColor: "#e2e6ee", borderRadius: 9, backgroundColor: "#fff" },
  filterChipActive: { borderColor: "#6957FF", backgroundColor: "#6957FF" },
  filterChipText: { color: "#647189", fontSize: 12, fontWeight: "600" },
  filterChipTextActive: { color: "#fff" },
  listHeader: { minHeight: 40, marginTop: 5, marginBottom: 2, paddingHorizontal: 11, flexDirection: "row", alignItems: "center", justifyContent: "space-between", borderWidth: 1, borderColor: "#e6e1fa", borderRadius: 9, backgroundColor: "#f2efff" },
  listHeaderText: { color: "#514b77", fontSize: 11, fontWeight: "800", letterSpacing: 0.6 },
  listHeaderCount: { color: "#7c879a", fontSize: 11 },
  questionCard: { marginTop: 10, padding: 15, borderWidth: 1, borderColor: "#e7ebf3", borderRadius: 14, backgroundColor: "#fff", elevation: 2 },
  questionTopline: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  questionNumber: { color: "#718096", fontSize: 11, fontWeight: "800", letterSpacing: 0.6 },
  statusBadge: { paddingHorizontal: 7, paddingVertical: 4, flexDirection: "row", alignItems: "center", gap: 5, borderRadius: 12 },
  activeBadge: { backgroundColor: "#e8f5ee" }, draftBadge: { backgroundColor: "#fbf2e4" },
  statusDot: { width: 5, height: 5, borderRadius: 4 }, activeDot: { backgroundColor: "#48a47f" }, draftDot: { backgroundColor: "#d8a451" },
  statusText: { fontSize: 11, fontWeight: "700" }, activeText: { color: "#08785f" }, draftText: { color: "#8a641e" },
  questionText: { marginTop: 10, color: "#24314c", fontSize: 16, fontWeight: "600", lineHeight: 23 },
  questionMeta: { marginTop: 12, flexDirection: "row", alignItems: "stretch", flexWrap: "wrap", gap: 8 },
  metaGroup: { minHeight: 42, paddingHorizontal: 10, paddingVertical: 6, justifyContent: "center", gap: 2, borderWidth: 1, borderColor: "#edf0f6", borderRadius: 8, backgroundColor: "#fafbfe" },
  examBadge: { paddingHorizontal: 7, paddingVertical: 4, borderRadius: 5 }, examJee: { backgroundColor: "#efedff" }, examNeet: { backgroundColor: "#e5f7f2" }, examCet: { backgroundColor: "#f8edfc" }, examFmge: { backgroundColor: "#fff4e1" },
  examText: { fontSize: 10, fontWeight: "800" }, examJeeText: { color: "#5946F0" }, examNeetText: { color: "#148b72" }, examCetText: { color: "#a04cbd" }, examFmgeText: { color: "#b3781e" },
  subjectText: { color: "#627087", fontSize: 13 },
  metaText: { color: "#58677e", fontSize: 11 }, metaStrong: { color: "#3f4e66", fontSize: 12, fontWeight: "800" },
  questionActions: { marginTop: 11, paddingTop: 9, flexDirection: "row", justifyContent: "center", gap: 8, borderTopWidth: 1, borderTopColor: "#f0f1f5" },
  actionButton: { flex: 1, minWidth: 0, minHeight: 40, paddingHorizontal: 6, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#e7eaf0", borderRadius: 9, backgroundColor: "#fff" },
  viewAction: { borderColor: "#e1e6ff", backgroundColor: "#f0f2ff" }, editAction: { borderColor: "#d9f0e8", backgroundColor: "#eaf8f3" },
  actionText: { color: "#5369d8", fontSize: 12, fontWeight: "700" }, viewText: { color: "#5369d8" }, editText: { color: "#16846f" },
  deleteAction: { borderColor: "#f5dfe2", backgroundColor: "#fff1f2" }, deleteText: { color: "#c74758" },
  dialogBackdrop: { flex: 1, justifyContent: "center", padding: 20, backgroundColor: "#07152db8" },
  previewDialog: { maxHeight: "90%", padding: 20, borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 18, backgroundColor: "#fff", elevation: 12 },
  previewQuestionText: { minHeight: 82, marginTop: 2, padding: 15, borderWidth: 1, borderColor: "#e3eaf4", borderLeftWidth: 3, borderLeftColor: "#6957ff", borderRadius: 10, color: "#33445f", backgroundColor: "#f8faff", fontSize: 15, lineHeight: 23, overflow: "hidden" },
  previewMeta: { marginTop: 12, flexDirection: "row", flexWrap: "wrap", gap: 7 },
  previewMetaText: { paddingHorizontal: 10, paddingVertical: 9, borderWidth: 1, borderColor: "#e2e8f0", borderRadius: 8, color: "#64748b", fontSize: 11 },
  dialogActions: { marginTop: 15, paddingTop: 13, flexDirection: "row", justifyContent: "center", flexWrap: "wrap", gap: 8, borderTopWidth: 1, borderTopColor: "#edf1f5" },
  confirmDialog: { width: "100%", maxWidth: 470, alignSelf: "center", padding: 20, flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", gap: 13, borderWidth: 1, borderColor: "#e5eaf2", borderRadius: 17, backgroundColor: "#fff", elevation: 12 },
  confirmIcon: { width: 42, height: 42, alignItems: "center", justifyContent: "center", borderRadius: 13, backgroundColor: "#fff0f1" },
  confirmMark: { color: "#d83b4c", fontSize: 22, fontWeight: "800" },
  confirmCopy: { flex: 1, minWidth: 180 },
  confirmTitle: { color: palette.ink, fontSize: 18, fontWeight: "800" },
  confirmMessage: { marginTop: 6, color: palette.muted, fontSize: 13, lineHeight: 19 },
  confirmActions: { width: "100%", marginTop: 5, paddingTop: 14, flexDirection: "row", justifyContent: "flex-end", gap: 8, borderTopWidth: 1, borderTopColor: "#edf1f5" },
  deleteConfirmButton: { minHeight: 42, paddingHorizontal: 15, alignItems: "center", justifyContent: "center", borderRadius: 9, backgroundColor: "#c83d50" },
  deleteConfirmText: { color: "#fff", fontSize: 12, fontWeight: "700" },
  emptyState: { alignItems: "center", paddingVertical: 30 }, emptyIcon: { color: "#8e82ef", fontSize: 28 }, emptyTitle: { marginTop: 5, color: palette.ink, fontSize: 12, fontWeight: "700" }, emptyText: { marginTop: 4, color: palette.muted, fontSize: 9 }, clearFilters: { marginTop: 9, color: palette.purple, fontSize: 10, fontWeight: "700" },
  listFooter: { minHeight: 54, marginTop: 9, paddingTop: 9, flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 10, borderTopWidth: 1, borderTopColor: "#edf0f4" },
  listFooterText: { color: "#7c879a", fontSize: 11 },
  pagination: { maxWidth: "100%", flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "flex-end", gap: 6 },
  pageButton: { minWidth: 42, minHeight: 42, paddingHorizontal: 11, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#e0e3ed", borderRadius: 10, backgroundColor: "#fff" },
  pageButtonText: { color: "#596781", fontSize: 12, fontWeight: "600" },
  pageButtonTextActive: { color: "#fff", fontWeight: "800" },
  pageButtonDisabled: { backgroundColor: "#f7f8fb" },
  pageButtonTextDisabled: { color: "#aeb6c4" },
  pagePill: { borderColor: palette.purple, backgroundColor: palette.purple },
  footerText: { marginTop: 13, color: "#8d9aab", fontSize: 8 },
  toast: { position: "absolute", right: 14, bottom: 18, left: 14, minHeight: 43, paddingHorizontal: 13, flexDirection: "row", alignItems: "center", gap: 9, borderRadius: 9, backgroundColor: palette.navy, elevation: 6 }, toastCheck: { color: "#5bdbad", fontWeight: "800" }, toastText: { color: "#fff", fontSize: 10, fontWeight: "600" },
  modalSafe: { flex: 1, backgroundColor: palette.bg }, modalContent: { padding: 20, paddingBottom: 34 }, modalHeader: { marginBottom: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center" }, modalKicker: { color: "#7464e4", fontSize: 9, fontWeight: "800", letterSpacing: 1 }, modalTitle: { marginTop: 5, color: palette.ink, fontSize: 20, fontWeight: "800" }, closeButton: { width: 34, height: 34, alignItems: "center", justifyContent: "center", borderRadius: 9, backgroundColor: "#eceef5" }, closeButtonText: { color: "#526078", fontSize: 22, lineHeight: 27 },
  inputLabel: { marginTop: 12, marginBottom: 6, color: "#52617a", fontSize: 12, fontWeight: "700" }, textInput: { minHeight: 44, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: "#dfe4ec", borderRadius: 9, color: palette.ink, backgroundColor: "#fff", fontSize: 13 }, questionInput: { minHeight: 92, textAlignVertical: "top" }, optionRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 }, modalActions: { marginTop: 22, flexDirection: "row", justifyContent: "center", gap: 8 }, cancelButton: { minHeight: 42, paddingHorizontal: 15, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "#dfe4ec", borderRadius: 9, backgroundColor: "#fff" }, cancelText: { color: "#465670", fontSize: 12, fontWeight: "600" }, primaryButton: { minHeight: 42, paddingHorizontal: 16, alignItems: "center", justifyContent: "center", borderRadius: 9, backgroundColor: palette.purple }, primaryButtonText: { color: "#fff", fontSize: 12, fontWeight: "700" },
});







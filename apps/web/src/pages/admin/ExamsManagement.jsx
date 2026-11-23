import { useEffect, useRef, useState } from "react";
import { BadgeCheck, BookOpen, PowerOff, Radio } from "lucide-react";
import ExamListPanel from "../../components/admin/ExamListPanel.jsx";
import ExamForm from "../../components/admin/ExamForm.jsx";
import StatsCard from "../../components/admin/StatsCard.jsx";
import { StatSkeletons } from "../../components/admin/Skeletons.jsx";
import usePolling from "../../hooks/usePolling.js";
import { useToast } from "../../context/ToastContext.jsx";
import { getExams, updateExam, createExam, deleteExam } from "../../services/examService.js";
import { examLabel, examPhase, withDefaults } from "../../utils/examTone.js";

const blankExam = () => ({
  id: "new",
  code: "",
  name: "",
  active: true,
  modes: [],
  availability: "always",
  startDate: "",
  endDate: "",
  duration: 0,
  totalMarks: 0,
  negativeMarking: 0,
});

// Keep the same object for unchanged exams so an open form is not reset by a refresh
const mergeList = (prev, next) => {
  if (JSON.stringify(prev) === JSON.stringify(next)) return prev;
  return next.map((n) => {
    const old = prev.find((p) => p.id === n.id);
    return old && JSON.stringify(old) === JSON.stringify(n) ? old : n;
  });
};

export default function ExamsManagement() {
  const toast = useToast();
  const [exams, setExams] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [draft, setDraft] = useState(null); // new exam that is not saved yet
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const busy = useRef(false); // true while saving/deleting: pauses auto-refresh
  const dirtyRef = useRef(false); // true while the form has unsaved changes
  const formRef = useRef(null);
  const listRef = useRef(null);

  const loadExams = async () => {
    if (busy.current) return;
    try {
      const list = await getExams();
      if (busy.current) return;
      setLoadError("");
      setExams((prev) => mergeList(prev, list));
    } catch {
      setLoadError("Could not load exams. Make sure the API is running (port 4000).");
    } finally {
      setLoading(false);
    }
  };

  // first load
  useEffect(() => {
    loadExams();
  }, []);

  // auto-refresh: picks up exams added/edited/deleted from the mobile app
  usePolling(loadExams, 4000);

  // select the first exam when nothing (or a deleted exam) is selected
  useEffect(() => {
    if (draft || exams.length === 0) return;
    if (!exams.some((e) => e.id === selectedId)) setSelectedId(exams[0].id);
  }, [exams, selectedId, draft]);

  const selected = draft ?? exams.find((e) => e.id === selectedId);

  const scrollTo = (ref) => {
    if (window.innerWidth <= 900) {
      setTimeout(() => ref.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }
  };

  // asks before leaving a form that has unsaved changes
  const confirmLeave = () =>
    !dirtyRef.current || window.confirm("You have unsaved changes. Leave without saving?");

  const handleSelect = (id) => {
    if (id === selectedId && !draft) return;
    if (!confirmLeave()) return;
    setDraft(null);
    setSelectedId(id);
    scrollTo(formRef);
  };

  // + Add Exam: open an empty form, nothing is added to the list yet
  const handleAdd = () => {
    if (!confirmLeave()) return;
    setDraft(blankExam());
    setSelectedId(null);
    scrollTo(formRef);
  };

  // copy an exam's settings into a new draft
  const handleDuplicate = (exam) => {
    if (!confirmLeave()) return;
    setDraft({ ...withDefaults(exam), id: "new", code: "", name: `${exam.name} (Copy)` });
    setSelectedId(null);
    scrollTo(formRef);
    toast("Duplicated. Edit the details and save.", { type: "info" });
  };

  const handleSave = async (data) => {
    busy.current = true;
    setSaving(true);
    try {
      if (data.id === "new") {
        const { id, ...payload } = data;
        const name = payload.name.trim();
        const created = await createExam({ ...payload, name, code: payload.code?.trim() || name });
        setExams((list) => [...list, created]); // appears after the last exam
        setDraft(null);
        setSelectedId(created.id);
        scrollTo(listRef);
        toast(`"${name}" added`);
      } else {
        const saved = await updateExam(data);
        setExams((list) => list.map((e) => (e.id === saved.id ? saved : e)));
        toast(`"${examLabel(saved)}" saved`);
      }
      setLoadError("");
    } catch {
      toast("Could not save. Make sure the API is running.", { type: "error" });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (draft) {
      setDraft(null);
      if (exams.length) setSelectedId(exams[0].id);
    }
  };

  const handleDelete = async (exam) => {
    busy.current = true;
    setSaving(true);
    const label = examLabel(exam);
    try {
      await deleteExam(exam.id);
      const rest = exams.filter((e) => e.id !== exam.id);
      setExams(rest);
      setDraft(null);
      setSelectedId(rest.length ? rest[0].id : null);
      scrollTo(listRef);
      toast(`"${label}" deleted`, {
        actionLabel: "Undo",
        onAction: async () => {
          try {
            const { id, ...fields } = exam;
            const restored = await createExam(fields); // comes back at the end of the list
            setExams((list) => [...list, restored]);
            setSelectedId(restored.id);
            toast(`"${label}" restored`, { type: "info" });
          } catch {
            toast("Could not restore the exam.", { type: "error" });
          }
        },
      });
    } catch {
      toast("Could not delete. Make sure the API is running.", { type: "error" });
    } finally {
      busy.current = false;
      setSaving(false);
    }
  };

  const total = exams.length;
  const active = exams.filter((e) => e.active).length;
  const liveNow = exams.filter((e) => e.active && examPhase(e).live).length;

  return (
    <>
      <div className="page-header page-header--banner">
        <div>
          <h1>Exams Management</h1>
          <p>Add, edit, and configure exams</p>
        </div>
        <button className="btn btn--primary" onClick={handleAdd}>+ Add Exam</button>
      </div>

      {/* stats */}
      {loading ? (
        <StatSkeletons />
      ) : (
        <div className="stats-grid">
          <StatsCard icon={BookOpen} tone="purple" label="Total Exams" value={total} />
          <StatsCard icon={BadgeCheck} tone="mint" label="Active" value={active} />
          <StatsCard icon={PowerOff} tone="peach" label="Inactive" value={total - active} />
          <StatsCard icon={Radio} tone="sky" label="Live now" value={liveNow} />
        </div>
      )}

      {loadError && <div className="load-error">{loadError}</div>}

      <div className="exams-grid">
        <div ref={listRef} style={{ scrollMarginTop: 90 }}>
          <ExamListPanel
            exams={exams}
            selectedId={selectedId}
            onSelect={handleSelect}
            loading={loading}
          />
        </div>
        <div ref={formRef} style={{ scrollMarginTop: 90 }}>
          <ExamForm
            key={selected ? selected.id : "none"}
            exam={selected}
            saving={saving}
            onSave={handleSave}
            onCancel={handleCancel}
            onDelete={handleDelete}
            onDuplicate={handleDuplicate}
            onDirtyChange={(d) => { dirtyRef.current = d; }}
          />
        </div>
      </div>
    </>
  );
}
const ACTIVITY_STORAGE_KEY = "examportal:activity:exam-views";

function readExamViewCounts() {
  try {
    const stored = window.localStorage.getItem(ACTIVITY_STORAGE_KEY);
    const counts = stored ? JSON.parse(stored) : {};
    return counts && typeof counts === "object" && !Array.isArray(counts)
      ? counts
      : {};
  } catch {
    return {};
  }
}

export async function recordExamView(_token, exam) {
  if (!exam) return { counts: readExamViewCounts() };

  const counts = readExamViewCounts();
  counts[exam] = (Number(counts[exam]) || 0) + 1;
  window.localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(counts));
  return { counts };
}

export async function getExamViewCounts(_token) {
  return { counts: readExamViewCounts() };
}

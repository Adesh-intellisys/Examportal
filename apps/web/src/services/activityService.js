import { apiRequest } from "./apiClient";

export const recordExamView = (token, exam) =>
  apiRequest("/activity/views", {
    method: "POST",
    token,
    body: { exam },
  });

export const getExamViewCounts = (token) =>
  apiRequest("/activity/exam-view-counts", { token });

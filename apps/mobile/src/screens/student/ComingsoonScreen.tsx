import React from "react";
import ScreenPlaceholder from "../../components/common/ScreenPlaceholder";

// Temporary screens for sections you have not built yet.
// Replace each one with a real screen file later.

export const JeeScreen = () => (
  <ScreenPlaceholder icon="🎓" title="JEE Preparation" description="Mock tests, practice and notes for JEE Main and Advanced." />
);

export const NeetScreen = () => (
  <ScreenPlaceholder icon="🩺" title="NEET Preparation" description="Biology, Physics and Chemistry preparation for NEET." />
);

export const CetScreen = () => (
  <ScreenPlaceholder icon="🏆" title="CET Preparation" description="State entrance preparation for PCM and PCB." />
);

export const FmgeScreen = () => (
  <ScreenPlaceholder icon="🩻" title="FMGE Preparation" description="Prepare for the Foreign Medical Graduate Examination." />
);

export const SubjectTestsScreen = () => (
  <ScreenPlaceholder icon="📘" title="Subject Tests" description="Practise chapter-wise and subject-wise tests." />
);

export const MockTestsScreen = () => (
  <ScreenPlaceholder icon="📝" title="Mock Tests" description="Full-length mock tests that feel like the real exam." />
);

export const PracticeScreen = () => (
  <ScreenPlaceholder icon="❓" title="Practice Questions" description="Solve topic-wise questions and track your accuracy." />
);

export const OnlineExamScreen = () => (
  <ScreenPlaceholder icon="💻" title="Online Exam" description="Take your scheduled exam online." />
);

export const HistoryScreen = () => (
  <ScreenPlaceholder icon="🕒" title="History" description="See all the tests you have attempted." />
);

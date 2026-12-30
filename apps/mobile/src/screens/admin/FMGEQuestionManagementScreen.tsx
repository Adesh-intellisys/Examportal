import React from 'react';
import AdminManagementScreen from './AdminManagementScreen';
export default function FMGEQuestionManagementScreen() { return <AdminManagementScreen config={{ title: 'FMGE questions', category: 'FMGE', description: 'Review and organize questions in the FMGE question bank.', addLabel: 'Add question', details: 'Question bank by subject.', initialItems: ['Anatomy · 240 questions', 'Medicine · 520 questions', 'Pathology · 190 questions'] }} />; }

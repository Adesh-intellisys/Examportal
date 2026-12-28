import React from 'react';
import AdminManagementScreen from './AdminManagementScreen';
export default function FreeExamPolicyScreen() { return <AdminManagementScreen config={{ title: 'Free exam policy', category: 'Exam access', description: 'Manage free access rules and trial exam availability.', addLabel: 'Add rule', details: 'Current free exam access rules.', initialItems: ['One free mock test per new account', 'Question preview enabled', 'Trial access valid for 7 days'] }} />; }

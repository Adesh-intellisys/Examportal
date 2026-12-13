export const navigationItems = [
  { label: "Dashboard", icon: "⌂", path: "/student/dashboard" },
  { label: "Profile", icon: "◉", path: "/student/profile" },
  { label: "My Exams", icon: "▣", path: "/student/exam-selection" },
  { label: "Preparation", icon: "◫", path: "/student/subject-tests" },
  { label: "Mock Tests", icon: "▤", path: "/student/mock-tests" },
  { label: "Practice Questions", icon: "?", path: "/student/practice" },
  { label: "Results", icon: "▥", path: "/student/results" },
  { label: "History", icon: "◷", path: "/student/history" },
  { label: "Bookmarks", icon: "◆", path: "/student/bookmarks" },
  { label: "Settings", icon: "⚙", path: "/student/settings" },
];

export const allNavigationItems = navigationItems;

// kept so older imports don't break
export const navigationGroups = [{ title: "Menu", items: navigationItems }];

export const bottomNavItems = [
  { label: "Home", icon: "🏠", path: "/student/dashboard" },
  { label: "Mock Tests", icon: "📝", path: "/student/mock-tests" },
  { label: "Results", icon: "📊", path: "/student/results" },
  { label: "Profile", icon: "👤", path: "/student/profile" },
];

export const sampleNotifications = [
  { id: 1, icon: "📝", title: "Mock Test 01", text: "JEE Main Mock Test starts on 15 Oct.", time: "2 hours ago" },
  { id: 2, icon: "🏆", title: "New result", text: "Your last test result is ready.", time: "Yesterday" },
  { id: 3, icon: "👑", title: "Premium plan", text: "Your plan is valid till 15 Nov 2026.", time: "2 days ago" },
];
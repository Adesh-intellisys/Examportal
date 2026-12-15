
import React, { useEffect, useMemo, useState } from "react";
import { NavLink, useNavigate, useParams } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { getExamViewCounts, recordExamView } from "../../services/activityService";
import "../../styles/BookmarkPage.css";

const initialBookmarks = [
  { id: 1, type: "EXAM INFORMATION", title: "NEET Exam Overview", exam: "NEET", date: "Oct 04, 2026", description: "An introduction to the NEET exam and its format." },
  { id: 2, type: "IMPORTANT DATES", title: "JEE Main Important Dates", exam: "JEE", date: "Oct 05, 2026", description: "A quick reference for key JEE Main dates." },
  { id: 3, type: "CANDIDATE GUIDE", title: "CET Candidate Information", exam: "CET", date: "Oct 06, 2026", description: "Useful instructions and information for CET candidates." },
  { id: 4, type: "APPLICATION INFORMATION", title: "NEET Application Portal", exam: "NEET", date: "Sep 24, 2026", description: "Application resources and portal information for NEET." },
  { id: 5, type: "EXAM INFORMATION", title: "JEE Exam City Information", exam: "JEE", date: "Sep 22, 2026", description: "Information to help candidates review exam city details." },
  { id: 6, type: "EXAM INFORMATION", title: "CET Admit Card Guide", exam: "CET", date: "Sep 18, 2026", description: "A guide to finding and understanding your CET admit card." },
  { id: 7, type: "IMPORTANT DATES", title: "NEET Counselling Schedule", exam: "NEET", date: "Sep 14, 2026", description: "A saved reference for NEET counselling dates." },
  { id: 8, type: "CANDIDATE GUIDE", title: "JEE Preparation Resources", exam: "JEE", date: "Sep 10, 2026", description: "Study guidance and preparation resources for JEE." },
  { id: 9, type: "EXAM INFORMATION", title: "CET Exam Pattern", exam: "CET", date: "Sep 08, 2026", description: "An overview of the CET exam structure and format." },
  { id: 10, type: "APPLICATION INFORMATION", title: "NEET Correction Window", exam: "NEET", date: "Sep 02, 2026", description: "Notes about reviewing and correcting NEET application details." },
  { id: 11, type: "IMPORTANT DATES", title: "JEE Registration Timeline", exam: "JEE", date: "Aug 28, 2026", description: "A timeline reference for JEE registration." },
  { id: 12, type: "CANDIDATE GUIDE", title: "CET Application Guide", exam: "CET", date: "Aug 21, 2026", description: "Guidance for preparing and submitting a CET application." },
  { id: 13, type: "EXAM INFORMATION", title: "FMGE OVERVIEW", exam: "FMGE", date: "Oct 07, 2026", description: "An introduction to the FMGE exam and its format." },
  { id: 14, type: "IMPORTANT DATES", title: "FMGE Exam Schedule", exam: "FMGE", date: "Oct 08, 2026", description: "A quick reference for key dates in the FMGE schedule." },
  { id: 15, type: "CANDIDATE GUIDE", title: "FMGE Candidate Guide", exam: "FMGE", date: "Oct 09, 2026", description: "Useful guidance and information for FMGE candidates." },
  { id: 16, type: "EXAM INFORMATION", title: "FMGE Exam Pattern", exam: "FMGE", date: "Oct 10, 2026", description: "An overview of the FMGE exam structure and format." },
];

const initialNotes = [
  {
    title: "NEET Important Dates",
    exam: "NEET",
    section: "Dates",
    category: "Planning",
    detail: "Keep registration, admit-card, and counselling milestones easy to review.",
    updated: "2 hours ago",
    reminders: [
      "Check the latest dates in the official exam bulletin.",
      "Keep application documents together before registration.",
      "Review counselling updates when results are announced.",
    ],
  },
  {
    title: "JEE formula notes",
    exam: "JEE",
    section: "Notes",
    category: "Revision",
    detail: "A focused reference list for formulas to revisit during practice.",
    updated: "1 day ago",
    reminders: [
      "Group formulas by topic for faster revision.",
      "Write down units and common conditions alongside each formula.",
      "Revisit difficult formulas after timed question sets.",
    ],
  },
  {
    title: "CET important topics",
    exam: "CET",
    section: "Topics",
    category: "Study plan",
    detail: "Prioritize key topics and leave time to review mistakes from practice.",
    updated: "2 days ago",
    reminders: [
      "Split revision into short, manageable study blocks.",
      "Mark topics that need another practice session.",
      "Review incorrect answers before the next mock test.",
    ],
  },
  {
    title: "FMGE weekly review",
    exam: "FMGE",
    section: "Notes",
    category: "Revision",
    detail: "Reserve a weekly session to revisit difficult concepts and practice questions.",
    updated: "3 days ago",
    reminders: [
      "Choose one challenging subject for focused review.",
      "Track recurring mistakes in a short list.",
      "Finish with a timed set of practice questions.",
    ],
  },
  {
    title: "Mock test review",
    exam: "JEE",
    section: "Topics",
    category: "Practice",
    detail: "Turn each mock test into a clear plan for the next study session.",
    updated: "4 days ago",
    reminders: [
      "Separate concept gaps from avoidable errors.",
      "Rework missed questions without looking at the solution first.",
      "Choose two topics to strengthen before the next mock.",
    ],
  },
  {
    title: "Application document checklist",
    exam: "NEET",
    section: "Guides & Resources",
    category: "Planning",
    detail: "Keep application details and supporting documents organized in advance.",
    updated: "1 week ago",
    reminders: [
      "Use the official application instructions as the source of truth.",
      "Check that uploaded files meet the requested format.",
      "Save a copy of the completed application for reference.",
    ],
  },
];

const exams = ["NEET", "JEE", "CET", "FMGE"];
const collectionDescriptions = {
  NEET: "Exam information, application guidance, and important dates.",
  JEE: "Preparation references, registration timelines, and exam updates.",
  CET: "Candidate guidance, application help, and exam references.",
  FMGE: "Exam schedules, candidate guides, and revision resources.",
};
const categories = [
  "EXAM INFORMATION",
  "IMPORTANT DATES",
  "CANDIDATE GUIDE",
  "APPLICATION INFORMATION",
];
const bookmarkDisplayOrder = [1, 2, 3, 13, 14, 15, 4, 5, 6, 7, 8, 9, 10, 11, 12, 16];

const examClass = (exam) => `exam-tag exam-${exam.toLowerCase()}`;

function DocumentIcon({ exam }) {
  return (
    <div className={`document-icon document-icon-${exam.toLowerCase()}`} aria-hidden="true">
      <svg viewBox="0 0 24 28" fill="none">
        <path d="M5 2.75h9l5 5v17.5H5a1 1 0 0 1-1-1v-20a1.5 1.5 0 0 1 1-1.5Z" />
        <path d="M14 3v5h5M8 13h8M8 17h8M8 21h5" />
      </svg>
    </div>
  );
}

function BookmarkPageIcon({ kind, compact = false }) {
  const iconClass = compact ? "dashboard-section-icon" : "bookmark-page-icon";
  const iconKind = compact && kind === "recently-viewed" ? "recent" : kind;

  return (
    <span className={`${iconClass} ${iconClass}-${iconKind}`} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        {kind === "collections" ? (
          <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h5l2 2h8A1.5 1.5 0 0 1 21 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5v-10Z" />
        ) : kind === "recently-viewed" ? (
          <>
            <circle cx="12" cy="12" r="8.25" />
            <path d="M12 7v5l3.25 2" />
          </>
        ) : (
          <>
            <path d="M6.75 3.75h7.5l4.5 4.5v12h-12a.75.75 0 0 1-.75-.75V4.5a.75.75 0 0 1 .75-.75Z" />
            <path d="M14.25 3.75v4.5h4.5M9 12h6M9 15h6" />
          </>
        )}
      </svg>
    </span>
  );
}

function CollectionCover() {
  return (
    <svg
      className="collection-cover-illustration"
      viewBox="0 0 320 210"
      role="img"
      aria-labelledby="collection-cover-title"
    >
      <title id="collection-cover-title">Illustration of organized study collections</title>
      <defs>
        <linearGradient id="collection-cover-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1efff" />
          <stop offset="1" stopColor="#e5f4ff" />
        </linearGradient>
        <linearGradient id="collection-cover-folder" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8174ff" />
          <stop offset="1" stopColor="#5948df" />
        </linearGradient>
      </defs>
      <rect width="320" height="210" rx="18" fill="url(#collection-cover-bg)" />
      <circle cx="266" cy="42" r="20" fill="#fff" opacity=".65" />
      <circle cx="45" cy="170" r="28" fill="#fff" opacity=".5" />
      <rect x="70" y="46" width="170" height="112" rx="13" fill="#fff" opacity=".82" />
      <rect x="87" y="62" width="53" height="13" rx="6.5" fill="#e9e6ff" />
      <rect x="87" y="84" width="134" height="5" rx="2.5" fill="#e8ebf4" />
      <rect x="87" y="97" width="105" height="5" rx="2.5" fill="#e8ebf4" />
      <rect x="87" y="121" width="64" height="24" rx="7" fill="#edf8ff" />
      <rect x="158" y="121" width="64" height="24" rx="7" fill="#effbf6" />
      <path d="M124 108h76l13 12v48a8 8 0 0 1-8 8h-89a8 8 0 0 1-8-8v-52a8 8 0 0 1 8-8h16Z" fill="url(#collection-cover-folder)" />
      <path d="M108 125a8 8 0 0 1 8-8h90a8 8 0 0 1 8 8v42a8 8 0 0 1-8 8h-90a8 8 0 0 1-8-8v-42Z" fill="#a69cff" />
      <path d="M105 132a8 8 0 0 1 8-8h94a8 8 0 0 1 8 8v35a8 8 0 0 1-8 8h-94a8 8 0 0 1-8-8v-35Z" fill="url(#collection-cover-folder)" />
      <rect x="128" y="138" width="54" height="5" rx="2.5" fill="#fff" opacity=".85" />
      <rect x="128" y="150" width="35" height="5" rx="2.5" fill="#fff" opacity=".6" />
      <path d="m248 83 4 9 9 4-9 4-4 9-4-9-9-4 9-4 4-9Z" fill="#f3a83b" />
      <circle cx="72" cy="74" r="5" fill="#38b88a" />
    </svg>
  );
}

function DashboardPopupCover({ kind }) {
  const isNotes = kind === "notes";
  const titleId = `${kind}-popup-cover-title`;

  return (
    <svg
      className="collection-cover-illustration"
      viewBox="0 0 320 210"
      role="img"
      aria-labelledby={titleId}
    >
      <title id={titleId}>
        {isNotes ? "Illustration of study notes" : "Illustration of recently viewed study resources"}
      </title>
      <defs>
        <linearGradient id={`${kind}-popup-cover-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={isNotes ? "#f8f0ff" : "#eef6ff"} />
          <stop offset="1" stopColor={isNotes ? "#fff6ee" : "#f1efff"} />
        </linearGradient>
      </defs>
      <rect width="320" height="210" rx="18" fill={`url(#${kind}-popup-cover-bg)`} />
      <circle cx="264" cy="43" r="21" fill="#fff" opacity=".7" />
      <circle cx="54" cy="166" r="28" fill="#fff" opacity=".55" />
      {isNotes ? (
        <g>
          <rect x="91" y="34" width="137" height="145" rx="13" fill="#fff" />
          <rect x="112" y="57" width="54" height="9" rx="4.5" fill="#d8d1ff" />
          <rect x="112" y="81" width="93" height="5" rx="2.5" fill="#e7e9f2" />
          <rect x="112" y="96" width="79" height="5" rx="2.5" fill="#e7e9f2" />
          <rect x="112" y="119" width="8" height="8" rx="2" fill="#8070f2" />
          <rect x="128" y="121" width="76" height="5" rx="2.5" fill="#e7e9f2" />
          <rect x="112" y="138" width="8" height="8" rx="2" fill="#46b88c" />
          <rect x="128" y="140" width="62" height="5" rx="2.5" fill="#e7e9f2" />
          <path d="m219 55 12 12-47 47-17 5 5-17 47-47Z" fill="#f3a83b" />
          <path d="m174 102 10 10-17 7 7-17Z" fill="#5142dc" />
        </g>
      ) : (
        <g>
          <rect x="73" y="58" width="145" height="105" rx="12" fill="#fff" opacity=".8" />
          <rect x="91" y="77" width="47" height="10" rx="5" fill="#dfeaff" />
          <rect x="91" y="99" width="105" height="5" rx="2.5" fill="#e7e9f2" />
          <rect x="91" y="112" width="81" height="5" rx="2.5" fill="#e7e9f2" />
          <rect x="91" y="130" width="42" height="20" rx="6" fill="#e7f6ff" />
          <rect x="139" y="130" width="57" height="20" rx="6" fill="#f0eaff" />
          <circle cx="220" cy="130" r="34" fill="#6c5ce7" />
          <circle cx="220" cy="130" r="24" fill="#fff" />
          <path d="M220 114v17l12 7" fill="none" stroke="#6c5ce7" strokeWidth="4" strokeLinecap="round" />
          <circle cx="220" cy="130" r="3" fill="#6c5ce7" />
        </g>
      )}
      <path d="m258 88 4 9 9 4-9 4-4 9-4-9-9-4 9-4 4-9Z" fill="#f3a83b" />
    </svg>
  );
}

export default function BookmarkPage() {
  const [bookmarks, setBookmarks] = useState(initialBookmarks);
  const [exam, setExam] = useState("All Examinations");
  const [category, setCategory] = useState("All Categories");
  const [sortBy, setSortBy] = useState("Recently Added");
  const [search, setSearch] = useState("");
  const [recentIds, setRecentIds] = useState([2, 8, 12]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [customCollections, setCustomCollections] = useState([]);
  const [selectedCollection, setSelectedCollection] = useState("All Collections");
  const [isCreateCollectionOpen, setIsCreateCollectionOpen] = useState(false);
  const [collectionError, setCollectionError] = useState("");
  const [deleteReminder, setDeleteReminder] = useState(null);
  const [isCollectionsPopupOpen, setIsCollectionsPopupOpen] = useState(false);
  const [activeViewAllPopup, setActiveViewAllPopup] = useState(null);
  const [isAddResourceOpen, setIsAddResourceOpen] = useState(false);
  const [resourceError, setResourceError] = useState("");
  const [areNotesOpen, setAreNotesOpen] = useState(false);
  const [studentViewCounts, setStudentViewCounts] = useState(null);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");
  const [activityReload, setActivityReload] = useState(0);
  const [viewRecordError, setViewRecordError] = useState("");
  const {
    token,
    user,
    isLoading: isAuthLoading,
    authError,
    logout,
  } = useAuth();
  const navigate = useNavigate();
  const { resourceId } = useParams();
  const view = ["collections", "recently-viewed", "notes"].includes(resourceId)
    ? resourceId
    : null;
  const selectedResource = bookmarks.find(
    (item) => item.id === Number(resourceId),
  );

  const query = search.trim().toLowerCase();
  const visible = useMemo(() => {
    const filtered = bookmarks.filter((item) => {
      const matchesExam =
        exam === "All Examinations" || item.exam === exam;
      const matchesCategory =
        category === "All Categories" || item.type === category;
      const matchesCollection =
        selectedCollection === "All Collections" ||
        (item.collection || item.exam) === selectedCollection;
      const matchesSearch =
        !query ||
        `${item.title} ${item.type} ${item.exam} ${item.description}`
          .toLowerCase()
          .includes(query);

      return matchesExam && matchesCategory && matchesCollection && matchesSearch;
    });

    return filtered.sort((first, second) => {
      if (sortBy === "Title A-Z") return first.title.localeCompare(second.title);
      if (sortBy === "Exam") return first.exam.localeCompare(second.exam);
      const firstRank = bookmarkDisplayOrder.indexOf(first.id);
      const secondRank = bookmarkDisplayOrder.indexOf(second.id);
      if (firstRank < 0 && secondRank < 0) return second.id - first.id;
      if (firstRank < 0) return -1;
      if (secondRank < 0) return 1;
      return firstRank - secondRank;
    });
  }, [bookmarks, category, exam, query, selectedCollection, sortBy]);

  const recentlyViewed = recentIds
    .map((id) => bookmarks.find((item) => item.id === id))
    .filter(Boolean);
  const recentlyViewedByExam = exams
    .map((examName) => ({
      exam: examName,
      resources: recentlyViewed.filter((item) => item.exam === examName),
    }))
    .filter((group) => group.resources.length > 0);
  const collectionSummaries = [...exams, ...customCollections].map((name) => ({
    name,
    count: bookmarks.filter((item) => (item.collection || item.exam) === name).length,
    description:
      collectionDescriptions[name] ||
      "Your personally organized collection of study resources.",
  }));

  useEffect(() => {
    if (activeViewAllPopup !== "recently-viewed" || !user || !token) {
      return undefined;
    }

    let active = true;
    setActivityLoading(true);
    setActivityError("");
    getExamViewCounts(token)
      .then(({ counts }) => {
        if (active) setStudentViewCounts(counts);
      })
      .catch((error) => {
        if (active) setActivityError(error.message);
      })
      .finally(() => {
        if (active) setActivityLoading(false);
      });

    return () => {
      active = false;
    };
  }, [activeViewAllPopup, activityReload, token, user]);

  const removeBookmark = (id) => {
    const resource = bookmarks.find((item) => item.id === id);
    setDeleteReminder({
      ids: [id],
      title: resource?.title || "this bookmark",
    });
  };

  const openResource = (id) => {
    const resource = bookmarks.find((item) => item.id === id);
    if (user && token && resource) {
      setViewRecordError("");
      recordExamView(token, resource.exam).catch((error) => {
        setViewRecordError(`Could not record this view. ${error.message}`);
      });
    }
    setRecentIds((items) => [id, ...items.filter((recentId) => recentId !== id)].slice(0, 5));
    navigate(`/bookmarks/${id}`);
  };

  const createResource = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const title = String(formData.get("title") || "").trim();
    const resourceExam = String(formData.get("exam") || "NEET");
    const resourceType = String(formData.get("type") || categories[0]);
    const resourceCollection = String(formData.get("collection") || "");
    const description = String(formData.get("description") || "").trim();
    const date = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }).format(new Date());

    if (!title) {
      setResourceError("Enter a title for this resource.");
      return;
    }

    const newResource = {
      id: Math.max(0, ...bookmarks.map((item) => item.id)) + 1,
      type: resourceType,
      title,
      exam: resourceExam,
      ...(resourceCollection ? { collection: resourceCollection } : {}),
      date,
      description: description || `${title} saved for ${resourceExam} preparation.`,
    };

    setBookmarks((items) => [newResource, ...items]);
    setExam("All Examinations");
    setSelectedCollection("All Collections");
    setCategory("All Categories");
    setSearch("");
    setResourceError("");
    setIsAddResourceOpen(false);
  };

  const createCollection = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("collectionName") || "").trim();

    if (!name) {
      setCollectionError("Enter a name for your collection.");
      return;
    }

    const alreadyExists = [...exams, ...customCollections]
      .some((collectionName) => collectionName.toLowerCase() === name.toLowerCase());
    if (alreadyExists) {
      setCollectionError("A collection with this name already exists.");
      return;
    }

    setCustomCollections((items) => [...items, name]);
    setCollectionError("");
    setIsCreateCollectionOpen(false);
  };

  const filterByCollection = (collectionName) => {
    setSelectedCollection(collectionName);
    setExam(exams.includes(collectionName) ? collectionName : "All Examinations");
    setCategory("All Categories");
    setSearch("");
  };

  const selectVisible = (checked) => {
    setSelectedIds((items) => {
      if (!checked) return items.filter((id) => !visible.some((item) => item.id === id));
      return [...new Set([...items, ...visible.map((item) => item.id)])];
    });
  };

  const removeSelected = () => {
    if (selectedIds.length === 0) return;
    setDeleteReminder({
      ids: [...selectedIds],
      title: `${selectedIds.length} selected ${selectedIds.length === 1 ? "bookmark" : "bookmarks"}`,
    });
  };

  const confirmDeleteReminder = () => {
    if (!deleteReminder) return;
    const selected = new Set(deleteReminder.ids);
    setBookmarks((items) => items.filter((item) => !selected.has(item.id)));
    setSelectedIds((items) => items.filter((id) => !selected.has(id)));
    setRecentIds((items) => items.filter((id) => !selected.has(id)));
    setDeleteReminder(null);
  };

  return (
    <div className="examhub-page">

      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">E</div>
          <div className="brand-copy">
            <div className="brand-name">Examportal</div>
            <div className="brand-tagline">STUDENT PREPARATION</div>
          </div>
        </div>

        <nav className="side-nav" aria-label="Main navigation">
          <div className="side-nav-label">MY BOOKMARKS</div>
          <NavLink
            className={({ isActive }) =>
              `side-link${isActive ? " active" : ""}`
            }
            to="/"
            end
            aria-label="Home"
          >
            <span className="side-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="m3.75 10.5 8.25-6.75 8.25 6.75v9a.75.75 0 0 1-.75.75h-5.25v-6h-4.5v6H4.5a.75.75 0 0 1-.75-.75v-9Z" />
              </svg>
            </span>
            <span className="side-link-label">Home</span>
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              `side-link${isActive ? " active" : ""}`
            }
            to="/bookmarks"
            aria-label="Bookmarks"
          >
            <span className="side-icon side-bookmark" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none">
                <path d="M6.75 4.5h10.5a.75.75 0 0 1 .75.75v15l-6-3.75-6 3.75v-15a.75.75 0 0 1 .75-.75Z" />
              </svg>
            </span>
            <span className="side-link-label">Bookmarks</span>
          </NavLink>
        </nav>
        <div className="sidebar-footer">Prepare with purpose.<br />Progress with confidence.</div>
      </aside>

      {/* Main Content */}
      <main className="main-area">

        <header className="top-band">
          <span className="workspace-pill">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="m2 9 10-5 10 5-10 5L2 9Z" />
              <path d="M6 11v5c3.5 2.5 8.5 2.5 12 0v-5M22 9v6" />
            </svg>
            STUDENT WORKSPACE
          </span>
          {!resourceId && (
            <label className="top-search-wrap">
              <svg className="search-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4.2 4.2" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search saved resources..."
                aria-label="Search saved resources"
              />
              {search && (
                <button
                  className="search-clear"
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </label>
          )}
          {user ? (
            <div className="profile-session">
              <span className="profile-name">{user.name || user.email}</span>
              <button type="button" className="profile-signout" onClick={logout}>Sign out</button>
              <div className="profile-avatar" aria-label="Student profile">
                {(user.name || user.email).slice(0, 1).toUpperCase()}<span />
              </div>
            </div>
          ) : isAuthLoading ? (
            <span className="profile-loading">Restoring session...</span>
          ) : null}
        </header>

        {(authError || viewRecordError) && (
          <p className="activity-alert" role="alert">
            {authError || viewRecordError}
          </p>
        )}

        {view ? (
          <div className="content resource-content bookmark-subpage-content">
            <NavLink className="resource-back" to="/bookmarks">
              <span aria-hidden="true">←</span> Back to Bookmarks
            </NavLink>

            {view === "collections" && (
              <div className="bookmark-subpage">
                <header className="bookmark-subpage-header">
                  <div className="bookmark-subpage-heading-copy">
                    <BookmarkPageIcon kind="collections" />
                    <div>
                      <span className="bookmark-subpage-eyebrow">YOUR STUDY LIBRARY</span>
                      <h1>Manage Collections</h1>
                      <p>Keep exam resources organized and easy to revisit.</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="add-resource-button subpage-action-button"
                    onClick={() => {
                      setCollectionError("");
                      setIsCreateCollectionOpen(true);
                      navigate("/bookmarks");
                    }}
                  >
                    <span aria-hidden="true">+</span> Create collection
                  </button>
                </header>

                <div className="bookmark-subpage-stats" aria-label="Collection summary">
                  <article>
                    <strong>{collectionSummaries.length}</strong>
                    <span>Total collections</span>
                  </article>
                  <article>
                    <strong>{bookmarks.length}</strong>
                    <span>Saved resources</span>
                  </article>
                  <article>
                    <strong>{customCollections.length}</strong>
                    <span>Custom folders</span>
                  </article>
                </div>

                <section className="bookmark-subpage-panel">
                  <div className="bookmark-subpage-panel-heading">
                    <div>
                      <h2>All collections</h2>
                      <p>Select a collection to view its saved resources.</p>
                    </div>
                    <span>{collectionSummaries.length} folders</span>
                  </div>
                  <div className="collection-grid collection-management-grid">
                    {collectionSummaries.map(({ name, count, description }) => {
                      const collectionClass = exams.includes(name)
                        ? `collection-${name.toLowerCase()}`
                        : "collection-custom";
                      return (
                        <button
                          type="button"
                          className={`collection-tile collection-management-card ${collectionClass}`}
                          key={name}
                          onClick={() => {
                            filterByCollection(name);
                            navigate("/bookmarks");
                          }}
                        >
                          <span className="collection-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" fill="none">
                              <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h5l2 2h8A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-12Z" />
                            </svg>
                          </span>
                          <span className="collection-name">{name}</span>
                          <span className="collection-count">{count} resources</span>
                          <span className="collection-card-description">{description}</span>
                          <span className="collection-card-action">
                            Browse collection <span aria-hidden="true">→</span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {view === "recently-viewed" && (
              <div className="bookmark-subpage">
                <header className="bookmark-subpage-header">
                  <div className="bookmark-subpage-heading-copy">
                    <BookmarkPageIcon kind="recently-viewed" />
                    <div>
                      <span className="bookmark-subpage-eyebrow">YOUR STUDY ACTIVITY</span>
                      <h1>Recently Viewed</h1>
                      <p>Pick up where you left off with your most recent resources.</p>
                    </div>
                  </div>
                  <NavLink className="subpage-secondary-action" to="/bookmarks">
                    Browse bookmarks <span aria-hidden="true">→</span>
                  </NavLink>
                </header>

                <div className="bookmark-subpage-stats" aria-label="Recently viewed summary">
                  <article>
                    <strong>{recentlyViewed.length}</strong>
                    <span>Recent resources</span>
                  </article>
                  <article>
                    <strong>{new Set(recentlyViewed.map((item) => item.exam)).size}</strong>
                    <span>Exams revisited</span>
                  </article>
                  <article>
                    <strong>{bookmarks.length}</strong>
                    <span>Saved resources</span>
                  </article>
                </div>

                <section className="bookmark-subpage-panel">
                  <div className="bookmark-subpage-panel-heading">
                    <div>
                      <h2>Your recent resources</h2>
                      <p>Open any resource to continue studying.</p>
                    </div>
                    <span>{recentlyViewed.length} items</span>
                  </div>
                  {recentlyViewed.length > 0 ? (
                    <div className="recent-resource-list">
                      {recentlyViewed.map((item) => (
                        <button
                          type="button"
                          className="recent-resource-card"
                          key={item.id}
                          onClick={() => openResource(item.id)}
                        >
                          <DocumentIcon exam={item.exam} />
                          <span className="recent-resource-copy">
                            <span className="recent-resource-meta">
                              <span className={examClass(item.exam)}>{item.exam}</span>
                              <span>{item.type}</span>
                            </span>
                            <strong>{item.title}</strong>
                            <span className="recent-resource-description">{item.description}</span>
                            <span className="recent-resource-date">Saved {item.date}</span>
                          </span>
                          <span className="recent-resource-action">
                            Open <span aria-hidden="true">→</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="subpage-empty-state">
                      <h3>No recently viewed resources</h3>
                      <p>Open a saved resource and it will appear here for quick access.</p>
                      <NavLink to="/bookmarks">Browse saved resources</NavLink>
                    </div>
                  )}
                </section>
              </div>
            )}

            {view === "notes" && (
              <div className="bookmark-subpage">
                <header className="bookmark-subpage-header">
                  <div className="bookmark-subpage-heading-copy">
                    <BookmarkPageIcon kind="notes" />
                    <div>
                      <span className="bookmark-subpage-eyebrow">YOUR STUDY NOTES</span>
                      <h1>Personal Notes</h1>
                      <p>Practical reminders to keep your exam preparation on track.</p>
                    </div>
                  </div>
                  <span className="subpage-note-status">
                    <span aria-hidden="true">●</span> Up to date
                  </span>
                </header>

                <div className="bookmark-subpage-stats" aria-label="Personal notes summary">
                  <article>
                    <strong>{initialNotes.length}</strong>
                    <span>Study notes</span>
                  </article>
                  <article>
                    <strong>{new Set(initialNotes.map((note) => note.exam)).size}</strong>
                    <span>Exams covered</span>
                  </article>
                  <article>
                    <strong>{initialNotes[0].updated}</strong>
                    <span>Last updated</span>
                  </article>
                </div>

                <section className="bookmark-subpage-panel">
                  <div className="bookmark-subpage-panel-heading">
                    <div>
                      <h2>All study notes</h2>
                      <p>Review your reminders and next steps by exam.</p>
                    </div>
                    <span>{initialNotes.length} notes</span>
                  </div>
                  <div className="personal-notes-grid">
                    {initialNotes.map((note) => (
                      <article className="personal-note-card" key={note.title}>
                        <div className="personal-note-meta">
                          <span className={`note-exam-tag exam-${note.exam.toLowerCase()}`}>
                            {note.exam}
                          </span>
                          <span className="note-section-tag">{note.section}</span>
                          <span>{note.category}</span>
                        </div>
                        <h3>{note.title}</h3>
                        <p>{note.detail}</p>
                        <ul>
                          {note.reminders.map((reminder) => (
                            <li key={reminder}>{reminder}</li>
                          ))}
                        </ul>
                        <span className="personal-note-updated">Updated {note.updated}</span>
                      </article>
                    ))}
                  </div>
                </section>
              </div>
            )}
          </div>
        ) : resourceId ? (
          selectedResource ? (
            <div className="content resource-content">
              <NavLink className="resource-back" to="/bookmarks">
                <span aria-hidden="true">←</span> Back to Saved Resources
              </NavLink>

              <article className="resource-page">
                <div className={`resource-category type-${selectedResource.exam.toLowerCase()}`}>
                  {selectedResource.type}
                </div>
                <h1>{selectedResource.title}</h1>
                <p className="resource-page-description">
                  {selectedResource.description}
                </p>

                <div className="resource-info-grid">
                  <div className="resource-info">
                    <span>Examination</span>
                    <strong>{selectedResource.exam}</strong>
                  </div>
                  <div className="resource-info">
                    <span>Saved on</span>
                    <strong>{selectedResource.date}</strong>
                  </div>
                </div>

                <section className="resource-note">
                  <h2>About this resource</h2>
                  <p>{selectedResource.description}</p>
                </section>
              </article>
            </div>
          ) : (
            <div className="content resource-content">
              <NavLink className="resource-back" to="/bookmarks">
                <span aria-hidden="true">←</span> Back to Saved Resources
              </NavLink>
              <div className="resource-page">
                <h1>Resource not found</h1>
                <p className="resource-page-description">
                  This saved resource may have been removed.
                </p>
              </div>
            </div>
          )
        ) : (
        <div className="content">
          <header className="bookmark-page-heading">
            <div className="heading-row">
              <div className="heading-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <path d="M6.75 4.5h10.5a.75.75 0 0 1 .75.75v15l-6-3.75-6 3.75v-15a.75.75 0 0 1 .75-.75Z" />
                </svg>
              </div>
              <div>
                <h1>Bookmarks</h1>
                <p>Your saved resources and notes, all in one place.</p>
              </div>
            </div>
            <div className="bookmark-heading-actions">
              <span className="saved-total">
                <span aria-hidden="true">▮</span> {bookmarks.length} saved resources
              </span>
              <button
                className="add-resource-button"
                type="button"
                onClick={() => {
                  setResourceError("");
                  setIsAddResourceOpen(true);
                }}
              >
                <span aria-hidden="true">+</span> Add Resource
              </button>
            </div>
          </header>

          <section className="resource-controls-panel" aria-label="Filter saved resources">
            <div className="resource-search-row">
              <span className="showing-count">
                Showing {visible.length} of {bookmarks.length} resources
              </span>
            </div>
            <div className="resource-filter-row">
              <label className="select-wrap">
                <select
                  value={exam}
                  onChange={(event) => {
                    setExam(event.target.value);
                    setSelectedCollection("All Collections");
                  }}
                  aria-label="Filter by examination"
                >
                  <option>All Examinations</option>
                  {exams.map((examName) => <option key={examName}>{examName}</option>)}
                </select>
              </label>
              <label className="select-wrap">
                <select
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  aria-label="Filter by category"
                >
                  <option>All Categories</option>
                  {categories.map((categoryName) => (
                    <option key={categoryName}>{categoryName}</option>
                  ))}
                </select>
              </label>
              <label className="select-wrap">
                <select
                  value={sortBy}
                  onChange={(event) => setSortBy(event.target.value)}
                  aria-label="Sort resources"
                >
                  <option>Recently Added</option>
                  <option>Title A-Z</option>
                  <option>Exam</option>
                </select>
              </label>
              <label className="select-wrap bulk-actions-wrap">
                <select
                  value=""
                  onChange={(event) => {
                    if (event.target.value === "select") selectVisible(true);
                    if (event.target.value === "clear") setSelectedIds([]);
                    if (event.target.value === "delete") removeSelected();
                  }}
                  aria-label="Bulk actions"
                >
                  <option value="">Bulk Actions</option>
                  <option value="select">Select visible</option>
                  <option value="clear">Clear selection</option>
                  <option value="delete" disabled={selectedIds.length === 0}>
                    Delete selected ({selectedIds.length})
                  </option>
                </select>
              </label>
            </div>
            <div className="filter-hint">
              <span aria-hidden="true">⚡</span> Choose an exam or category to find a saved resource faster.
            </div>
          </section>

          {selectedIds.length > 0 && (
            <div className="selection-summary" role="status">
              <span>{selectedIds.length} selected</span>
              <button type="button" onClick={removeSelected}>
                Delete selected
              </button>
              <button type="button" onClick={() => setSelectedIds([])}>
                Clear selection
              </button>
            </div>
          )}

          <section className="bookmark-grid" aria-label="Saved resources">
            {visible.map((item) => (
              <article className="bookmark-card" key={item.id}>
                <button
                  className="delete-button"
                  type="button"
                  onClick={() => removeBookmark(item.id)}
                  aria-label={`Delete ${item.title} from bookmarks`}
                  title="Delete bookmark"
                >
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M7 2.75h6l.6 1.5H17v1.5H3v-1.5h3.4l.6-1.5Zm-2.25 4.5h10.5l-.7 10.1a1.5 1.5 0 0 1-1.5 1.4H6.95a1.5 1.5 0 0 1-1.5-1.4l-.7-10.1Zm3.1 2v7h1.5v-7h-1.5Zm3.8 0v7h1.5v-7h-1.5Z" />
                  </svg>
                  <span>Delete</span>
                </button>
                <div className="card-top">
                  <DocumentIcon exam={item.exam} />
                  <div className="card-title-block">
                    <div className={`card-type type-${item.exam.toLowerCase()}`}>
                      {item.type}
                    </div>
                    <h2>{item.title}</h2>
                  </div>
                </div>
                <p className="card-description">{item.description}</p>
                <div className="card-meta">
                  <span className={examClass(item.exam)}>{item.exam}</span>
                  <span className="saved-date">Saved {item.date}</span>
                </div>
                <button className="open-button" type="button" onClick={() => openResource(item.id)}>
                  <span aria-hidden="true">↗</span> Open resource <span aria-hidden="true">→</span>
                </button>
              </article>
            ))}

            {visible.length === 0 && (
              <div className="empty-state">
                No saved resources match your filters.
              </div>
            )}
          </section>

          {isCollectionsPopupOpen && (
            <div
              className="modal-backdrop"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setIsCollectionsPopupOpen(false);
              }}
            >
              <section
                className="bookmark-modal collections-overview-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="collections-overview-title"
              >
                <div className="modal-heading">
                  <div>
                    <h2 id="collections-overview-title">Your collections</h2>
                    <p>A quick overview of your organized study resources.</p>
                  </div>
                  <button
                    type="button"
                    className="modal-close"
                    onClick={() => setIsCollectionsPopupOpen(false)}
                    aria-label="Close collections popup"
                  >
                    ×
                  </button>
                </div>

                <div className="collections-popup-hero">
                  <div className="collections-popup-copy">
                    <span className="bookmark-subpage-eyebrow">YOUR STUDY LIBRARY</span>
                    <h3>Everything in its place</h3>
                    <p>
                      Keep exam guides, important dates, and preparation resources easy to find.
                    </p>
                    <div className="collections-popup-summary">
                      <span><strong>{collectionSummaries.length}</strong> collections</span>
                      <span><strong>{bookmarks.length}</strong> saved resources</span>
                    </div>
                    <button
                      type="button"
                      className="popup-create-collection"
                      onClick={() => {
                        setIsCollectionsPopupOpen(false);
                        setCollectionError("");
                        setIsCreateCollectionOpen(true);
                      }}
                    >
                      <span aria-hidden="true">+</span> Create collection
                    </button>
                  </div>
                  <div className="collections-popup-art">
                    <CollectionCover />
                  </div>
                </div>

                <div className="collections-popup-list" aria-label="Collections">
                  {collectionSummaries.map(({ name, count }) => (
                    <button
                      type="button"
                      className="collections-popup-item"
                      key={name}
                      onClick={() => {
                        filterByCollection(name);
                        setIsCollectionsPopupOpen(false);
                      }}
                    >
                      <span className={`collection-icon collection-popup-icon collection-popup-icon-${name.toLowerCase()}`} aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none">
                          <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5h5l2 2h8A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-12Z" />
                        </svg>
                      </span>
                      <span className="collections-popup-item-copy">
                        <strong>{name}</strong>
                        <span>{count} {count === 1 ? "resource" : "resources"}</span>
                      </span>
                      <span className="collections-popup-item-arrow" aria-hidden="true">→</span>
                    </button>
                  ))}
                </div>

                <div className="collections-popup-footer">
                  <span>Want to see the full collection workspace?</span>
                  <button
                    type="button"
                    className="subpage-secondary-action"
                    onClick={() => {
                      filterByCollection("All Collections");
                      setIsCollectionsPopupOpen(false);
                      navigate("/bookmarks/collections");
                    }}
                  >
                    Open full page <span aria-hidden="true">→</span>
                  </button>
                </div>
              </section>
            </div>
          )}

          {activeViewAllPopup && (
            <div
              className="modal-backdrop"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setActiveViewAllPopup(null);
              }}
            >
              <section
                className="bookmark-modal collections-overview-modal dashboard-viewall-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="dashboard-viewall-title"
              >
                <div className="modal-heading">
                  <div>
                    <h2 id="dashboard-viewall-title">
                      {activeViewAllPopup === "recently-viewed" ? "Recently Viewed" : "Personal Notes"}
                    </h2>
                    <p>
                      {activeViewAllPopup === "recently-viewed"
                        ? "Return to the study resources you opened most recently."
                        : "Review your reminders and next steps for exam preparation."}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="modal-close"
                    onClick={() => setActiveViewAllPopup(null)}
                    aria-label="Close View All popup"
                  >
                    ×
                  </button>
                </div>

                <div className="collections-popup-hero">
                  <div className="collections-popup-copy">
                    <span className="bookmark-subpage-eyebrow">
                      {activeViewAllPopup === "recently-viewed" ? "YOUR STUDY ACTIVITY" : "YOUR STUDY NOTES"}
                    </span>
                    <h3>
                      {activeViewAllPopup === "recently-viewed"
                        ? "Pick up where you left off"
                        : "Small reminders, steady progress"}
                    </h3>
                    <p>
                      {activeViewAllPopup === "recently-viewed"
                        ? "Your recent resources are ready when you are."
                        : "Keep useful study guidance close at hand."}
                    </p>
                    <div className="collections-popup-summary">
                      {activeViewAllPopup === "recently-viewed" ? (
                        <>
                          <span><strong>{recentlyViewed.length}</strong> recent resources</span>
                          <span><strong>{new Set(recentlyViewed.map((item) => item.exam)).size}</strong> exams</span>
                        </>
                      ) : (
                        <>
                          <span><strong>{initialNotes.length}</strong> study notes</span>
                          <span><strong>{new Set(initialNotes.map((note) => note.exam)).size}</strong> exams</span>
                        </>
                      )}
                    </div>
                    {activeViewAllPopup === "recently-viewed" && (
                      <div className="recent-exam-counts">
                        <span className="recent-exam-counts-label">
                          Students who viewed each exam in the last 7 days
                        </span>
                        {isAuthLoading ? (
                          <p className="activity-count-message">Checking your sign-in...</p>
                        ) : !user ? (
                          <p className="activity-count-message">
                            <NavLink to="/login">Sign in</NavLink> to see student counts.
                          </p>
                        ) : activityLoading ? (
                          <p className="activity-count-message" role="status">Loading student counts...</p>
                        ) : activityError ? (
                          <div className="activity-count-error" role="alert">
                            <span>Could not load student counts. {activityError}</span>
                            <button
                              type="button"
                              onClick={() => setActivityReload((attempt) => attempt + 1)}
                            >
                              Retry
                            </button>
                          </div>
                        ) : (
                          <div>
                            {exams.map((examName) => {
                              const studentCount = studentViewCounts?.[examName] ?? 0;
                              return (
                                <span className="recent-exam-count" key={examName}>
                                  <span className={`note-exam-tag exam-${examName.toLowerCase()}`}>
                                    {examName}
                                  </span>
                                  <strong>{studentCount}</strong>
                                  <span>{studentCount === 1 ? "student" : "students"}</span>
                                </span>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="collections-popup-art">
                    <DashboardPopupCover
                      kind={activeViewAllPopup === "recently-viewed" ? "recent" : "notes"}
                    />
                  </div>
                </div>

                {activeViewAllPopup === "recently-viewed" ? (
                  recentlyViewedByExam.length > 0 ? (
                    <div className="dashboard-popup-exam-groups" aria-label="Recently viewed resources grouped by exam">
                      {recentlyViewedByExam.map(({ exam: examName, resources }) => (
                        <section className="dashboard-popup-exam-group" key={examName}>
                          <div className="dashboard-popup-exam-heading">
                            <h3>{examName}</h3>
                            <span>{resources.length} {resources.length === 1 ? "resource" : "resources"}</span>
                          </div>
                          <div className="dashboard-popup-resource-list">
                            {resources.map((item) => (
                              <button
                                type="button"
                                className="dashboard-popup-resource"
                                key={item.id}
                                onClick={() => {
                                  setActiveViewAllPopup(null);
                                  openResource(item.id);
                                }}
                              >
                                <DocumentIcon exam={item.exam} />
                                <span className="dashboard-popup-resource-copy">
                                  <span>{item.type}</span>
                                  <strong>{item.title}</strong>
                                  <small>Saved {item.date}</small>
                                </span>
                                <span className="dashboard-popup-arrow" aria-hidden="true">→</span>
                              </button>
                            ))}
                          </div>
                        </section>
                      ))}
                    </div>
                  ) : (
                    <div className="dashboard-popup-empty">
                      Open a saved resource and it will appear here.
                    </div>
                  )
                ) : (
                  <div className="dashboard-popup-notes-list" aria-label="Personal notes">
                    {initialNotes.map((note) => (
                      <article key={note.title}>
                        <div>
                          <span className={`note-exam-tag exam-${note.exam.toLowerCase()}`}>
                            {note.exam}
                          </span>
                          <span className="note-section-tag">{note.section}</span>
                          <span className="dashboard-popup-note-updated">{note.updated}</span>
                        </div>
                        <h3>{note.title}</h3>
                        <p>{note.detail}</p>
                        <ul className="note-reminders">
                          {note.reminders.map((reminder) => (
                            <li key={reminder}>{reminder}</li>
                          ))}
                        </ul>
                      </article>
                    ))}
                  </div>
                )}

                <div className="collections-popup-footer">
                  <span>
                    {activeViewAllPopup === "recently-viewed"
                      ? "Need more saved resources?"
                      : "Want to review every note in detail?"}
                  </span>
                  <button
                    type="button"
                    className="subpage-secondary-action"
                    onClick={() => {
                      const destination = activeViewAllPopup === "recently-viewed"
                        ? "/bookmarks/recently-viewed"
                        : "/bookmarks/notes";
                      setActiveViewAllPopup(null);
                      navigate(destination);
                    }}
                  >
                    Open full page <span aria-hidden="true">→</span>
                  </button>
                </div>
              </section>
            </div>
          )}

          {isAddResourceOpen && (
            <div
              className="modal-backdrop"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setIsAddResourceOpen(false);
              }}
            >
              <section className="bookmark-modal" role="dialog" aria-modal="true" aria-labelledby="add-resource-title">
                <div className="modal-heading">
                  <div>
                    <h2 id="add-resource-title">Add a saved resource</h2>
                    <p>Keep an important study page in your workspace.</p>
                  </div>
                  <button type="button" className="modal-close" onClick={() => setIsAddResourceOpen(false)} aria-label="Close dialog">×</button>
                </div>
                <form onSubmit={createResource}>
                  <label>
                    Resource title
                    <input
                      name="title"
                      required
                      maxLength={100}
                      placeholder="e.g. NEET Biology Syllabus"
                      onChange={() => setResourceError("")}
                    />
                  </label>
                  {resourceError && <p className="form-error" role="alert">{resourceError}</p>}
                  <div className="modal-form-row">
                    <label>
                      Examination
                      <select name="exam" required defaultValue="NEET">
                        {exams.map((examName) => <option key={examName}>{examName}</option>)}
                      </select>
                    </label>
                    <label>
                      Category
                      <select name="type" required defaultValue={categories[0]}>
                        {categories.map((categoryName) => (
                          <option key={categoryName}>{categoryName}</option>
                        ))}
                      </select>
                    </label>
                  </div>
                  <label>
                    Add to collection
                    <select name="collection" defaultValue="">
                      <option value="">Use examination collection</option>
                      {customCollections.map((collectionName) => (
                        <option key={collectionName}>{collectionName}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Description
                    <textarea name="description" rows="3" maxLength={240} placeholder="Add a short note about this resource" />
                  </label>
                  <div className="modal-actions">
                    <button type="button" className="modal-secondary-button" onClick={() => setIsAddResourceOpen(false)}>Cancel</button>
                    <button type="submit" className="modal-primary-button">Add resource</button>
                  </div>
                </form>
              </section>
            </div>
          )}

          {deleteReminder && (
            <div
              className="modal-backdrop"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setDeleteReminder(null);
              }}
            >
              <section
                className="bookmark-modal compact-modal delete-confirm-modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-bookmark-title"
                aria-describedby="delete-bookmark-description"
              >
                <div className="delete-confirm-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <path d="M8 3h8l1 2h4v2H3V5h4l1-2Zm-3 6h14l-1 10a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 9Zm4 3v6h2v-6H9Zm4 0v6h2v-6h-2Z" />
                  </svg>
                </div>
                <div className="delete-confirm-copy">
                  <h2 id="delete-bookmark-title">Delete bookmark?</h2>
                  <p id="delete-bookmark-description">
                    Are you sure you want to delete <strong>{deleteReminder.title}</strong> from your bookmarks?
                    This action cannot be undone.
                  </p>
                </div>
                <div className="modal-actions delete-confirm-actions">
                  <button
                    type="button"
                    className="modal-secondary-button"
                    onClick={() => setDeleteReminder(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="modal-danger-button"
                    onClick={confirmDeleteReminder}
                  >
                    Delete
                  </button>
                </div>
              </section>
            </div>
          )}

          {isCreateCollectionOpen && (
            <div
              className="modal-backdrop"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setIsCreateCollectionOpen(false);
              }}
            >
              <section className="bookmark-modal compact-modal" role="dialog" aria-modal="true" aria-labelledby="create-collection-title">
                <div className="modal-heading">
                  <div>
                    <h2 id="create-collection-title">Create a collection</h2>
                    <p>Make a folder for resources you want to group together.</p>
                  </div>
                  <button type="button" className="modal-close" onClick={() => setIsCreateCollectionOpen(false)} aria-label="Close dialog">×</button>
                </div>
                <form onSubmit={createCollection}>
                  <label>
                    Collection name
                    <input
                      name="collectionName"
                      required
                      maxLength={40}
                      placeholder="e.g. Revision List"
                      onChange={() => setCollectionError("")}
                    />
                  </label>
                  {collectionError && <p className="form-error" role="alert">{collectionError}</p>}
                  <div className="modal-actions">
                    <button type="button" className="modal-secondary-button" onClick={() => setIsCreateCollectionOpen(false)}>Cancel</button>
                    <button type="submit" className="modal-primary-button">Create folder</button>
                  </div>
                </form>
              </section>
            </div>
          )}

          {areNotesOpen && (
            <div
              className="modal-backdrop"
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setAreNotesOpen(false);
              }}
            >
              <section className="bookmark-modal notes-modal" role="dialog" aria-modal="true" aria-labelledby="personal-notes-title">
                <div className="modal-heading">
                  <div>
                    <h2 id="personal-notes-title">Personal Notes</h2>
                    <p>Your saved reminders for exam preparation.</p>
                  </div>
                  <button type="button" className="modal-close" onClick={() => setAreNotesOpen(false)} aria-label="Close dialog">×</button>
                </div>
                <div className="notes-detail-list">
                  {initialNotes.map((note) => (
                    <article key={note.title}>
                      <h3>{note.title}</h3>
                      <p>{note.detail}</p>
                      <ul className="note-reminders">
                        {note.reminders.map((reminder) => (
                          <li key={reminder}>{reminder}</li>
                        ))}
                      </ul>
                      <span>{note.section} · Updated {note.updated}</span>
                    </article>
                  ))}
                </div>
              </section>
            </div>
          )}

        </div>
        )}
      </main>
    </div>
  );
}

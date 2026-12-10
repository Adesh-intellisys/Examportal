import React, { useMemo, useRef, useState } from "react";
import {
  Alert,
  type LayoutChangeEvent,
  Modal,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  type Bookmark,
  type Exam,
  type ExamFilter,
  type ModalView,
  type Note,
  type SidebarSection,
  categories,
  displayOrder,
  examColors,
  exams,
  initialBookmarks,
  initialNotes,
  styles,
} from "../../theme/BookmarksScreen";
function FolderIcon({ color }: { color: string }) {
  return (
    <View style={[styles.folderIcon, { backgroundColor: `${color}18` }]}>
      <Text style={[styles.folderGlyph, { color }]}>▰</Text>
    </View>
  );
}

function DocumentIcon({ exam }: { exam: Exam }) {
  const colors = examColors[exam];
  return (
    <View style={[styles.documentIcon, { backgroundColor: colors.pale, borderColor: `${colors.accent}40` }]}>
      <Text style={[styles.documentGlyph, { color: colors.accent }]}>▤</Text>
    </View>
  );
}

export default function BookmarksScreen() {
  const { width } = useWindowDimensions();
  const isWideLayout = width >= 900;
  const isThreeColumnLayout = width >= 1200;
  const [bookmarks, setBookmarks] = useState(initialBookmarks);
  const [bookmarkPendingDeletion, setBookmarkPendingDeletion] = useState<Bookmark | null>(null);
  const [exam, setExam] = useState<ExamFilter>("All Examinations");
  const [category, setCategory] = useState("All Categories");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"Recently Added" | "Title A-Z" | "Exam">("Recently Added");
  const [recentIds, setRecentIds] = useState([2, 8, 12]);
  const [customCollections, setCustomCollections] = useState<string[]>([]);
  const [selectedCollection, setSelectedCollection] = useState("All Collections");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [selectionMode, setSelectionMode] = useState(false);
  const [activeModal, setActiveModal] = useState<ModalView>(null);
  const [activeFilterMenu, setActiveFilterMenu] = useState<"exam" | "category" | "sort" | "bulk" | null>(null);
  const [selectedResource, setSelectedResource] = useState<Bookmark | null>(null);
  const [resourceTitle, setResourceTitle] = useState("");
  const [resourceDescription, setResourceDescription] = useState("");
  const [resourceExam, setResourceExam] = useState<Exam>("NEET");
  const [resourceCategory, setResourceCategory] = useState(categories[0]);
  const [resourceCollection, setResourceCollection] = useState("");
  const [collectionName, setCollectionName] = useState("");
  const [formError, setFormError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSidebarSection, setActiveSidebarSection] = useState<SidebarSection>("bookmarks");
  const mainScrollRef = useRef<ScrollViewInstance | null>(null);
  const sectionOffsets = useRef<Record<string, number>>({});

  const visibleBookmarks = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = bookmarks.filter((bookmark) => {
      const matchesExam = exam === "All Examinations" || bookmark.exam === exam;
      const matchesCategory = category === "All Categories" || bookmark.type === category;
      const matchesCollection =
        selectedCollection === "All Collections" ||
        (bookmark.collection || bookmark.exam) === selectedCollection;
      const matchesSearch =
        !query ||
        `${bookmark.title} ${bookmark.type} ${bookmark.exam} ${bookmark.description}`
          .toLowerCase()
          .includes(query);
      return matchesExam && matchesCategory && matchesCollection && matchesSearch;
    });

    return filtered.sort((first, second) => {
      if (sortBy === "Title A-Z") return first.title.localeCompare(second.title);
      if (sortBy === "Exam") return first.exam.localeCompare(second.exam);
      const firstRank = displayOrder.indexOf(first.id);
      const secondRank = displayOrder.indexOf(second.id);
      if (firstRank < 0 && secondRank < 0) return second.id - first.id;
      if (firstRank < 0) return -1;
      if (secondRank < 0) return 1;
      return firstRank - secondRank;
    });
  }, [bookmarks, category, exam, search, selectedCollection, sortBy]);

  const allRecentlyViewed = recentIds
    .map((id) => bookmarks.find((bookmark) => bookmark.id === id))
    .filter((bookmark): bookmark is Bookmark => Boolean(bookmark));

  const resetFilters = () => {
    setExam("All Examinations");
    setCategory("All Categories");
    setSelectedCollection("All Collections");
    setSearch("");
  };

  const recordSectionOffset = (section: string) => (event: LayoutChangeEvent) => {
    sectionOffsets.current[section] = event.nativeEvent.layout.y;
  };

  const navigateSidebar = (section: SidebarSection) => {
    setSidebarOpen(false);
    setActiveSidebarSection(section);
    if (section === "notes") {
      setActiveModal("notes");
      return;
    }
    if (section === "collections") {
      setActiveModal("collections");
      return;
    }
    if (section === "recent") {
      setActiveModal("recent");
      return;
    }

    const target = section === "overview" ? 0 : sectionOffsets.current.bookmarks;
    mainScrollRef.current?.scrollTo({ y: target || 0, animated: true });
  };

  const filterFromSidebar = (selectedExam: Exam) => {
    setExam(selectedExam);
    setCategory("All Categories");
    setSelectedCollection("All Collections");
    setSearch("");
    setActiveSidebarSection("bookmarks");
    setSidebarOpen(false);
    mainScrollRef.current?.scrollTo({
      y: sectionOffsets.current.bookmarks || 0,
      animated: true,
    });
  };

  const renderSidebar = (isDrawer = false) => (
    <View style={[styles.sidebar, isDrawer && styles.drawerSidebar]}>
      <ScrollView
        style={styles.sidebarScroll}
        contentContainerStyle={styles.sidebarContent}
        showsVerticalScrollIndicator={false}
      >
      <View style={styles.sidebarBrandRow}>
        <View style={styles.sidebarBrandMark}><Text style={styles.sidebarBrandMarkText}>E</Text></View>
        <View style={styles.sidebarBrandCopy}>
          <Text style={styles.sidebarBrand}>Examportal</Text>
          <Text style={styles.sidebarTagline}>STUDENT PREPARATION</Text>
        </View>
        {isDrawer && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close navigation"
            onPress={() => setSidebarOpen(false)}
            style={styles.sidebarClose}
          >
            <Text style={styles.sidebarCloseText}>×</Text>
          </Pressable>
        )}
      </View>

      <Text style={styles.sidebarSectionLabel}>WORKSPACE</Text>
      {([
        { key: "overview", label: "Overview", icon: "◫" },
        { key: "bookmarks", label: "Bookmarks", icon: "▤" },
      ] as const).map((item) => (
        <Pressable
          key={item.key}
          accessibilityRole="button"
          accessibilityState={{ selected: activeSidebarSection === item.key }}
          onPress={() => navigateSidebar(item.key)}
          style={[
            styles.sidebarLink,
            activeSidebarSection === item.key && styles.sidebarLinkActive,
          ]}
        >
          <Text style={[
            styles.sidebarIcon,
            activeSidebarSection === item.key && styles.sidebarIconActive,
          ]}>{item.icon}</Text>
          <Text style={[
            styles.sidebarLinkText,
            activeSidebarSection === item.key && styles.sidebarLinkTextActive,
          ]}>{item.label}</Text>
          {item.key === "bookmarks" && (
            <Text style={styles.sidebarCount}>{bookmarks.length}</Text>
          )}
        </Pressable>
      ))}

      <Text style={styles.sidebarSectionLabel}>EXAMINATIONS</Text>
      {exams.map((item) => {
        const selected = exam === item;
        const color = examColors[item].accent;
        return (
          <Pressable
            key={item}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => filterFromSidebar(item)}
            style={[styles.sidebarLink, selected && styles.sidebarExamActive]}
          >
            <View style={[styles.sidebarExamDot, { backgroundColor: color }]} />
            <Text style={[styles.sidebarLinkText, selected && styles.sidebarLinkTextActive]}>{item}</Text>
            <Text style={styles.sidebarCount}>
              {bookmarks.filter((bookmark) => bookmark.exam === item).length}
            </Text>
          </Pressable>
        );
      })}

      <View style={styles.sidebarFooter}>
        <Text style={styles.sidebarFooterTitle}>Keep your study plan close.</Text>
        <Text style={styles.sidebarFooterText}>Your saved resources are ready whenever you are.</Text>
      </View>
      </ScrollView>
    </View>
  );

  const openResource = (bookmark: Bookmark) => {
    setRecentIds((current) => [bookmark.id, ...current.filter((id) => id !== bookmark.id)].slice(0, 5));
    setSelectedResource(bookmark);
    setActiveModal("detail");
  };

  const removeBookmark = (id: number) => {
    setBookmarks((current) => current.filter((bookmark) => bookmark.id !== id));
    setSelectedIds((current) => current.filter((selectedId) => selectedId !== id));
  };

  const confirmRemoveBookmark = (bookmark: Bookmark) => {
    setBookmarkPendingDeletion(bookmark);
  };

  const deletePendingBookmark = () => {
    if (!bookmarkPendingDeletion) return;
    removeBookmark(bookmarkPendingDeletion.id);
    setBookmarkPendingDeletion(null);
  };

  const addResource = () => {
    const title = resourceTitle.trim();
    if (!title) {
      setFormError("Enter a title for this resource.");
      return;
    }

    const date = new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "2-digit",
      year: "numeric",
    }).format(new Date());
    const resource: Bookmark = {
      id: Math.max(0, ...bookmarks.map((bookmark) => bookmark.id)) + 1,
      title,
      type: resourceCategory,
      exam: resourceExam,
      date,
      description:
        resourceDescription.trim() ||
        `${title} saved for ${resourceExam} preparation.`,
      ...(resourceCollection ? { collection: resourceCollection } : {}),
    };

    setBookmarks((current) => [resource, ...current]);
    resetFilters();
    setResourceTitle("");
    setResourceDescription("");
    setResourceCollection("");
    setFormError("");
    setActiveModal(null);
  };

  const addCollection = () => {
    const name = collectionName.trim();
    if (!name) {
      setFormError("Enter a name for your collection.");
      return;
    }
    if ([...exams, ...customCollections].some((item) => item.toLowerCase() === name.toLowerCase())) {
      setFormError("A collection with this name already exists.");
      return;
    }
    setCustomCollections((current) => [...current, name]);
    setCollectionName("");
    setFormError("");
    setActiveModal(null);
  };

  const filterByCollection = (name: string) => {
    setSelectedCollection(name);
    setExam(exams.includes(name as Exam) ? (name as Exam) : "All Examinations");
    setCategory("All Categories");
    setSearch("");
  };

  const removeSelected = () => {
    if (selectedIds.length === 0) return;
    Alert.alert(
      "Delete selected resources?",
      `${selectedIds.length} selected ${selectedIds.length === 1 ? "resource" : "resources"} will be removed.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            const selected = new Set(selectedIds);
            setBookmarks((current) => current.filter((bookmark) => !selected.has(bookmark.id)));
            setSelectedIds([]);
            setSelectionMode(false);
          },
        },
      ],
    );
  };

  const closeModal = () => {
    setActiveModal(null);
    setFormError("");
  };

  const collections = [...exams, ...customCollections];
  const filterMenuOptions = activeFilterMenu === "exam"
    ? ["All Examinations", ...exams]
    : activeFilterMenu === "category"
      ? ["All Categories", ...categories]
      : activeFilterMenu === "sort"
        ? ["Recently Added", "Title A-Z", "Exam"]
        : activeFilterMenu === "bulk"
          ? ["Select visible", "Clear selection", "Delete selected"]
          : [];

  const selectFilterOption = (option: string) => {
    if (activeFilterMenu === "exam") {
      setExam(option as ExamFilter);
      setSelectedCollection("All Collections");
    } else if (activeFilterMenu === "category") {
      setCategory(option);
    } else if (activeFilterMenu === "sort") {
      setSortBy(option as "Recently Added" | "Title A-Z" | "Exam");
    } else if (activeFilterMenu === "bulk") {
      if (option === "Select visible") {
        setSelectionMode(true);
        setSelectedIds(visibleBookmarks.map((bookmark) => bookmark.id));
      } else if (option === "Clear selection") {
        setSelectedIds([]);
        setSelectionMode(false);
      } else {
        removeSelected();
      }
    }
    setActiveFilterMenu(null);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <View style={styles.appLayout}>
        {isWideLayout && renderSidebar()}
        <ScrollView
          ref={mainScrollRef}
          style={[styles.mainScroll, isWideLayout && styles.mainScrollWithSidebar]}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
        <View style={[styles.topBand, !isWideLayout && styles.topBandMobile]}>
          {!isWideLayout && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open navigation"
              onPress={() => setSidebarOpen(true)}
              style={styles.menuButton}
            >
              <Text style={styles.menuButtonText}>☰</Text>
            </Pressable>
          )}
          {!isWideLayout && (
            <>
              <View style={styles.brandMark}><Text style={styles.brandMarkText}>E</Text></View>
              <View style={styles.brandCopy}>
                <Text style={styles.brand}>Examportal</Text>
                <Text style={styles.brandTagline}>STUDENT PREPARATION</Text>
              </View>
            </>
          )}
          <View style={[styles.workspaceBadge, isWideLayout && styles.workspaceBadgeWide]}>
            <Text style={styles.workspaceText}>STUDENT WORKSPACE</Text>
          </View>
          <TextInput
            accessibilityLabel="Search saved resources"
            style={[styles.topSearchInput, !isWideLayout && styles.topSearchInputMobile]}
            value={search}
            onChangeText={setSearch}
            placeholder="Search saved resources..."
            placeholderTextColor="#aab5d0"
            returnKeyType="search"
          />
        </View>

        <View style={[styles.pageHeadingRow, isWideLayout && styles.pageHeadingRowWide]}>
          <View style={styles.headingRow}>
            <View style={styles.headingIcon}><Text style={styles.headingIconText}>▮</Text></View>
            <View style={styles.headingCopy}>
              <Text style={styles.heading}>Bookmarks</Text>
              <Text style={styles.subtitle}>Your saved resources and notes, all in one place.</Text>
            </View>
          </View>
          <View style={[styles.headerActions, isWideLayout && styles.headerActionsWide]}>
            <View style={styles.savedCount}>
              <Text style={styles.savedCountGlyph}>▮</Text>
              <Text style={styles.savedCountText}>{bookmarks.length} saved resources</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setFormError("");
                setActiveModal("resource");
              }}
              style={styles.primaryButton}
            >
              <Text style={styles.primaryButtonText}>＋ Add Resource</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.filtersPanel} onLayout={recordSectionOffset("bookmarks")}>
          <View style={styles.filterPanelTopRow}>
            <Text style={styles.resultsText}>Showing {visibleBookmarks.length} of {bookmarks.length} resources</Text>
          </View>
          <View style={styles.filterSelectRow}>
            {([
              { key: "exam", label: exam },
              { key: "category", label: category },
              { key: "sort", label: sortBy },
              { key: "bulk", label: "Bulk Actions" },
            ] as const).map((item) => (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                accessibilityLabel={
                  item.key === "exam" ? "Filter by examination"
                    : item.key === "category" ? "Filter by category"
                    : item.key === "sort" ? "Sort resources"
                    : "Bulk actions"
                }
                onPress={() => setActiveFilterMenu(item.key)}
                style={[
                  styles.filterSelectButton,
                  isWideLayout ? styles.filterSelectWide : styles.filterSelectNarrow,
                ]}
              >
                <Text numberOfLines={1} style={styles.filterSelectText}>{item.label}</Text>
                <Text style={styles.filterSelectChevron}>⌄</Text>
              </Pressable>
            ))}
          </View>
          <View style={styles.filterHintRow}>
            <Text style={styles.filterHintIcon}>⚡</Text>
            <Text style={styles.filterHintText}>Choose an exam or category to find a saved resource faster.</Text>
          </View>
          {selectionMode && selectedIds.length > 0 && (
            <View style={styles.bulkBar}>
              <Text style={styles.bulkCount}>{selectedIds.length} selected</Text>
              <Pressable onPress={removeSelected} style={styles.bulkDeleteButton}>
                <Text style={styles.bulkDeleteText}>Delete selected</Text>
              </Pressable>
              <Pressable onPress={() => setSelectedIds([])}><Text style={styles.linkText}>Clear</Text></Pressable>
            </View>
          )}
        </View>

        <View style={[styles.resourceGrid, isWideLayout && styles.resourceGridWide]}>
          {visibleBookmarks.map((bookmark) => {
            const colors = examColors[bookmark.exam];
            return (
              <View
                key={bookmark.id}
                style={[
                  styles.bookmarkCard,
                  isWideLayout && styles.bookmarkCardWide,
                  isThreeColumnLayout && styles.bookmarkCardThreeColumn,
                  isWideLayout && styles.bookmarkCardDesktop,
                  { borderLeftColor: colors.accent },
                ]}
              >
                <View style={styles.cardHeader}>
                  <DocumentIcon exam={bookmark.exam} />
                  <View style={styles.cardTitleBlock}>
                    <Text style={[styles.cardType, { color: colors.accent }]}>{bookmark.type}</Text>
                    <Text style={[styles.cardTitle, isThreeColumnLayout && styles.cardTitleThreeColumn]}>{bookmark.title}</Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${bookmark.title}`}
                    onPress={() => confirmRemoveBookmark(bookmark)}
                    style={[styles.deleteButton, isWideLayout && styles.deleteButtonCompact]}
                  >
                    <View style={styles.trashGlyph}>
                      <View style={styles.trashLid} />
                      <View style={styles.trashBody}>
                        <View style={styles.trashLine} />
                        <View style={styles.trashLine} />
                      </View>
                    </View>
                    {!isWideLayout && <Text style={styles.deleteButtonText}>Delete</Text>}
                  </Pressable>
                </View>
                <Text style={[styles.description, isThreeColumnLayout && styles.descriptionThreeColumn]}>{bookmark.description}</Text>
                <View style={styles.cardFooter}>
                  <View style={[styles.examBadge, { backgroundColor: colors.pale }]}>
                    <Text style={[styles.examBadgeText, { color: colors.accent }]}>{bookmark.exam}</Text>
                  </View>
                  <Text style={styles.savedDate}>▦  Saved {bookmark.date}</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => openResource(bookmark)}
                  style={[styles.openButton, isThreeColumnLayout && styles.openButtonThreeColumn]}
                >
                  <Text style={styles.openButtonText}>↗  Open resource  →</Text>
                </Pressable>
              </View>
            );
          })}
          {visibleBookmarks.length === 0 && (
            <View style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No saved resources found</Text>
              <Text style={styles.emptyText}>Try another search, collection, or filter.</Text>
            </View>
          )}
        </View>
        </ScrollView>
      </View>

      <Modal
        visible={sidebarOpen && !isWideLayout}
        transparent
        animationType="fade"
        onRequestClose={() => setSidebarOpen(false)}
      >
        <View style={styles.drawerBackdrop}>
          <View style={styles.drawerPanel}>{renderSidebar(true)}</View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close navigation"
            onPress={() => setSidebarOpen(false)}
            style={styles.drawerDismiss}
          />
        </View>
      </Modal>

      <Modal
        visible={activeFilterMenu !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveFilterMenu(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.filterMenuCard}>
            <View style={styles.modalHeading}>
              <Text style={[styles.modalTitle, styles.filterMenuTitle]}>
                {activeFilterMenu === "exam" ? "Filter by examination"
                  : activeFilterMenu === "category" ? "Filter by category"
                  : activeFilterMenu === "sort" ? "Sort resources"
                  : "Bulk actions"}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close options"
                onPress={() => setActiveFilterMenu(null)}
                style={styles.modalClose}
              >
                <Text style={styles.modalCloseText}>×</Text>
              </Pressable>
            </View>
            <ScrollView>
              {filterMenuOptions.map((option) => (
                <Pressable
                  key={option}
                  accessibilityRole="button"
                  onPress={() => selectFilterOption(option)}
                  style={styles.filterMenuOption}
                >
                  <Text style={styles.filterMenuOptionText}>{option}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal
        visible={activeModal !== null}
        transparent
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeading}>
              <View style={styles.modalHeadingCopy}>
                <Text style={styles.modalTitle}>
                  {activeModal === "resource" ? "Add a saved resource"
                    : activeModal === "folder" ? "Create a collection"
                    : activeModal === "collections" ? "Your collections"
                    : activeModal === "recent" ? "Recently Viewed"
                    : activeModal === "notes" ? "Personal Notes"
                    : selectedResource?.title || "Saved resource"}
                </Text>
                <Text style={styles.modalSubtitle}>
                  {activeModal === "resource" ? "Keep an important study page in your workspace."
                    : activeModal === "folder" ? "Make a folder for resources you want to group."
                    : activeModal === "collections" ? "Choose a collection to filter your saved resources."
                    : activeModal === "recent" ? "Return to the study resources you opened most recently."
                    : activeModal === "notes" ? "Your saved study reminders."
                    : selectedResource?.description}
                </Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Close dialog" onPress={closeModal} style={styles.modalClose}>
                <Text style={styles.modalCloseText}>×</Text>
              </Pressable>
            </View>

            {activeModal === "resource" && (
              <ScrollView keyboardShouldPersistTaps="handled" style={styles.modalForm}>
                <Text style={styles.inputLabel}>Resource title</Text>
                <TextInput
                  value={resourceTitle}
                  onChangeText={(value) => {
                    setResourceTitle(value);
                    setFormError("");
                  }}
                  style={styles.modalInput}
                  placeholder="e.g. NEET Biology Syllabus"
                  placeholderTextColor="#929cb0"
                  maxLength={100}
                />
                <Text style={styles.inputLabel}>Examination</Text>
                <View style={styles.modalChipList}>
                  {exams.map((item) => (
                    <Pressable key={item} onPress={() => setResourceExam(item)} style={[styles.modalChip, resourceExam === item && styles.modalChipSelected]}>
                      <Text style={[styles.modalChipText, resourceExam === item && styles.modalChipTextSelected]}>{item}</Text>
                    </Pressable>
                  ))}
                </View>
                <Text style={styles.inputLabel}>Category</Text>
                <View style={styles.modalCategoryList}>
                  {categories.map((item) => (
                    <Pressable key={item} onPress={() => setResourceCategory(item)} style={[styles.modalChip, resourceCategory === item && styles.modalChipSelected]}>
                      <Text style={[styles.modalChipText, resourceCategory === item && styles.modalChipTextSelected]}>{item}</Text>
                    </Pressable>
                  ))}
                </View>
                <Text style={styles.inputLabel}>Collection</Text>
                <View style={styles.modalChipList}>
                  <Pressable onPress={() => setResourceCollection("")} style={[styles.modalChip, !resourceCollection && styles.modalChipSelected]}>
                    <Text style={[styles.modalChipText, !resourceCollection && styles.modalChipTextSelected]}>Use exam</Text>
                  </Pressable>
                  {customCollections.map((item) => (
                    <Pressable key={item} onPress={() => setResourceCollection(item)} style={[styles.modalChip, resourceCollection === item && styles.modalChipSelected]}>
                      <Text style={[styles.modalChipText, resourceCollection === item && styles.modalChipTextSelected]}>{item}</Text>
                    </Pressable>
                  ))}
                </View>
                <Text style={styles.inputLabel}>Description</Text>
                <TextInput
                  value={resourceDescription}
                  onChangeText={setResourceDescription}
                  style={[styles.modalInput, styles.multilineInput]}
                  placeholder="Add a short note about this resource"
                  placeholderTextColor="#929cb0"
                  multiline
                  maxLength={240}
                />
                {formError ? <Text style={styles.formError}>{formError}</Text> : null}
                <View style={styles.modalActions}>
                  <Pressable onPress={closeModal} style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>Cancel</Text></Pressable>
                  <Pressable onPress={addResource} style={styles.primaryButton}><Text style={styles.primaryButtonText}>Add resource</Text></Pressable>
                </View>
              </ScrollView>
            )}

            {activeModal === "folder" && (
              <View>
                <Text style={styles.inputLabel}>Collection name</Text>
                <TextInput
                  value={collectionName}
                  onChangeText={(value) => {
                    setCollectionName(value);
                    setFormError("");
                  }}
                  style={styles.modalInput}
                  placeholder="e.g. Revision List"
                  placeholderTextColor="#929cb0"
                  maxLength={40}
                />
                {formError ? <Text style={styles.formError}>{formError}</Text> : null}
                <View style={styles.modalActions}>
                  <Pressable onPress={closeModal} style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>Cancel</Text></Pressable>
                  <Pressable onPress={addCollection} style={styles.primaryButton}><Text style={styles.primaryButtonText}>Create folder</Text></Pressable>
                </View>
              </View>
            )}

            {activeModal === "collections" && (
              <ScrollView style={styles.modalList}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    setCollectionName("");
                    setFormError("");
                    setActiveModal("folder");
                  }}
                  style={styles.modalActionButton}
                >
                  <Text style={styles.modalActionButtonText}>＋ Create collection</Text>
                </Pressable>
                {collections.map((name) => {
                  const color = examColors[name as Exam]?.accent || "#7757cf";
                  const count = bookmarks.filter(
                    (bookmark) => (bookmark.collection || bookmark.exam) === name,
                  ).length;
                  return (
                    <Pressable
                      key={name}
                      accessibilityRole="button"
                      onPress={() => {
                        filterByCollection(name);
                        setActiveModal(null);
                      }}
                      style={styles.modalCollectionRow}
                    >
                      <FolderIcon color={color} />
                      <View style={styles.modalListCopy}>
                        <Text style={styles.modalListTitle}>{name}</Text>
                        <Text style={styles.modalListMeta}>
                          {count} {count === 1 ? "resource" : "resources"}
                        </Text>
                      </View>
                      <Text style={styles.listArrow}>›</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}

            {activeModal === "recent" && (
              <ScrollView style={styles.modalList}>
                {allRecentlyViewed.length > 0 ? allRecentlyViewed.map((bookmark) => (
                  <Pressable
                    key={bookmark.id}
                    accessibilityRole="button"
                    onPress={() => openResource(bookmark)}
                    style={styles.modalCollectionRow}
                  >
                    <DocumentIcon exam={bookmark.exam} />
                    <View style={styles.modalListCopy}>
                      <Text numberOfLines={1} style={styles.modalListTitle}>{bookmark.title}</Text>
                      <Text style={styles.modalListMeta}>
                        {bookmark.exam} · Saved {bookmark.date}
                      </Text>
                    </View>
                    <Text style={styles.listArrow}>›</Text>
                  </Pressable>
                )) : (
                  <Text style={styles.panelEmpty}>Open a saved resource to see it here.</Text>
                )}
              </ScrollView>
            )}

            {activeModal === "notes" && (
              <ScrollView style={styles.notesList}>
                {initialNotes.map((note) => (
                  <View key={note.title} style={styles.noteDetail}>
                    <View style={styles.noteDetailMetaRow}>
                      <Text style={[styles.noteDetailExam, { color: examColors[note.exam].accent }]}>
                        {note.exam}
                      </Text>
                      <Text style={styles.noteDetailSection}>{note.section}</Text>
                      <Text style={styles.noteDetailCategory}>{note.category}</Text>
                    </View>
                    <Text style={styles.noteDetailTitle}>{note.title}</Text>
                    <Text style={styles.noteDetailText}>{note.detail}</Text>
                    {note.reminders.map((reminder) => (
                      <Text key={reminder} style={styles.noteReminder}>• {reminder}</Text>
                    ))}
                    <Text style={styles.noteDetailMeta}>Updated {note.updated}</Text>
                  </View>
                ))}
              </ScrollView>
            )}

            {activeModal === "detail" && selectedResource && (
              <View>
                <View style={styles.detailMeta}>
                  <Text style={[styles.detailCategory, { color: examColors[selectedResource.exam].accent }]}>{selectedResource.type}</Text>
                  <Text style={styles.detailDescription}>{selectedResource.description}</Text>
                </View>
                <View style={styles.detailInfoRow}>
                  <Text style={styles.detailInfoLabel}>Examination</Text>
                  <Text style={styles.detailInfoValue}>{selectedResource.exam}</Text>
                </View>
                <View style={styles.detailInfoRow}>
                  <Text style={styles.detailInfoLabel}>Saved on</Text>
                  <Text style={styles.detailInfoValue}>{selectedResource.date}</Text>
                </View>
                <Pressable onPress={closeModal} style={[styles.primaryButton, styles.detailCloseButton]}>
                  <Text style={styles.primaryButtonText}>Back to Bookmarks</Text>
                </Pressable>
              </View>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        visible={bookmarkPendingDeletion !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setBookmarkPendingDeletion(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeading}>
              <View style={styles.modalHeadingCopy}>
                <Text style={styles.modalTitle}>Delete bookmark?</Text>
                <Text style={styles.modalSubtitle}>
                  Are you sure you want to delete "{bookmarkPendingDeletion?.title}" from your bookmarks? This action cannot be undone.
                </Text>
              </View>
            </View>
            <View style={styles.modalActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setBookmarkPendingDeletion(null)}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={deletePendingBookmark}
                style={[styles.primaryButton, styles.deleteConfirmButton]}
              >
                <Text style={styles.deleteConfirmButtonText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}



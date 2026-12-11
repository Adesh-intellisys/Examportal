import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  type PressableProps,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import type { ScheduledExam } from "../../services/scheduleService";

type Props = {
  bookings: ScheduledExam[];
  onSchedule: (booking: ScheduledExam) => Promise<string | null>;
  onViewSchedule: () => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
};

/* =========================================================
   Schedule data + helpers (kept in this file so the screen
   only needs the ScheduledExam type from the service)
========================================================= */

type SlotStatus = "available" | "limited" | "full";
type TimeSlot = { value: string; remaining: number };

const exams: string[] = ["JEE Main", "JEE Advanced", "NEET", "MHT CET", "FMGE"];
const steps: string[] = ["Select Exam", "Select Date", "Select Time", "Confirm"];

const SLOT_CAPACITY = 30;
const LIMITED_SEATS_THRESHOLD = 5;

const timeSlots: TimeSlot[] = [
  { value: "09:00", remaining: 18 },
  { value: "10:00", remaining: 4 },
  { value: "11:00", remaining: 0 },
  { value: "12:00", remaining: 12 },
  { value: "14:00", remaining: 5 },
  { value: "16:00", remaining: 2 },
];

const getSlotStatus = (remaining: number): SlotStatus => {
  if (remaining === 0) return "full";
  if (remaining <= LIMITED_SEATS_THRESHOLD) return "limited";
  return "available";
};

const pad = (value: number): string => String(value).padStart(2, "0");

const toDateInput = (date: Date): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const getToday = (): string => toDateInput(new Date());

const formatDate = (value: string): string => {
  if (!value) return "";
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatTime = (value: string): string => {
  const [hours, minutes] = value.split(":").map(Number);
  if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return "";
  const period = hours >= 12 ? "pm" : "am";
  const displayHours = hours % 12 || 12;
  return `${String(displayHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} ${period}`;
};

const isValidDate = (value: string): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

const EXAM_ICONS: Record<string, string> = {
  "JEE Main": "🏆",
  "JEE Advanced": "🏆",
  NEET: "🩺",
  "MHT CET": "📊",
  FMGE: "📄",
};

const stepMeta = [
  { icon: "📅", title: "Select Exam", text: "Choose the exam you want to schedule for." },
  { icon: "📅", title: "Select Date", text: "Pick the day you want to take your exam." },
  { icon: "⏰", title: "Select Time", text: "Choose a time slot that works for you." },
  { icon: "✅", title: "Confirm Your Exam", text: "Review your details before confirming." },
];

const FEATURES = [
  { icon: "🛡️", title: "Secure & Trusted", text: "Your data is safe with us" },
  { icon: "🎧", title: "24/7 Support", text: "We are here to help" },
  { icon: "⚡", title: "Easy & Fast Booking", text: "Schedule in just a few clicks" },
];

const statusIsInactive = (status: ScheduledExam["status"]) =>
  status === "Canceled" || status === "Completed";

/* =========================================================
   Animation helpers (React Native Animated, no extra libs)
========================================================= */

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Fades + slides its children in once, after an optional delay. */
function Reveal({
  children,
  delay = 0,
  from = 22,
  axis = "y",
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  from?: number;
  axis?: "x" | "y";
  style?: StyleProp<ViewStyle>;
}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 520,
      delay,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [delay, progress]);

  const offset = progress.interpolate({ inputRange: [0, 1], outputRange: [from, 0] });

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: progress,
          transform: axis === "y" ? [{ translateY: offset }] : [{ translateX: offset }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/** Slides the step content in from the right (forward) or left (back). */
function StepPanel({
  children,
  direction,
}: {
  children: React.ReactNode;
  direction: "forward" | "back";
}) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [progress]);

  const from = direction === "forward" ? 36 : -36;
  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [from, 0] });

  return (
    <Animated.View style={{ opacity: progress, transform: [{ translateX }] }}>
      {children}
    </Animated.View>
  );
}

/** Pressable that springs down on press and back up on release. */
function PressScale({
  style,
  children,
  ...rest
}: PressableProps & { style?: StyleProp<ViewStyle>; children?: React.ReactNode }) {
  const scale = useRef(new Animated.Value(1)).current;

  const animate = (toValue: number) =>
    Animated.spring(scale, { toValue, friction: 6, tension: 220, useNativeDriver: true }).start();

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(event) => {
        animate(0.95);
        rest.onPressIn?.(event);
      }}
      onPressOut={(event) => {
        animate(1);
        rest.onPressOut?.(event);
      }}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}

/** Looping vertical float, used on the hero art. */
function Float({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  const value = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(value, { toValue: 1, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(value, { toValue: 0, duration: 2600, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [value]);

  const translateY = value.interpolate({ inputRange: [0, 1], outputRange: [0, -10] });
  const rotate = value.interpolate({ inputRange: [0, 1], outputRange: ["-4deg", "4deg"] });

  return <Animated.View style={[style, { transform: [{ translateY }, { rotate }] }]}>{children}</Animated.View>;
}

/** Progress line between two steps that animates its fill. */
function Connector({ fill }: { fill: number }) {
  const value = useRef(new Animated.Value(fill)).current;

  useEffect(() => {
    Animated.timing(value, {
      toValue: fill,
      duration: 600,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // animating width
    }).start();
  }, [fill, value]);

  const width = value.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] });

  return (
    <View style={styles.connectorTrack}>
      <Animated.View style={[styles.connectorFill, { width }]} />
    </View>
  );
}

/** Circle that pops in when it becomes complete / current. */
function StepCircle({ filled, current, children }: { filled: boolean; current: boolean; children: React.ReactNode }) {
  const scale = useRef(new Animated.Value(1)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(scale, { toValue: current ? 1.12 : 1, friction: 5, tension: 160, useNativeDriver: true }).start();
  }, [current, scale]);

  useEffect(() => {
    if (!current) {
      pulse.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [current, pulse]);

  const ringScale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.55] });
  const ringOpacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] });

  return (
    <Animated.View style={[styles.stepCircleWrap, { transform: [{ scale }] }]}>
      {current && (
        <Animated.View
          pointerEvents="none"
          style={[styles.stepRing, { opacity: ringOpacity, transform: [{ scale: ringScale }] }]}
        />
      )}
      <View style={[styles.stepCircle, filled && styles.stepCircleActive, current && styles.stepCircleCurrent]}>
        {children}
      </View>
    </Animated.View>
  );
}

/* =========================================================
   Screen
========================================================= */

export default function ScheduleExamScreen({
  bookings,
  onSchedule,
  onViewSchedule,
  searchValue,
  onSearchChange,
}: Props) {
  const [exam, setExam] = useState("JEE Main");
  const [mode, setMode] = useState("Online");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [localSearch, setLocalSearch] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [scheduled, setScheduled] = useState(false);
  const [saving, setSaving] = useState(false);

  const shake = useRef(new Animated.Value(0)).current;

  const search = searchValue ?? localSearch;
  const changeSearch = onSearchChange ?? setLocalSearch;
  const filteredExams = exams.filter((item: string) =>
    item.toLowerCase().includes(search.trim().toLowerCase())
  );
  const meta = stepMeta[step - 1];

  /** Shows an error and shakes the message box. */
  const showError = (text: string) => {
    setMessage(text);
    shake.setValue(0);
    Animated.sequence([
      Animated.timing(shake, { toValue: 1, duration: 70, useNativeDriver: true }),
      Animated.timing(shake, { toValue: -1, duration: 70, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0.6, duration: 70, useNativeDriver: true }),
      Animated.timing(shake, { toValue: 0, duration: 70, useNativeDriver: true }),
    ]).start();
  };

  const validateStep = () => {
    if (step === 1 && !exam) return "Please select an exam.";
    if (step === 2 && !isValidDate(date)) return "Please select an exam date.";
    if (step === 2 && date < getToday()) return "Please select today or a future date.";
    if (step === 3 && !time) return "Please select an exam time.";
    if (step >= 3 && new Date(`${date}T${time}:00`).getTime() <= Date.now()) {
      return "This time has already passed. Please select a later time or date.";
    }
    if (
      step === 4 &&
      (!exam || !mode || !isValidDate(date) || date < getToday() || !time)
    ) {
      return "Review and complete all exam details before confirming.";
    }
    if (
      (step === 3 || step === 4) &&
      timeSlots.find((slot: TimeSlot) => slot.value === time)?.remaining === 0
    ) {
      return "This time slot is full. Please select another time.";
    }
    return "";
  };

  const continueFlow = () => {
    const error = validateStep();
    if (error) {
      showError(error);
      return;
    }
    setMessage("");
    setPickerOpen(false);
    setDirection("forward");
    setStep((current) => Math.min(current + 1, 4));
  };

  const goBack = () => {
    setMessage("");
    setPickerOpen(false);
    setDirection("back");
    setStep((current) => Math.max(current - 1, 1));
  };

  const selectDate = (value: string) => {
    setDate(value);
    setPickerOpen(false);
    setMessage("");
  };

  const confirmSchedule = async () => {
    const error = validateStep();
    if (error) {
      showError(error);
      return;
    }

    const candidate = new Date(`${date}T${time}:00`);
    const conflict = bookings.some((booking) => {
      if (statusIsInactive(booking.status) || !isValidDate(booking.date)) return false;
      const [hours, minutes] = booking.time.split(":").map(Number);
      if (!Number.isInteger(hours) || !Number.isInteger(minutes)) return false;
      const existing = new Date(`${booking.date}T${booking.time}:00`);
      return (
        !Number.isNaN(existing.getTime()) &&
        Math.abs(existing.getTime() - candidate.getTime()) < 60 * 60 * 1000
      );
    });

    if (conflict) {
      showError("Another exam is scheduled within one hour of this time.");
      return;
    }

    setSaving(true);
    const id =
      typeof globalThis.crypto?.randomUUID === "function"
        ? globalThis.crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const saveError = await onSchedule({
      id,
      exam,
      mode,
      date,
      time,
      status: "Scheduled",
    });
    setSaving(false);

    if (saveError) {
      showError(saveError);
      return;
    }

    setMessage("");
    setScheduled(true);
  };

  const reset = () => {
    setExam("JEE Main");
    setMode("Online");
    setDate("");
    setTime("");
    setStep(1);
    setDirection("forward");
    changeSearch("");
    setMessage("");
    setScheduled(false);
    setPickerOpen(false);
  };

  const shakeX = shake.interpolate({ inputRange: [-1, 1], outputRange: [-7, 7] });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {/* HERO */}
      <Reveal style={styles.hero}>
        <View style={styles.heroText}>
          <Text style={styles.title}>
            Schedule <Text style={styles.titleAccent}>Exam</Text>
          </Text>
          <Text style={styles.subtitle}>Book your exam in a few simple steps.</Text>
        </View>
        <Float style={styles.heroArtWrap}>
          <Text style={styles.heroArt}>🎓</Text>
        </Float>
        <View style={styles.heroWave} />
      </Reveal>

      {/* PROGRESS */}
      <View style={styles.progress}>
        {steps.map((label: string, index: number) => {
          const number = index + 1;
          const complete = scheduled || number < step;
          const current = !scheduled && number === step;
          const filled = complete || current;
          return (
            <Reveal key={label} delay={150 + index * 80} from={14} style={styles.progressItem}>
              {index < steps.length - 1 && <Connector fill={complete ? 1 : current ? 0.5 : 0} />}
              <StepCircle filled={filled} current={current}>
                <Text style={[styles.stepNumber, filled && styles.stepNumberActive]}>
                  {complete ? "✓" : number}
                </Text>
              </StepCircle>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.stepLabel, current && styles.stepLabelCurrent]}
              >
                {label}
              </Text>
            </Reveal>
          );
        })}
      </View>

      {/* MAIN CARD */}
      <Reveal delay={350} from={30} style={styles.card}>
        {scheduled ? (
          <SuccessView
            exam={exam}
            mode={mode}
            date={date}
            time={time}
            onReset={reset}
            onViewSchedule={onViewSchedule}
          />
        ) : (
          <>
            <StepPanel key={step} direction={direction}>
              <View style={styles.cardHead}>
                <View style={styles.cardHeadIcon}>
                  <Text style={styles.cardHeadEmoji}>{meta.icon}</Text>
                </View>
                <View style={styles.cardHeadText}>
                  <Text style={styles.cardTitle}>{meta.title}</Text>
                  <Text style={styles.cardSubtitle}>{meta.text}</Text>
                </View>
              </View>

              {step === 1 && (
                <View>
                  {Platform.OS !== "web" ? (
                    <TextInput
                      accessibilityLabel="Search exams"
                      placeholder="Search exams..."
                      placeholderTextColor="#66728C"
                      value={search}
                      onChangeText={changeSearch}
                      style={styles.search}
                    />
                  ) : null}
                  <View style={styles.optionGrid}>
                    {filteredExams.length ? (
                      filteredExams.map((item: string, index: number) => (
                        <Reveal key={item} delay={index * 70} from={16}>
                          <Option
                            icon={EXAM_ICONS[item]}
                            label={item}
                            selected={exam === item}
                            compact={Platform.OS !== "web"}
                            onPress={() => {
                              setExam(item);
                              setMessage("");
                            }}
                          />
                        </Reveal>
                      ))
                    ) : (
                      <Text style={styles.emptyText}>No matching exams found.</Text>
                    )}
                  </View>
                </View>
              )}

              {step === 2 && (
                <View>
                  <Text style={styles.label}>Exam date</Text>
                  {pickerOpen ? <Calendar value={date} onSelect={selectDate} /> : null}
                  <PressScale
                    accessibilityRole="button"
                    onPress={() => setPickerOpen((open) => !open)}
                    style={styles.dateButton}
                  >
                    <Text style={styles.dateIcon}>📅</Text>
                    <Text style={styles.dateText}>{date ? formatDate(date) : "Choose a date"}</Text>
                    <Text style={styles.linkText}>Select</Text>
                  </PressScale>
                </View>
              )}

              {step === 3 && (
                <View>
                  <View style={styles.optionGrid}>
                    {timeSlots.map((slot: TimeSlot, index: number) => (
                      <Reveal key={slot.value} delay={index * 60} from={16}>
                        <TimeSlotOption
                          value={slot.value}
                          remaining={slot.remaining}
                          selected={time === slot.value}
                          onPress={() => {
                            setTime(slot.value);
                            setMessage("");
                          }}
                        />
                      </Reveal>
                    ))}
                  </View>
                  <Text style={styles.availabilityNote}>
                    Demo availability only; seat counts are sample data, not live reservations.
                  </Text>
                </View>
              )}

              {step === 4 && (
                <View style={styles.summary}>
                  <SummaryItem label="Selected Exam" value={exam} />
                  <SummaryItem label="Exam Mode" value={mode} />
                  <SummaryItem label="Exam Date" value={formatDate(date)} />
                  <SummaryItem label="Exam Time" value={formatTime(time)} />
                  <SummaryItem
                    label="Slot Availability"
                    value={`${timeSlots.find((slot: TimeSlot) => slot.value === time)?.remaining ?? 0} of ${SLOT_CAPACITY} seats remaining`}
                  />
                </View>
              )}

              {step > 1 && step < 4 && (
                <View style={styles.chips}>
                  <Chip text={`${EXAM_ICONS[exam] ?? "🏆"} ${exam}`} />
                  {step > 2 && date ? <Chip text={`📅 ${formatDate(date)}`} /> : null}
                </View>
              )}
            </StepPanel>

            {message ? (
              <Animated.View style={[styles.messageBox, { transform: [{ translateX: shakeX }] }]}>
                <Text accessibilityRole="alert" style={styles.messageText}>
                  {message}
                </Text>
              </Animated.View>
            ) : null}

            <View style={styles.actions}>
              {step > 1 ? (
                <PressScale
                  accessibilityRole="button"
                  onPress={goBack}
                  style={[styles.secondaryButton, styles.previousButton]}
                >
                  <Text style={styles.secondaryButtonText}>← Previous</Text>
                </PressScale>
              ) : null}
              <PressScale
                accessibilityRole="button"
                disabled={saving}
                onPress={step < 4 ? continueFlow : confirmSchedule}
                style={[styles.primaryButton, saving && styles.disabledButton]}
              >
                <Text style={styles.primaryButtonText}>
                  {saving
                    ? "Saving..."
                    : step < 4
                      ? "Continue  →"
                      : "Confirm & Schedule Exam  →"}
                </Text>
              </PressScale>
            </View>
          </>
        )}
      </Reveal>

      {/* FEATURES STRIP */}
      <Reveal delay={550} from={26} style={styles.features}>
        {FEATURES.map((feature, index: number) => (
          <Reveal
            key={feature.title}
            delay={700 + index * 110}
            from={16}
            style={[styles.feature, index > 0 && styles.featureDivider]}
          >
            <Text style={styles.featureIcon}>{feature.icon}</Text>
            <Text style={styles.featureTitle}>{feature.title}</Text>
            <Text style={styles.featureText}>{feature.text}</Text>
          </Reveal>
        ))}
      </Reveal>
    </ScrollView>
  );
}

/* =========================================================
   Success view
========================================================= */

function SuccessView({
  exam,
  mode,
  date,
  time,
  onReset,
  onViewSchedule,
}: {
  exam: string;
  mode: string;
  date: string;
  time: string;
  onReset: () => void;
  onViewSchedule: () => void;
}) {
  const pop = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.spring(pop, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }).start();
  }, [pop]);

  return (
    <View style={styles.success}>
      <Animated.View style={[styles.successIcon, { opacity: pop, transform: [{ scale: pop }] }]}>
        <Text style={styles.successCheck}>✓</Text>
      </Animated.View>
      <Reveal delay={250} from={14}>
        <Text style={[styles.cardTitle, styles.centerText]}>Exam Scheduled Successfully!</Text>
        <Text style={[styles.subtitle, styles.centerText]}>Your {exam} exam has been scheduled.</Text>
      </Reveal>
      <Reveal delay={400} from={18} style={styles.summaryWrap}>
        <View style={styles.summary}>
          <SummaryItem label="Exam" value={exam} />
          <SummaryItem label="Mode" value={mode} />
          <SummaryItem label="Date" value={formatDate(date)} />
          <SummaryItem label="Time" value={formatTime(time)} />
        </View>
      </Reveal>
      <View style={styles.actions}>
        <PressScale accessibilityRole="button" onPress={onReset} style={styles.secondaryButton}>
          <Text style={styles.secondaryButtonText}>+ Schedule Another</Text>
        </PressScale>
        <PressScale accessibilityRole="button" onPress={onViewSchedule} style={styles.primaryButton}>
          <Text style={styles.primaryButtonText}>View My Schedule  →</Text>
        </PressScale>
      </View>
    </View>
  );
}

/* =========================================================
   Small components
========================================================= */

function Option({
  icon,
  label,
  selected,
  onPress,
  compact = false,
}: {
  icon?: string;
  label: string;
  selected: boolean;
  onPress: () => void;
  compact?: boolean;
}) {
  const check = useRef(new Animated.Value(selected ? 1 : 0)).current;

  useEffect(() => {
    Animated.spring(check, { toValue: selected ? 1 : 0, friction: 4, tension: 200, useNativeDriver: true }).start();
  }, [selected, check]);

  return (
    <PressScale
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.option,
        compact && styles.optionCompact,
        selected && styles.optionSelected,
      ]}
    >
      {icon ? (
        <Text style={[styles.optionIcon, compact && styles.optionIconCompact]}>{icon}</Text>
      ) : null}
      <Text
        style={[
          styles.optionText,
          compact && styles.optionTextCompact,
          selected && styles.optionTextSelected,
        ]}
      >
        {label}
      </Text>
      {selected ? (
        <Animated.View
          style={[
            styles.optionCheck,
            compact && styles.optionCheckCompact,
            { opacity: check, transform: [{ scale: check }] },
          ]}
        >
          <Text style={[styles.optionCheckText, compact && styles.optionCheckTextCompact]}>✓</Text>
        </Animated.View>
      ) : null}
    </PressScale>
  );
}

/** Month calendar. Past dates are disabled. Works on web, Android and iOS. */
function Calendar({ value, onSelect }: { value: string; onSelect: (value: string) => void }) {
  const start = isValidDate(value) ? new Date(`${value}T00:00:00`) : new Date();
  const [month, setMonth] = useState(() => new Date(start.getFullYear(), start.getMonth(), 1));
  const today = getToday();
  const year = month.getFullYear();
  const index = month.getMonth();
  const leading = month.getDay();
  const days = new Date(year, index + 1, 0).getDate();
  const cells = Array.from({ length: Math.ceil((leading + days) / 7) * 7 }, (_, i) => {
    const day = i - leading + 1;
    return day >= 1 && day <= days ? day : null;
  });
  const canGoBack = `${year}-${pad(index + 1)}` > today.slice(0, 7);

  return (
    <View style={styles.calendar}>
      <View style={styles.calendarHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Previous month"
          disabled={!canGoBack}
          onPress={() => setMonth(new Date(year, index - 1, 1))}
          style={[styles.calendarNav, !canGoBack && styles.calendarDisabled]}
        >
          <Text style={styles.calendarNavText}>‹</Text>
        </Pressable>
        <Text style={styles.calendarTitle}>
          {month.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Next month"
          onPress={() => setMonth(new Date(year, index + 1, 1))}
          style={styles.calendarNav}
        >
          <Text style={styles.calendarNavText}>›</Text>
        </Pressable>
      </View>
      <View style={styles.calendarGrid}>
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((name) => (
          <Text key={name} style={styles.calendarWeekday}>{name}</Text>
        ))}
        {cells.map((day, i) => {
          if (!day) return <View key={`empty-${i}`} style={styles.calendarCell} />;
          const key = toDateInput(new Date(year, index, day));
          const disabled = key < today;
          const selected = key === value;
          return (
            <View key={key} style={styles.calendarCell}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={formatDate(key)}
                accessibilityState={{ selected, disabled }}
                disabled={disabled}
                onPress={() => onSelect(key)}
                style={[
                  styles.calendarDay,
                  key === today && styles.calendarToday,
                  selected && styles.calendarSelected,
                ]}
              >
                <Text
                  style={[
                    styles.calendarDayText,
                    disabled && styles.calendarDisabled,
                    selected && styles.calendarSelectedText,
                  ]}
                >
                  {day}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function Chip({ text }: { text: string }) {
  return (
    <Reveal from={8}>
      <View style={styles.chip}>
        <Text style={styles.chipText}>{text}</Text>
      </View>
    </Reveal>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.summaryItem}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={styles.summaryValue}>{value}</Text>
    </View>
  );
}

function TimeSlotOption({
  value,
  remaining,
  selected,
  onPress,
}: {
  value: string;
  remaining: number;
  selected: boolean;
  onPress: () => void;
}) {
  const status = getSlotStatus(remaining);
  const full = status === "full";

  return (
    <PressScale
      accessibilityRole="button"
      accessibilityLabel={`${formatTime(value)}: ${
        full
          ? "Full"
          : `${status === "limited" ? "Limited seats" : "Available"}, ${remaining} of ${SLOT_CAPACITY} seats remaining`
      }`}
      accessibilityState={{ selected, disabled: full }}
      disabled={full}
      onPress={onPress}
      style={[
        styles.option,
        styles.slotOption,
        selected && styles.slotSelected,
        full && styles.slotOptionFull,
      ]}
    >
      <Text style={styles.slotTime}>{formatTime(value)}</Text>
      <Text
        style={[
          styles.slotAvailability,
          status === "available"
            ? styles.slotAvailability_available
            : status === "limited"
              ? styles.slotAvailability_limited
              : styles.slotAvailability_full,
        ]}
      >
        {full
          ? "Full"
          : status === "limited"
            ? `Limited · ${remaining} left`
            : `Available · ${remaining} left`}
      </Text>
    </PressScale>
  );
}

/* =========================================================
   Styles (fluid, full width)
========================================================= */

const PURPLE = "#6957FF";
const DEEP = "#4636D8";
const NAVY = "#102344";
const MUTED = "#66728C";
const BORDER = "#DCE2F2";

const styles = StyleSheet.create({
  screen: { flex: 1, width: "100%", backgroundColor: "#F7F8FF" },
  content: { width: "100%", padding: 16, paddingBottom: 40 },

  /* hero */
  hero: {
    backgroundColor: "#ECE8FF",
    borderRadius: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
    minHeight: 140,
    overflow: "hidden",
    paddingHorizontal: 22,
    paddingVertical: 24,
  },
  heroText: { flex: 1, zIndex: 1 },
  heroArtWrap: { zIndex: 1 },
  heroArt: { fontSize: 68 },
  heroWave: {
    position: "absolute",
    right: -60,
    bottom: -70,
    width: 280,
    height: 120,
    borderRadius: 140,
    backgroundColor: "rgba(105,87,255,0.22)",
  },
  title: { color: NAVY, fontSize: 32, fontWeight: "800" },
  titleAccent: { color: PURPLE },
  subtitle: { color: "#4C5878", fontSize: 14, lineHeight: 21, marginTop: 6 },
  centerText: { textAlign: "center" },

  /* progress */
  progress: { flexDirection: "row", marginBottom: 22 },
  progressItem: { alignItems: "center", flex: 1 },
  connectorTrack: {
    position: "absolute",
    top: 18,
    left: "50%",
    width: "100%",
    height: 3,
    borderRadius: 3,
    backgroundColor: "#D9D3F7",
    overflow: "hidden",
  },
  connectorFill: { height: 3, backgroundColor: DEEP },
  stepCircleWrap: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  stepRing: {
    position: "absolute",
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
    borderColor: PURPLE,
  },
  stepCircle: {
    width: 38,
    height: 38,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 19,
    borderWidth: 2,
    borderColor: "#CFC8FF",
    backgroundColor: "#FFFFFF",
  },
  stepCircleActive: { backgroundColor: PURPLE, borderColor: DEEP },
  stepCircleCurrent: {
    shadowColor: PURPLE,
    shadowOpacity: 0.4,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  stepNumber: { color: DEEP, fontSize: 14, fontWeight: "800" },
  stepNumberActive: { color: "#FFFFFF" },
  stepLabel: { color: NAVY, fontSize: 12, fontWeight: "600", marginTop: 8, textAlign: "center", maxWidth: "95%" },
  stepLabelCurrent: { color: DEEP, fontWeight: "800" },

  /* card */
  card: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderColor: BORDER,
    borderWidth: 1,
    borderRadius: 22,
    padding: 18,
    shadowColor: "#101D42",
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  cardHead: { alignItems: "center", flexDirection: "row", gap: 14, marginBottom: 18 },
  cardHeadIcon: {
    width: 56,
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 17,
    backgroundColor: PURPLE,
  },
  cardHeadEmoji: { fontSize: 26 },
  cardHeadText: { flex: 1 },
  cardTitle: { color: NAVY, fontSize: 21, fontWeight: "800" },
  cardSubtitle: { color: NAVY, fontSize: 14, lineHeight: 20, marginTop: 3 },

  label: { color: NAVY, fontSize: 15, fontWeight: "700", marginBottom: 12 },
  search: {
    backgroundColor: "#FFFFFF",
    borderColor: BORDER,
    borderWidth: 1,
    borderRadius: 12,
    color: NAVY,
    fontSize: 14,
    paddingHorizontal: 13,
    paddingVertical: 11,
    marginBottom: 14,
  },

  /* options */
  optionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  option: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    minHeight: 52,
    borderColor: BORDER,
    borderWidth: 1.5,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  optionCompact: { gap: 7, minHeight: 44, paddingHorizontal: 11, paddingVertical: 8 },
  optionSelected: { borderColor: DEEP, backgroundColor: PURPLE },
  optionIcon: { fontSize: 18 },
  optionIconCompact: { fontSize: 16 },
  optionText: { color: NAVY, fontSize: 14, fontWeight: "700" },
  optionTextCompact: { fontSize: 13 },
  optionTextSelected: { color: "#FFFFFF" },
  optionCheck: {
    width: 22,
    height: 22,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
  },
  optionCheckCompact: { width: 18, height: 18, borderRadius: 9 },
  optionCheckText: { color: PURPLE, fontSize: 13, fontWeight: "900" },
  optionCheckTextCompact: { fontSize: 11 },

  /* time slots */
  slotOption: { flexDirection: "column", alignItems: "flex-start", gap: 4, minWidth: 142 },
  slotSelected: { borderColor: PURPLE, backgroundColor: "#EFEBFF" },
  slotOptionFull: { opacity: 0.55 },
  slotTime: { color: NAVY, fontSize: 15, fontWeight: "800" },
  slotAvailability: { fontSize: 11, fontWeight: "700" },
  slotAvailability_available: { color: "#178052" },
  slotAvailability_limited: { color: "#A65B00" },
  slotAvailability_full: { color: "#A83333" },
  availabilityNote: { color: MUTED, fontSize: 11, lineHeight: 16, marginTop: 12 },
  emptyText: { color: MUTED, fontSize: 13, paddingVertical: 12 },

  /* date */
  dateButton: {
    minHeight: 54,
    flexDirection: "row",
    alignItems: "center",
    borderColor: BORDER,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  dateIcon: { fontSize: 20, marginRight: 12 },
  dateText: { color: NAVY, flex: 1, fontSize: 14, fontWeight: "600" },
  linkText: { color: PURPLE, fontSize: 13, fontWeight: "700" },

  /* calendar */
  calendar: { alignSelf: "flex-start", width: "100%", maxWidth: 252, borderColor: BORDER, borderWidth: 1, borderRadius: 12, marginBottom: 10, padding: 8 },
  calendarHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 6 },
  calendarNav: { width: 26, height: 26, alignItems: "center", justifyContent: "center", borderColor: BORDER, borderWidth: 1, borderRadius: 8 },
  calendarNavText: { color: PURPLE, fontSize: 17, lineHeight: 19 },
  calendarTitle: { color: NAVY, fontSize: 13, fontWeight: "800" },
  calendarGrid: { flexDirection: "row", flexWrap: "wrap" },
  calendarWeekday: { width: "14.28%", textAlign: "center", color: MUTED, fontSize: 9, fontWeight: "700", paddingBottom: 3 },
  calendarCell: { width: "14.28%", height: 28, alignItems: "center", justifyContent: "center" },
  calendarDay: { width: 26, height: 26, borderRadius: 13, alignItems: "center", justifyContent: "center" },
  calendarToday: { borderColor: PURPLE, borderWidth: 1.5 },
  calendarSelected: { backgroundColor: PURPLE },
  calendarDayText: { color: NAVY, fontSize: 11, fontWeight: "600" },
  calendarSelectedText: { color: "#FFFFFF" },
  calendarDisabled: { opacity: 0.3 },

  /* chips */
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 18 },
  chip: { backgroundColor: "#EFEBFF", borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  chipText: { color: PURPLE, fontSize: 13, fontWeight: "700" },

  /* summary */
  summaryWrap: { alignSelf: "stretch" },
  summary: {
    backgroundColor: "#F7F8FF",
    borderColor: BORDER,
    borderWidth: 1,
    borderRadius: 14,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
    marginTop: 6,
    padding: 16,
    alignSelf: "stretch",
  },
  summaryItem: { minWidth: "42%", flexGrow: 1 },
  summaryLabel: { color: MUTED, fontSize: 12 },
  summaryValue: { color: NAVY, fontSize: 14, fontWeight: "700", marginTop: 5 },

  /* buttons */
  actions: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "nowrap",
    gap: 10,
    justifyContent: "space-between",
    marginTop: 22,
    alignSelf: "stretch",
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: DEEP,
    borderRadius: 14,
    flex: 1,
    justifyContent: "center",
    minHeight: 52,
    minWidth: 0,
    paddingHorizontal: 8,
    shadowColor: DEEP,
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  primaryButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700", textAlign: "center" },
  secondaryButton: {
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderColor: BORDER,
    borderWidth: 1.5,
    borderRadius: 14,
    justifyContent: "center",
    minHeight: 52,
    paddingHorizontal: 18,
  },
  previousButton: { flex: 1, borderColor: "#007AFF", borderWidth: 1.5 },
  secondaryButtonText: { color: PURPLE, fontSize: 14, fontWeight: "700" },
  disabledButton: { opacity: 0.6 },

  messageBox: {
    backgroundColor: "#FFF1F0",
    borderColor: "#F2B8B5",
    borderWidth: 1,
    borderRadius: 12,
    marginTop: 16,
    padding: 12,
  },
  messageText: { color: "#C0392B", fontSize: 13, lineHeight: 19 },

  /* success */
  success: { alignItems: "center" },
  successIcon: {
    alignItems: "center",
    backgroundColor: "#00B894",
    borderRadius: 40,
    height: 80,
    justifyContent: "center",
    width: 80,
    marginBottom: 16,
  },
  successCheck: { color: "#FFFFFF", fontSize: 38, fontWeight: "800" },

  /* features */
  features: {
    width: "100%",
    backgroundColor: "#EEEAFF",
    borderRadius: 20,
    flexDirection: "row",
    marginTop: 20,
    paddingVertical: 16,
    paddingHorizontal: 6,
  },
  feature: { alignItems: "center", flex: 1, paddingHorizontal: 6 },
  featureDivider: { borderLeftColor: "rgba(105,87,255,0.22)", borderLeftWidth: 1.5 },
  featureIcon: { fontSize: 26 },
  featureTitle: { color: NAVY, fontSize: 12, fontWeight: "800", marginTop: 6, textAlign: "center" },
  featureText: { color: MUTED, fontSize: 10, lineHeight: 14, marginTop: 2, textAlign: "center" },
});

import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import colors from "../../theme/colors";
import { MockQuestion } from "../../types/mockTest";

interface Props {
  question: MockQuestion;
  questionNumber: number;
  totalQuestions: number;
  selectedAnswer: string | null;
  onSelect: (answer: string) => void;
}

export default function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedAnswer,
  onSelect,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.questionNumber}>
          QUESTION {questionNumber} OF {totalQuestions}
        </Text>
        <Text style={styles.subject}>{question.subject}</Text>
      </View>

      <View style={styles.marksRow}>
        <Text style={styles.marks}>
          +{question.marks} Marks
        </Text>
        <Text style={styles.negative}>
          -{question.negativeMarks} Negative
        </Text>
      </View>

      <Text style={styles.questionText}>
        {question.question}
      </Text>

      <Text style={styles.instruction}>
        Select one correct answer
      </Text>

      <View style={styles.options}>
        {question.options.map((option) => {
          const active = selectedAnswer === option.id;

          return (
            <TouchableOpacity
              key={option.id}
              activeOpacity={0.8}
              onPress={() => onSelect(option.id)}
              style={[
                styles.option,
                active && styles.selectedOption,
              ]}
            >
              <View
                style={[
                  styles.optionLetter,
                  active && styles.selectedLetter,
                ]}
              >
                <Text
                  style={[
                    styles.optionLetterText,
                    active && styles.selectedLetterText,
                  ]}
                >
                  {option.id}
                </Text>
              </View>

              <Text
                style={[
                  styles.optionText,
                  active && styles.selectedOptionText,
                ]}
              >
                {option.text}
              </Text>

              {active && (
                <Text style={styles.check}>✓</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 17,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  questionNumber: {
    color: colors.headingText,
    fontSize: 11,
    fontWeight: "900",
  },
  subject: {
    color: colors.primaryPurple,
    fontSize: 10,
    fontWeight: "800",
  },
  marksRow: {
    flexDirection: "row",
    gap: 9,
    marginTop: 12,
    marginBottom: 18,
  },
  marks: {
    color: colors.green,
    backgroundColor: colors.lightGreen,
    overflow: "hidden",
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    fontSize: 9,
    fontWeight: "800",
  },
  negative: {
    color: colors.red,
    backgroundColor: colors.lightRed,
    overflow: "hidden",
    borderRadius: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    fontSize: 9,
    fontWeight: "800",
  },
  questionText: {
    color: colors.headingText,
    fontSize: 16,
    lineHeight: 26,
    fontWeight: "600",
  },
  instruction: {
    color: colors.mutedText,
    fontSize: 10,
    marginTop: 13,
    marginBottom: 12,
  },
  options: {
    gap: 10,
  },
  option: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 9,
    paddingHorizontal: 10,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
    backgroundColor: colors.sectionBackground,
  },
  selectedOption: {
    borderColor: colors.primaryPurple,
    backgroundColor: "#F0EDFF",
  },
  optionLetter: {
    width: 29,
    height: 29,
    borderRadius: 8,
    backgroundColor: "#E8ECF4",
    alignItems: "center",
    justifyContent: "center",
  },
  selectedLetter: {
    backgroundColor: colors.primaryPurple,
  },
  optionLetterText: {
    color: colors.headingText,
    fontSize: 11,
    fontWeight: "800",
  },
  selectedLetterText: {
    color: colors.white,
  },
  optionText: {
    flex: 1,
    color: colors.headingText,
    fontSize: 12,
    lineHeight: 19,
  },
  selectedOptionText: {
    color: colors.primaryBackground,
    fontWeight: "700",
  },
  check: {
    color: colors.primaryPurple,
    fontSize: 18,
    fontWeight: "900",
  },
});

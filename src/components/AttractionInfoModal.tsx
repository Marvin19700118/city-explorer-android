import React, { useState } from 'react';
import {
  Modal, View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { generateAttractionInfo } from '../ai/gemini';
import { GenerateAttractionInfoOutput, QuizQuestion } from '../lib/types';
import { useGame } from '../context/GameContext';

type Props = {
  visible: boolean;
  attractionName: string;
  attractionAddress: string;
  onClose: () => void;
};

export default function AttractionInfoModal({ visible, attractionName, attractionAddress, onClose }: Props) {
  const { progressTask } = useGame();
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GenerateAttractionInfoOutput | null>(null);
  const [error, setError] = useState('');

  // Quiz state
  const [quizStep, setQuizStep] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  async function load() {
    setLoading(true);
    setError('');
    setResult(null);
    resetQuiz();
    try {
      const data = await generateAttractionInfo({ attractionName, attractionAddress });
      setResult(data);
    } catch (e: any) {
      setError(`無法載入景點資訊：${e?.message ?? '未知錯誤'}`);
    } finally {
      setLoading(false);
    }
  }

  function resetQuiz() {
    setQuizStep(0);
    setSelectedAnswer(null);
    setScore(0);
    setQuizDone(false);
  }

  function handleAnswer(idx: number) {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(idx);
    if (!result) return;
    const q = result.quiz[quizStep];
    if (idx === q.correctAnswerIndex) setScore(s => s + 1);
  }

  function nextQuestion() {
    if (!result) return;
    if (quizStep + 1 >= result.quiz.length) {
      setQuizDone(true);
      progressTask('complete_quiz', 1);
    } else {
      setQuizStep(s => s + 1);
      setSelectedAnswer(null);
    }
  }

  function handleOpen() {
    if (!result) load();
  }

  const currentQ: QuizQuestion | undefined = result?.quiz[quizStep];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onShow={handleOpen}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title} numberOfLines={1}>{attractionName}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeTxt}>✕</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scroll}>
          {loading && (
            <View style={styles.center}>
              <ActivityIndicator size="large" color="#818cf8" />
              <Text style={styles.loadingTxt}>AI 正在分析景點資訊...</Text>
            </View>
          )}

          {error ? (
            <View style={styles.center}>
              <Text style={styles.errorTxt}>{error}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={load}>
                <Text style={styles.retryTxt}>重新嘗試</Text>
              </TouchableOpacity>
            </View>
          ) : null}

          {result && !loading && (
            <>
              {/* Introduction */}
              <View style={styles.section}>
                <Text style={styles.sectionLabel}>🏛️ 景點介紹</Text>
                <Text style={styles.introText}>{result.introduction}</Text>
              </View>

              {/* Quiz */}
              {result.quiz.length > 0 && (
                <View style={styles.section}>
                  <Text style={styles.sectionLabel}>🧠 在地知識測驗</Text>

                  {quizDone ? (
                    <View style={styles.quizDone}>
                      <Text style={styles.quizDoneEmoji}>
                        {score === result.quiz.length ? '🏆' : score >= result.quiz.length / 2 ? '👍' : '📚'}
                      </Text>
                      <Text style={styles.quizDoneText}>
                        答對 {score} / {result.quiz.length} 題
                      </Text>
                      <TouchableOpacity style={styles.retryBtn} onPress={resetQuiz}>
                        <Text style={styles.retryTxt}>再挑戰一次</Text>
                      </TouchableOpacity>
                    </View>
                  ) : currentQ ? (
                    <>
                      <Text style={styles.quizProgress}>
                        第 {quizStep + 1} / {result.quiz.length} 題
                      </Text>
                      <Text style={styles.quizQuestion}>{currentQ.question}</Text>
                      {currentQ.answers.map((ans, idx) => {
                        const isCorrect = idx === currentQ.correctAnswerIndex;
                        const isSelected = idx === selectedAnswer;
                        let bg = '#2d2d50';
                        if (selectedAnswer !== null) {
                          if (isCorrect) bg = '#4ade8033';
                          else if (isSelected) bg = '#f8717133';
                        }
                        return (
                          <TouchableOpacity
                            key={idx}
                            style={[styles.answerBtn, { backgroundColor: bg }]}
                            onPress={() => handleAnswer(idx)}
                          >
                            <Text style={styles.answerText}>
                              {String.fromCharCode(65 + idx)}. {ans}
                            </Text>
                            {selectedAnswer !== null && isCorrect && (
                              <Text style={styles.answerIcon}>✓</Text>
                            )}
                            {isSelected && !isCorrect && (
                              <Text style={styles.answerIcon}>✗</Text>
                            )}
                          </TouchableOpacity>
                        );
                      })}
                      {selectedAnswer !== null && (
                        <TouchableOpacity style={styles.nextBtn} onPress={nextQuestion}>
                          <Text style={styles.nextTxt}>
                            {quizStep + 1 >= result.quiz.length ? '查看成績' : '下一題 →'}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </>
                  ) : null}
                </View>
              )}
            </>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderBottomWidth: 1, borderBottomColor: '#2d2d50',
  },
  title: { fontSize: 18, fontWeight: 'bold', color: '#f0f0ff', flex: 1, marginRight: 12 },
  closeBtn: { padding: 4 },
  closeTxt: { fontSize: 18, color: '#6b7280' },
  scroll: { padding: 16, paddingBottom: 40 },

  center: { alignItems: 'center', paddingVertical: 40 },
  loadingTxt: { color: '#818cf8', marginTop: 12, fontSize: 14 },
  errorTxt: { color: '#f87171', fontSize: 14, textAlign: 'center', marginBottom: 16 },

  section: {
    backgroundColor: '#1e1e3a', borderRadius: 12, padding: 16,
    marginBottom: 16, borderWidth: 1, borderColor: '#2d2d50',
  },
  sectionLabel: { fontSize: 15, fontWeight: '600', color: '#a5b4fc', marginBottom: 10 },
  introText: { fontSize: 14, color: '#d1d5db', lineHeight: 22 },

  quizProgress: { fontSize: 12, color: '#6b7280', marginBottom: 8 },
  quizQuestion: { fontSize: 15, fontWeight: '600', color: '#e0e0ff', marginBottom: 12, lineHeight: 22 },

  answerBtn: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderRadius: 8, padding: 12, marginBottom: 8,
    borderWidth: 1, borderColor: '#3d3d60',
  },
  answerText: { fontSize: 14, color: '#d1d5db', flex: 1 },
  answerIcon: { fontSize: 16, fontWeight: 'bold', marginLeft: 8 },

  nextBtn: {
    backgroundColor: '#818cf8', borderRadius: 8, padding: 12,
    alignItems: 'center', marginTop: 8,
  },
  nextTxt: { color: '#fff', fontWeight: '600', fontSize: 14 },

  retryBtn: {
    backgroundColor: '#2d2d50', borderRadius: 8, paddingHorizontal: 20,
    paddingVertical: 10, borderWidth: 1, borderColor: '#818cf844',
  },
  retryTxt: { color: '#818cf8', fontWeight: '600', fontSize: 14 },

  quizDone: { alignItems: 'center', paddingVertical: 16 },
  quizDoneEmoji: { fontSize: 48, marginBottom: 8 },
  quizDoneText: { fontSize: 18, fontWeight: 'bold', color: '#f0f0ff', marginBottom: 16 },
});

import React, { useState, useRef } from 'react';
import {
  Modal, View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput, ActivityIndicator,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import { getChatbotResponse } from '../ai/gemini';
import { Message } from '../lib/types';

type Props = {
  visible: boolean;
  locationName: string;
  onClose: () => void;
};

export default function ChatbotModal({ visible, locationName, onClose }: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  async function send() {
    const query = input.trim();
    if (!query || loading) return;
    setInput('');

    const userMsg: Message = { role: 'user', content: query };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);

    setLoading(true);
    try {
      const res = await getChatbotResponse({
        locationName,
        query,
        history: messages,
      });
      setMessages([...newHistory, { role: 'model', content: res.response }]);
    } catch {
      setMessages([...newHistory, { role: 'model', content: '抱歉，發生錯誤，請稍後再試。' }]);
    } finally {
      setLoading(false);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }

  function handleClose() {
    setMessages([]);
    setInput('');
    onClose();
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>在地導遊 AI</Text>
            <Text style={styles.subtitle}>📍 {locationName}</Text>
          </View>
          <TouchableOpacity onPress={handleClose} style={styles.closeBtn}>
            <Text style={styles.closeTxt}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.messages}
          onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
        >
          {messages.length === 0 && (
            <View style={styles.emptyHint}>
              <Text style={styles.emptyEmoji}>💬</Text>
              <Text style={styles.emptyText}>
                你好！我是你的在地導遊 AI。{'\n'}
                關於「{locationName}」的歷史、美食、景點，{'\n'}都可以問我！
              </Text>
            </View>
          )}

          {messages.map((msg, i) => (
            <View
              key={i}
              style={[styles.bubble, msg.role === 'user' ? styles.userBubble : styles.aiBubble]}
            >
              {msg.role === 'model' && (
                <Text style={styles.aiLabel}>🤖 城市探索助手</Text>
              )}
              <Text style={[styles.bubbleText, msg.role === 'user' && styles.userText]}>
                {msg.content}
              </Text>
            </View>
          ))}

          {loading && (
            <View style={[styles.bubble, styles.aiBubble]}>
              <Text style={styles.aiLabel}>🤖 城市探索助手</Text>
              <ActivityIndicator size="small" color="#818cf8" style={{ marginTop: 4 }} />
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder={`詢問關於 ${locationName} 的問題...`}
            placeholderTextColor="#4b5563"
            multiline
            maxLength={300}
            returnKeyType="send"
            onSubmitEditing={send}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!input.trim() || loading) && styles.sendBtnDisabled]}
            onPress={send}
            disabled={!input.trim() || loading}
          >
            <Text style={styles.sendTxt}>送出</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f0f1a' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderBottomWidth: 1, borderBottomColor: '#2d2d50',
  },
  title: { fontSize: 18, fontWeight: 'bold', color: '#f0f0ff' },
  subtitle: { fontSize: 12, color: '#818cf8', marginTop: 2 },
  closeBtn: { padding: 4 },
  closeTxt: { fontSize: 18, color: '#6b7280' },

  messages: { padding: 16, paddingBottom: 8 },

  emptyHint: { alignItems: 'center', paddingVertical: 32 },
  emptyEmoji: { fontSize: 40, marginBottom: 12 },
  emptyText: { fontSize: 14, color: '#9ca3af', textAlign: 'center', lineHeight: 22 },

  bubble: {
    borderRadius: 12, padding: 12, marginBottom: 10, maxWidth: '85%',
  },
  aiBubble: {
    backgroundColor: '#1e1e3a', alignSelf: 'flex-start',
    borderWidth: 1, borderColor: '#2d2d50',
  },
  userBubble: { backgroundColor: '#4338ca', alignSelf: 'flex-end' },
  aiLabel: { fontSize: 11, color: '#818cf8', marginBottom: 4, fontWeight: '600' },
  bubbleText: { fontSize: 14, color: '#d1d5db', lineHeight: 20 },
  userText: { color: '#fff' },

  inputRow: {
    flexDirection: 'row', padding: 12, borderTopWidth: 1,
    borderTopColor: '#2d2d50', gap: 8, alignItems: 'flex-end',
  },
  input: {
    flex: 1, backgroundColor: '#1e1e3a', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10, color: '#f0f0ff',
    fontSize: 14, maxHeight: 100, borderWidth: 1, borderColor: '#2d2d50',
  },
  sendBtn: {
    backgroundColor: '#818cf8', borderRadius: 12,
    paddingHorizontal: 16, paddingVertical: 10,
  },
  sendBtnDisabled: { backgroundColor: '#2d2d50' },
  sendTxt: { color: '#fff', fontWeight: '600', fontSize: 14 },
});

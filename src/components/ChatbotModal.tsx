import React, { useState, useRef } from 'react';
import {
  Modal, View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput, ActivityIndicator,
  KeyboardAvoidingView, Platform, Image, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { getChatbotResponse, generateSuggestedQuestions } from '../ai/gemini';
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
  const [pendingPhoto, setPendingPhoto] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const scrollRef = useRef<ScrollView>(null);

  React.useEffect(() => {
    if (visible && locationName) {
      setSuggestions([]);
      generateSuggestedQuestions(locationName).then(setSuggestions).catch(() => {});
    }
  }, [visible, locationName]);

  async function pickPhoto() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('需要相簿權限', '請在設定中允許存取相簿。');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 0.6,
    });
    if (!result.canceled && result.assets[0].base64) {
      setPendingPhoto(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  }

  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('需要相機權限', '請在設定中允許存取相機。');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      base64: true,
      quality: 0.6,
    });
    if (!result.canceled && result.assets[0].base64) {
      setPendingPhoto(`data:image/jpeg;base64,${result.assets[0].base64}`);
    }
  }

  async function sendText(text: string) {
    setInput(text);
    await send(text);
  }

  async function send(overrideQuery?: string) {
    const query = (overrideQuery ?? input).trim();
    if ((!query && !pendingPhoto) || loading) return;
    const photo = pendingPhoto;
    setInput('');
    setPendingPhoto(null);

    const userMsg: Message = {
      role: 'user',
      content: query || '（請分析這張照片）',
    };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setSuggestions([]);

    setLoading(true);
    try {
      const res = await getChatbotResponse({
        locationName,
        query: query || '請分析這張照片的內容，告訴我這是哪裡或有什麼特色。',
        history: messages,
        photoDataUri: photo ?? undefined,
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
    setPendingPhoto(null);
    setSuggestions([]);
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
                關於「{locationName}」的歷史、美食、景點，{'\n'}都可以問我！也可以拍照讓我分析。
              </Text>
              {suggestions.length > 0 && (
                <View style={styles.suggestionsContainer}>
                  <Text style={styles.suggestionsLabel}>你可能想問：</Text>
                  {suggestions.map((q, i) => (
                    <TouchableOpacity
                      key={i}
                      style={styles.suggestionChip}
                      onPress={() => sendText(q)}
                    >
                      <Text style={styles.suggestionText}>{q}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              {suggestions.length === 0 && (
                <ActivityIndicator size="small" color="#4b5563" style={{ marginTop: 16 }} />
              )}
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

        {/* Pending photo preview */}
        {pendingPhoto && (
          <View style={styles.photoPreview}>
            <Image source={{ uri: pendingPhoto }} style={styles.previewImg} />
            <TouchableOpacity style={styles.removePhoto} onPress={() => setPendingPhoto(null)}>
              <Text style={styles.removePhotoTxt}>✕</Text>
            </TouchableOpacity>
            <Text style={styles.previewLabel}>照片已附加，輸入問題或直接送出</Text>
          </View>
        )}

        {/* Input row */}
        <View style={styles.inputRow}>
          <TouchableOpacity style={styles.photoBtn} onPress={takePhoto}>
            <Text style={styles.photoBtnTxt}>📷</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.photoBtn} onPress={pickPhoto}>
            <Text style={styles.photoBtnTxt}>🖼️</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder={`詢問關於 ${locationName} 的問題...`}
            placeholderTextColor="#4b5563"
            multiline
            maxLength={300}
            returnKeyType="send"
            onSubmitEditing={() => send()}
          />
          <TouchableOpacity
            style={[styles.sendBtn, ((!input.trim() && !pendingPhoto) || loading) && styles.sendBtnDisabled]}
            onPress={() => send()}
            disabled={(!input.trim() && !pendingPhoto) || loading}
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

  suggestionsContainer: { marginTop: 20, width: '100%', gap: 8 },
  suggestionsLabel: { fontSize: 12, color: '#6b7280', marginBottom: 4, textAlign: 'center' },
  suggestionChip: {
    backgroundColor: '#1e1e3a', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10,
    borderWidth: 1, borderColor: '#4338ca',
  },
  suggestionText: { fontSize: 13, color: '#a5b4fc', textAlign: 'center' },

  bubble: { borderRadius: 12, padding: 12, marginBottom: 10, maxWidth: '85%' },
  aiBubble: { backgroundColor: '#1e1e3a', alignSelf: 'flex-start', borderWidth: 1, borderColor: '#2d2d50' },
  userBubble: { backgroundColor: '#4338ca', alignSelf: 'flex-end' },
  aiLabel: { fontSize: 11, color: '#818cf8', marginBottom: 4, fontWeight: '600' },
  bubbleText: { fontSize: 14, color: '#d1d5db', lineHeight: 20 },
  userText: { color: '#fff' },

  photoPreview: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingHorizontal: 12, paddingVertical: 8,
    borderTopWidth: 1, borderTopColor: '#2d2d50',
  },
  previewImg: { width: 48, height: 48, borderRadius: 8 },
  removePhoto: {
    width: 20, height: 20, borderRadius: 10, backgroundColor: '#374151',
    alignItems: 'center', justifyContent: 'center',
  },
  removePhotoTxt: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
  previewLabel: { flex: 1, fontSize: 12, color: '#9ca3af' },

  inputRow: {
    flexDirection: 'row', padding: 12, borderTopWidth: 1,
    borderTopColor: '#2d2d50', gap: 8, alignItems: 'flex-end',
  },
  photoBtn: {
    width: 38, height: 38, borderRadius: 10, backgroundColor: '#1e1e3a',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#2d2d50',
  },
  photoBtnTxt: { fontSize: 18 },
  input: {
    flex: 1, backgroundColor: '#1e1e3a', borderRadius: 12,
    paddingHorizontal: 14, paddingVertical: 10, color: '#f0f0ff',
    fontSize: 14, maxHeight: 100, borderWidth: 1, borderColor: '#2d2d50',
  },
  sendBtn: { backgroundColor: '#818cf8', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10 },
  sendBtnDisabled: { backgroundColor: '#2d2d50' },
  sendTxt: { color: '#fff', fontWeight: '600', fontSize: 14 },
});

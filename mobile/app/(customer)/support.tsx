import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { useRouter } from 'expo-router';
import { colors, shadows } from '../../src/theme/colors';
import { useAuth } from '../../src/context/AuthContext';
import {
  subscribeToChatMessages,
  sendRealtimeChatMessage,
  ChatMessage
} from '../../src/firebase/firestore';

export default function SupportChatScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const chatId = user ? `chat_user_${user.id}` : 'chat_guest';
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    // Subscribe to realtime messages on Firestore `support_chats/{chatId}/messages`
    const unsubscribe = subscribeToChatMessages(chatId, (newMessages) => {
      setMessages(newMessages);
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    });

    return () => unsubscribe();
  }, [chatId]);

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || sending) return;

    setInputText('');
    setSending(true);

    try {
      await sendRealtimeChatMessage(chatId, {
        senderId: user ? String(user.id) : 'guest',
        senderName: user?.name || 'Customer',
        senderRole: user?.role === 'DEALER' ? 'DEALER' : 'CUSTOMER',
        text
      });
    } catch (e) {
      console.warn('Failed to send chat message', e);
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Text style={{ fontSize: 20, color: colors.text }}>←</Text>
        </TouchableOpacity>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={styles.headerTitle}>AquaPure Support Desk</Text>
          <View style={styles.onlineBadge}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>Live • Realtime Response</Text>
          </View>
        </View>
      </View>

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item, index) => item.id || String(index)}
        contentContainerStyle={styles.messageList}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={{ fontSize: 40 }}>💬</Text>
            <Text style={styles.emptyTitle}>How can we assist you today?</Text>
            <Text style={styles.emptySubtitle}>
              Ask questions about your water purifier order, book scheduled maintenance, or request expert TDS water quality guidance.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const isMe = item.senderRole === 'CUSTOMER' || item.senderRole === 'DEALER';
          const time = item.timestamp
            ? new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : '';

          return (
            <View style={[styles.bubbleRow, isMe ? styles.bubbleRowMe : styles.bubbleRowThem]}>
              <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
                {!isMe && <Text style={styles.senderLabel}>AquaPure Specialist</Text>}
                <Text style={[styles.messageText, isMe && styles.messageTextMe]}>
                  {item.text}
                </Text>
                {time ? (
                  <Text style={[styles.timeText, isMe && styles.timeTextMe]}>{time}</Text>
                ) : null}
              </View>
            </View>
          );
        }}
      />

      {/* Input Bar */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.input}
          placeholder="Type your message..."
          placeholderTextColor="#94a3b8"
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendBtn, !inputText.trim() && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!inputText.trim() || sending}
        >
          {sending ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Text style={styles.sendBtnText}>Send</Text>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc'
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 52 : 44,
    paddingBottom: 14,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0'
  },
  backBtn: {
    padding: 6
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.text
  },
  onlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10b981',
    marginRight: 6
  },
  onlineText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#059669'
  },
  messageList: {
    padding: 16,
    paddingBottom: 20
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 30
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.text,
    marginTop: 12,
    textAlign: 'center'
  },
  emptySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 18
  },
  bubbleRow: {
    flexDirection: 'row',
    marginVertical: 4
  },
  bubbleRowMe: {
    justifyContent: 'flex-end'
  },
  bubbleRowThem: {
    justifyContent: 'flex-start'
  },
  bubble: {
    maxWidth: '78%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 16,
    ...shadows.sm
  },
  bubbleMe: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4
  },
  bubbleThem: {
    backgroundColor: '#ffffff',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  senderLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primaryDark,
    marginBottom: 4
  },
  messageText: {
    fontSize: 14,
    color: colors.text,
    lineHeight: 20
  },
  messageTextMe: {
    color: '#ffffff'
  },
  timeText: {
    fontSize: 10,
    color: '#94a3b8',
    alignSelf: 'flex-end',
    marginTop: 4
  },
  timeTextMe: {
    color: '#e0f2fe'
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0'
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 100,
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 14,
    color: colors.text
  },
  sendBtn: {
    marginLeft: 10,
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20
  },
  sendBtnDisabled: {
    backgroundColor: '#cbd5e1'
  },
  sendBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13
  }
});

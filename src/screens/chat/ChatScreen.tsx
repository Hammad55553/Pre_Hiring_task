import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert, ImageBackground } from 'react-native';
import { useSelector } from 'react-redux';
import io, { Socket } from 'socket.io-client';
import firestore from '@react-native-firebase/firestore';
import LinearGradient from 'react-native-linear-gradient';
import { Avatar, IconButton, Text, Surface } from 'react-native-paper';
import { RootState } from '../../store';
import { theme } from '../../theme';
import { UserData } from '../../services/auth';
import { api } from '../../services/api';
import { wp, hp } from '../../utils/responsive'; // Assuming these utils exist as per other screens

const SOCKET_URL = 'http://10.0.2.2:3000'; // for Android Emulator
// const SOCKET_URL = 'http://localhost:3000'; // for iOS Simulator

interface Message {
    _id: string;
    text: string;
    senderId: string;
    createdAt: any;
    user: {
        _id: string;
        name: string;
    };
}

export const ChatScreen = ({ route, navigation }: any) => {
    const { otherUser } = route.params as { otherUser: UserData };
    const user = useSelector((state: RootState) => state.auth.user);

    const [messages, setMessages] = useState<Message[]>([]);
    const [text, setText] = useState('');
    const [isOnline, setIsOnline] = useState(false);
    const socket = useRef<Socket | null>(null);

    const chatId = [user?.id, otherUser.id].sort().join('_');
    const flatListRef = useRef<FlatList>(null);

    /* -------------------------------------------------------------------------- */
    /*                               Initial Actions                              */
    /* -------------------------------------------------------------------------- */
    useEffect(() => {
        socket.current = io(SOCKET_URL);
        socket.current.emit('join_room', chatId);

        if (user?.id) {
            socket.current.emit('user_connected', user.id);
        }

        socket.current.on('receive_message', (message: Message) => {
            setMessages(prev => [message, ...prev]);
        });

        socket.current.on('online_users', (onlineUserIds: string[]) => {
            setIsOnline(onlineUserIds.includes(otherUser.id));
        });

        const unsubscribe = firestore()
            .collection('chats')
            .doc(chatId)
            .collection('messages')
            .orderBy('createdAt', 'desc')
            .limit(50)
            .onSnapshot(snapshot => {
                const firestoreMessages = snapshot.docs.map(doc => ({
                    _id: doc.id,
                    ...doc.data(),
                })) as Message[];
                setMessages(firestoreMessages);
            });

        return () => {
            socket.current?.disconnect();
            unsubscribe();
        };
    }, [chatId]);

    /* -------------------------------------------------------------------------- */
    /*                               Message Actions                              */
    /* -------------------------------------------------------------------------- */
    const sendMessage = async () => {
        if (!text.trim() || !user) return;

        const messageData = {
            _id: Math.random().toString(36).substring(7),
            text: text.trim(),
            senderId: user.id,
            createdAt: new Date().toISOString(),
            user: {
                _id: user.id,
                name: user.name || 'User',
            },
            roomId: chatId
        };

        setMessages(prev => [messageData, ...prev]);

        socket.current?.emit('send_message', messageData);
        setText('');

        try {
            await api.post('/messages', {
                text: text.trim(),
                roomId: chatId,
                senderId: user.id,
                senderName: user.name
            });
        } catch (error) {
            console.error("Error sending message API", error);
        }
    };

    const renderItem = ({ item }: { item: Message }) => {
        const isMyMessage = item.senderId === user?.id;
        const messageTime = new Date(item.createdAt?.toDate ? item.createdAt.toDate() : item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        return (
            <View style={[
                styles.messageRow,
                isMyMessage ? styles.myMessageRow : styles.theirMessageRow
            ]}>
                {!isMyMessage && (
                    <Avatar.Text
                        size={32}
                        label={otherUser.name ? otherUser.name[0].toUpperCase() : 'U'}
                        style={[styles.avatar, { backgroundColor: '#016B61' }]}
                        color="#fff"
                    />
                )}

                <View style={[
                    styles.bubble,
                    isMyMessage ? styles.myBubble : styles.theirBubble
                ]}>
                    <Text style={[styles.messageText, isMyMessage ? styles.myMessageText : styles.theirMessageText]}>
                        {item.text}
                    </Text>
                    <Text style={[styles.timeText, isMyMessage ? styles.myTimeText : styles.theirTimeText]}>
                        {messageTime}
                    </Text>
                </View>
            </View>
        );
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
            <LinearGradient colors={['#021B1A', '#014942']} style={styles.header}>
                <View style={styles.headerContent}>
                    <IconButton
                        icon="arrow-left"
                        iconColor="#fff"
                        size={24}
                        onPress={() => navigation.goBack()}
                    />
                    <Avatar.Text
                        size={40}
                        label={otherUser.name ? otherUser.name[0].toUpperCase() : 'U'}
                        style={{ backgroundColor: 'rgba(255,255,255,0.2)', marginRight: 10 }}
                        color="#fff"
                    />
                    <View>
                        <Text variant="titleMedium" style={styles.headerTitle}>{otherUser.name}</Text>
                        <Text variant="bodySmall" style={[styles.headerStatus, isOnline && { color: '#4CAF50', fontWeight: 'bold' }]}>
                            {isOnline ? 'Online' : otherUser.role.toUpperCase()}
                        </Text>
                    </View>
                </View>
            </LinearGradient>

            <ImageBackground
                source={{ uri: 'https://i.pinimg.com/originals/97/c0/07/97c00759d90d786d9b6096d274ad3e07.png' }} // Subtle chat pattern or generic background
                style={styles.backgroundImage}
                imageStyle={{ opacity: 0.05 }}
            >
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    renderItem={renderItem}
                    keyExtractor={item => item._id}
                    inverted
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            </ImageBackground>

            <Surface style={styles.inputContainer} elevation={4}>
                <TextInput
                    style={styles.input}
                    value={text}
                    onChangeText={setText}
                    placeholder="Type a message..."
                    placeholderTextColor="#999"
                    multiline
                />
                <TouchableOpacity
                    style={[styles.sendButton, !text.trim() && styles.sendButtonDisabled]}
                    onPress={sendMessage}
                    disabled={!text.trim()}
                >
                    <IconButton icon="send" iconColor="#fff" size={20} />
                </TouchableOpacity>
            </Surface>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    header: {
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
        paddingBottom: 15,
        paddingHorizontal: 10,
        elevation: 4,
    },
    headerContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    headerTitle: {
        color: '#fff',
        fontWeight: 'bold',
    },
    headerStatus: {
        color: 'rgba(255,255,255,0.7)',
    },
    backgroundImage: {
        flex: 1,
        width: '100%',
        backgroundColor: '#F0F2F5', // Fallback color
    },
    listContent: {
        paddingVertical: 20,
        paddingHorizontal: 15,
    },
    messageRow: {
        flexDirection: 'row',
        marginBottom: 15,
        alignItems: 'flex-end',
    },
    myMessageRow: {
        justifyContent: 'flex-end',
    },
    theirMessageRow: {
        justifyContent: 'flex-start',
    },
    avatar: {
        marginRight: 8,
        marginBottom: 2,
    },
    bubble: {
        maxWidth: '75%',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        elevation: 1,
    },
    myBubble: {
        backgroundColor: '#016B61',
        borderBottomRightRadius: 2,
    },
    theirBubble: {
        backgroundColor: '#fff',
        borderBottomLeftRadius: 2,
    },
    messageText: {
        fontSize: 16,
        lineHeight: 22,
    },
    myMessageText: {
        color: '#fff',
    },
    theirMessageText: {
        color: '#333',
    },
    timeText: {
        fontSize: 10,
        marginTop: 4,
        alignSelf: 'flex-end',
    },
    myTimeText: {
        color: 'rgba(255,255,255,0.7)',
    },
    theirTimeText: {
        color: '#999',
    },
    inputContainer: {
        flexDirection: 'row',
        padding: 10,
        backgroundColor: '#fff',
        alignItems: 'center',
        paddingBottom: Platform.OS === 'ios' ? 25 : 10, // Safe area for iPhone X+
    },
    input: {
        flex: 1,
        backgroundColor: '#F5F5F5',
        borderRadius: 24,
        paddingHorizontal: 20,
        paddingVertical: 10,
        maxHeight: 100,
        marginRight: 10,
        fontSize: 16,
        color: '#333',
    },
    sendButton: {
        backgroundColor: '#016B61',
        borderRadius: 25,
        width: 48,
        height: 48,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
    },
    sendButtonDisabled: {
        backgroundColor: '#B2DFDB',
        elevation: 0,
    },
});

import React, { useEffect, useState } from 'react';
import { View, StyleSheet, FlatList, RefreshControl } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../../store/slices/authSlice';
import { AppDispatch, RootState } from '../../store';
import { userService } from '../../services/user';
import { UserData } from '../../services/auth';
import { wp, hp } from '../../utils/responsive';
import LinearGradient from 'react-native-linear-gradient';
import { Text, Card, Avatar, IconButton, ActivityIndicator, Chip, Button } from 'react-native-paper';
import { api, socket } from '../../services/api';

export const AdminDashboardScreen = ({ navigation }: any) => {
    const dispatch = useDispatch<AppDispatch>();
    const { user } = useSelector((state: RootState) => state.auth); // Select current user
    const [users, setUsers] = useState<UserData[]>([]);
    const [onlineUsers, setOnlineUsers] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    /* -------------------------------------------------------------------------- */
    /*                               Initial Actions                              */
    /* -------------------------------------------------------------------------- */
    useEffect(() => {
        loadUsers();

        if (user?.id) {
            if (!socket.connected) socket.connect();
            socket.emit('user_connected', user.id);

            socket.on('online_users', (onlineUserIds: string[]) => {
                setOnlineUsers(onlineUserIds);
            });

            return () => {
                socket.off('online_users');
                socket.disconnect();
            };
        }
    }, [user?.id]);

    /* -------------------------------------------------------------------------- */
    /*                                User Actions                                */
    /* -------------------------------------------------------------------------- */
    const loadUsers = async () => {
        try {
            const allUsers = await userService.getAllUsers();
            const filteredUsers = allUsers.filter(u => u.id !== user?.id);
            setUsers(filteredUsers);
        } catch (error) {
            // Error handled in service/toast
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadUsers();
    };

    const handleLogout = () => {
        dispatch(logoutUser());
    };

    const handleUserPress = (otherUser: UserData) => {
        navigation.navigate('Chat', { otherUser });
    };

    const renderUserItem = ({ item }: { item: UserData }) => {
        const isOnline = onlineUsers.includes(item.id);

        return (
            <Card style={styles.card} mode="elevated" onPress={() => navigation.navigate('Chat', { otherUser: item })}>
                <View style={styles.cardContent}>
                    <View style={styles.userInfoContainer}>
                        <View>
                            <Avatar.Text
                                size={50}
                                label={item.name ? item.name[0].toUpperCase() : 'U'}
                                style={{ backgroundColor: item.role === 'admin' ? '#D32F2F' : '#016B61' }}
                                color="#fff"
                            />
                            {isOnline && (
                                <View style={styles.onlineBadge} />
                            )}
                        </View>
                        <View style={styles.textContainer}>
                            <Text variant="titleMedium" style={styles.userName}>{item.name || 'No Name'}</Text>
                            <Text variant="bodySmall" style={styles.userEmail}>{item.email}</Text>
                            {isOnline && (
                                <Text style={styles.onlineText}>Online</Text>
                            )}
                        </View>
                    </View>

                    <Chip
                        icon={item.role === 'admin' ? 'shield-account' : 'account'}
                        style={[styles.roleChip, item.role === 'admin' ? styles.adminChip : styles.userChip]}
                        textStyle={{ color: '#fff', fontWeight: 'bold', fontSize: 10, bottom: 2 }}
                        compact
                    >
                        {item.role.toUpperCase()}
                    </Chip>
                </View>
            </Card>
        );
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#021B1A', '#014942']} style={styles.header}>
                <View style={styles.headerContent}>
                    <View>
                        <Text variant="headlineMedium" style={styles.title}>Admin Dashboard</Text>
                        <Text variant="bodyMedium" style={styles.subtitle}>Manage Users & System</Text>
                    </View>
                    <IconButton
                        icon="logout"
                        iconColor="#fff"
                        size={24}
                        onPress={handleLogout}
                        style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
                    />
                </View>
            </LinearGradient>

            <View style={styles.content}>
                <View style={styles.listHeader}>
                    <Text variant="titleMedium" style={{ color: '#014942', fontWeight: 'bold' }}>Registered Users ({users.length})</Text>
                </View>

                {loading && !refreshing ? (
                    <View style={styles.loader}>
                        <ActivityIndicator size="large" color="#016B61" />
                    </View>
                ) : (
                    <FlatList
                        data={users}
                        renderItem={renderUserItem}
                        keyExtractor={item => item.id}
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                    />
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    header: {
        height: hp(18),
        justifyContent: 'flex-end',
        padding: wp(5),
        paddingBottom: hp(2),
        borderBottomLeftRadius: 25,
        borderBottomRightRadius: 25,
        elevation: 5,
    },
    headerContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    title: {
        color: '#E0F2F1',
        fontWeight: 'bold',
    },
    subtitle: {
        color: '#B2DFDB',
        marginTop: 4,
    },
    content: {
        flex: 1,
        paddingHorizontal: wp(5),
        marginTop: hp(2),
    },
    listHeader: {
        marginBottom: hp(2),
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    listContent: {
        paddingBottom: hp(5),
    },
    card: {
        marginBottom: hp(1.5),
        backgroundColor: '#fff',
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
    },
    cardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
    },
    userInfoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    textContainer: {
        marginLeft: 12,
        justifyContent: 'center',
        flex: 1,
    },
    userName: {
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 4,
    },
    userEmail: {
        color: '#666',
    },
    roleContainer: {
        marginLeft: 8,
    },
    roleChip: {
        position: 'absolute',
        top: 11,
        right: 12,
        height: 28,
        borderRadius: 12,
    },
    adminChip: {
        backgroundColor: '#D32F2F',
    },
    userChip: {
        backgroundColor: '#016B61',
    },
    nameRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 0,
    },
    loader: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    onlineBadge: {
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: '#4CAF50',
        borderWidth: 2,
        borderColor: '#fff',
        zIndex: 1,
    },
    onlineText: {
        color: '#4CAF50',
        fontSize: 12,
        fontWeight: 'bold',
        marginTop: 2,
    },
});

import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, TextInput, Button, HelperText } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { registerUser, clearError } from '../../store/slices/authSlice';
import { UserRole } from '../../services/auth';
import { wp, hp } from '../../utils/responsive';
import Toast from 'react-native-toast-message';
import LinearGradient from 'react-native-linear-gradient';

export const RegisterScreen = ({ navigation }: any) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [role, setRole] = useState<UserRole>('user');

    const dispatch = useDispatch<AppDispatch>();
    const { loading, error } = useSelector((state: RootState) => state.auth);

    /* -------------------------------------------------------------------------- */
    /*                              Register Handler                              */
    /* -------------------------------------------------------------------------- */
    const handleSignup = async () => {
        if (!email || !password || !name) {
            Toast.show({
                type: 'error',
                text1: 'Missing Fields',
                text2: 'Please fill in all fields',
            });
            return;
        }

        try {
            await dispatch(registerUser({ email, pass: password, role, name })).unwrap();

            Toast.show({
                type: 'success',
                text1: 'Account Created',
                text2: 'Welcome to Yaari Pay!',
            });

        } catch (err: any) {
            Toast.show({
                type: 'error',
                text1: 'Registration Failed',
                text2: err as string,
            });
            dispatch(clearError());
        }
    };

    return (
        <LinearGradient colors={['#021B1A', '#014942']} style={styles.container}>
            <View style={styles.headerContainer}>
                <Text variant="displaySmall" style={styles.title}>IntelGency IT Solutions</Text>
                <Text variant="bodyLarge" style={styles.subtitle}>Innovating the Future of Tech</Text>
            </View>

            <View style={styles.formContainer}>
                <TextInput
                    label="Full Name"
                    value={name}
                    onChangeText={setName}
                    mode="flat"
                    style={styles.input}
                    textColor="#272b2bff"
                    underlineColor="transparent"
                    activeUnderlineColor="transparent"
                    theme={{ colors: { primary: '#016B61', background: '#F2F2F2', placeholder: '#888' } }}
                    left={<TextInput.Icon icon="account" color="#016B61" />}
                />

                <TextInput
                    label="Email Address"
                    value={email}
                    onChangeText={(text) => setEmail(text.trim())}
                    mode="flat"
                    style={styles.input}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    textColor="#272b2bff"
                    underlineColor="transparent"
                    activeUnderlineColor="transparent"
                    theme={{ colors: { primary: '#016B61', background: '#F2F2F2', placeholder: '#888' } }}
                    left={<TextInput.Icon icon="email" color="#016B61" />}
                />

                <TextInput
                    label="Password"
                    value={password}
                    onChangeText={setPassword}
                    mode="flat"
                    secureTextEntry={!showPassword}
                    style={styles.input}
                    textColor="#272b2bff"
                    theme={{ colors: { primary: '#016B61', background: '#F2F2F2', placeholder: '#888', } }}
                    left={<TextInput.Icon icon="lock" color="#016B61" />}
                    right={<TextInput.Icon icon={showPassword ? "eye-off" : "eye"} onPress={() => setShowPassword(!showPassword)} color="#016B61" />}
                />

                {/* Role Selection */}
                <View style={styles.roleContainer}>
                    <Text style={{ color: '#E0F2F1', marginBottom: 10 }}>I am a:</Text>
                    <View style={{ flexDirection: 'row' }}>
                        <TouchableOpacity
                            onPress={() => setRole('user')}
                            style={[styles.roleBtn, role === 'user' && styles.roleBtnActive]}
                        >
                            <Text style={[styles.roleText, role === 'user' && styles.roleTextActive]}>User</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => setRole('admin')}
                            style={[styles.roleBtn, role === 'admin' && styles.roleBtnActive]}
                        >
                            <Text style={[styles.roleText, role === 'admin' && styles.roleTextActive]}>Admin</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {error ? <HelperText type="error" visible={!!error}>{error}</HelperText> : null}

                <Button
                    mode="contained"
                    onPress={handleSignup}
                    loading={loading}
                    buttonColor="#016B61"
                    textColor="#FFF"
                    contentStyle={{ height: hp(6.5) }}
                    style={styles.button}
                    labelStyle={{ fontSize: wp(4), fontWeight: 'bold' }}
                >
                    Create Account
                </Button>

                <Button
                    mode="text"
                    onPress={() => navigation.navigate('Login')}
                    textColor="#70B2B2"
                    style={{ marginTop: 20 }}
                >
                    Already have an account? Login
                </Button>
            </View>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: wp(5),
    },
    headerContainer: {
        marginBottom: hp(5),
        alignItems: 'center',
    },
    title: {
        color: '#E0F2F1',
        fontWeight: 'bold',
        marginBottom: hp(1),
    },
    subtitle: {
        color: '#bbb',
        textAlign: 'left',
    },
    formContainer: {
        width: '100%',
    },
    input: {
        marginBottom: hp(2),
        borderRadius: wp(2),
        borderTopLeftRadius: wp(2),
        borderTopRightRadius: wp(2),
    },
    button: {
        marginTop: hp(2),
        borderRadius: wp(2),
    },
    roleContainer: {
        marginBottom: hp(2),
    },
    roleBtn: {
        flex: 1,
        padding: 10,
        borderWidth: 1,
        borderColor: '#016B61',
        borderRadius: 8,
        marginRight: 10,
        alignItems: 'center'
    },
    roleBtnActive: {
        backgroundColor: '#016B61',
    },
    roleText: {
        color: '#016B61'
    },
    roleTextActive: {
        color: '#fff'
    }
});

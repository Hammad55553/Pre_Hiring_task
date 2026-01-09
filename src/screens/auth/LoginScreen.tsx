import React, { useState } from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, TextInput, Button, HelperText } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store';
import { loginUser, clearError } from '../../store/slices/authSlice';
import { wp, hp } from '../../utils/responsive';
import Toast from 'react-native-toast-message';
import LinearGradient from 'react-native-linear-gradient';

export const LoginScreen = ({ navigation }: any) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const dispatch = useDispatch<AppDispatch>();
    const { loading, error } = useSelector((state: RootState) => state.auth);

    /* -------------------------------------------------------------------------- */
    /*                                Login Handler                               */
    /* -------------------------------------------------------------------------- */
    const handleLogin = async () => {
        if (!email || !password) {
            Toast.show({
                type: 'error',
                text1: 'Missing Fields',
                text2: 'Please enter email and password',
            });
            return;
        }

        try {
            await dispatch(loginUser({ email, pass: password })).unwrap();
            Toast.show({
                type: 'success',
                text1: 'Welcome Back',
                text2: 'Logged in successfully',
            });
        } catch (err) {
            Toast.show({
                type: 'error',
                text1: 'Login Failed',
                text2: err as string,
            });
            dispatch(clearError());
        }
    };

    return (
        <LinearGradient colors={['#021B1A', '#014942']} style={styles.container}>
            <View style={styles.headerContainer}>
                <Text variant="displaySmall" style={styles.title}>Intelligenzy IT Solutions</Text>
                <Text variant="bodyLarge" style={styles.subtitle}>Employee Login Portal</Text>
            </View>

            <View style={styles.formContainer}>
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

                <Button
                    mode="contained"
                    onPress={handleLogin}
                    loading={loading}
                    buttonColor="#016B61"
                    textColor="#FFF"
                    contentStyle={{ height: hp(6.5) }}
                    style={styles.button}
                    labelStyle={{ fontSize: wp(4), fontWeight: 'bold' }}
                >
                    Login
                </Button>

                <Button
                    mode="text"
                    onPress={() => navigation.navigate('Register')}
                    textColor="#70B2B2"
                    style={{ marginTop: 20 }}
                >
                    Don't have an account? Register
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
        textAlign: 'center',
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
    }
});

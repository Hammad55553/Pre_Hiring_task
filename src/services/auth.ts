import auth, { FirebaseAuthTypes } from '@react-native-firebase/auth';
import firestore from '@react-native-firebase/firestore';

export type UserRole = 'admin' | 'user';

export interface UserData {
    id: string;
    email: string;
    role: UserRole;
    name?: string;
    createdAt?: string;
}

class AuthService {
    /* -------------------------------------------------------------------------- */
    /*                                   Helpers                                  */
    /* -------------------------------------------------------------------------- */
    private serializeUser(data: any): UserData {
        return {
            ...data,
            createdAt: data.createdAt?.toDate
                ? data.createdAt.toDate().toISOString()
                : typeof data.createdAt === 'string'
                    ? data.createdAt
                    : new Date().toISOString(),
        };
    }

    /* -------------------------------------------------------------------------- */
    /*                               Authentication                               */
    /* -------------------------------------------------------------------------- */
    async register(email: string, pass: string, role: UserRole, name: string): Promise<UserData> {
        try {
            const userCredential = await auth().createUserWithEmailAndPassword(email, pass);
            const user = userCredential.user;

            const firestoreData = {
                id: user.uid,
                email: user.email!,
                role,
                name,
                createdAt: firestore.FieldValue.serverTimestamp(),
            };

            await firestore().collection('users').doc(user.uid).set(firestoreData);

            return {
                ...firestoreData,
                createdAt: new Date().toISOString(),
            } as UserData;
        } catch (error) {
            throw error;
        }
    }

    async login(email: string, pass: string): Promise<UserData> {
        try {
            const userCredential = await auth().signInWithEmailAndPassword(email, pass);
            const user = userCredential.user;

            const userDoc = await firestore().collection('users').doc(user.uid).get();

            if (!userDoc.exists()) {
                throw new Error('User data not found');
            }

            return this.serializeUser(userDoc.data());
        } catch (error) {
            throw error;
        }
    }

    async logout(): Promise<void> {
        await auth().signOut();
    }

    async getUser(uid: string): Promise<UserData | null> {
        const doc = await firestore().collection('users').doc(uid).get();
        if (doc.exists()) {
            return this.serializeUser(doc.data());
        }
        return null;
    }
}

export const authService = new AuthService();

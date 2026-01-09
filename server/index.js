const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const admin = require('firebase-admin');

/* -------------------------------------------------------------------------- */
/*                            Firebase Admin Setup                            */
/* -------------------------------------------------------------------------- */
if (admin.apps.length === 0) {
    let serviceAccount;
    try {
        // Try loading from file (Local dev)
        serviceAccount = require('./task-515f0-firebase-adminsdk-fbsvc-a7cfea51fa.json');
    } catch (e) {
        // Try loading from Env Var (Production/Render)
        if (process.env.FIREBASE_SERVICE_ACCOUNT) {
            try {
                serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
            } catch (parseError) {
                console.error("Error parsing FIREBASE_SERVICE_ACCOUNT:", parseError);
            }
        }
    }

    if (serviceAccount) {
        admin.initializeApp({
            credential: admin.credential.cert(serviceAccount)
        });
    } else {
        console.warn("WARNING: No service account found. Firebase Admin may fail.");
        admin.initializeApp();
    }
}

const app = express();
app.use(cors());
app.use(express.json());

const db = admin.firestore();

/* -------------------------------------------------------------------------- */
/*                              Auth Middleware                               */
/* -------------------------------------------------------------------------- */
const verifyToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split('Bearer ')[1];
    try {
        const decodedToken = await admin.auth().verifyIdToken(token);
        req.user = decodedToken;
        next();
    } catch (error) {
        console.error('Error verifying token:', error);
        return res.status(403).json({ error: 'Unauthorized: Invalid token' });
    }
};

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST'],
    },
});

/* -------------------------------------------------------------------------- */
/*                             REST API Endpoints                             */
/* -------------------------------------------------------------------------- */

// GET /api/users
app.get('/api/users', verifyToken, async (req, res) => {
    try {
        const snapshot = await db.collection('users').get();
        const users = snapshot.docs.map(doc => doc.data());

        res.status(200).json(users);
    } catch (error) {
        console.error('Error fetching users:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// POST /api/users/fcm
app.post('/api/users/fcm', verifyToken, async (req, res) => {
    const { fcmToken } = req.body;
    if (!fcmToken) return res.status(400).json({ error: 'Token required' });

    try {
        await db.collection('users').doc(req.user.uid).set({ fcmToken }, { merge: true });
        res.sendStatus(200);
    } catch (error) {
        console.error('Error updating FCM token:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});

// POST /api/messages
app.post('/api/messages', verifyToken, async (req, res) => {
    const { text, roomId, senderId, senderName } = req.body;

    if (!text || !roomId || !senderId) {
        return res.status(400).json({ error: 'Missing fields' });
    }

    try {
        const messageData = {
            _id: Date.now().toString(),
            text,
            senderId,
            roomId,
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            user: {
                _id: senderId,
                name: senderName || 'Unknown',
            }
        };

        // Store in Firestore
        await db.collection('chats').doc(roomId).collection('messages').add(messageData);

        /* ----------------------- Push Notification Logic ---------------------- */
        const ids = roomId.split('_');
        const recipientId = ids.find(id => id !== senderId);

        if (recipientId) {
            const recipientDoc = await db.collection('users').doc(recipientId).get();
            const recipientData = recipientDoc.data();

            if (recipientData && recipientData.fcmToken) {
                const message = {
                    notification: {
                        title: senderName || 'New Message',
                        body: text,
                    },
                    token: recipientData.fcmToken,
                    data: {
                        roomId: roomId,
                    }
                };

                try {
                    await admin.messaging().send(message);
                } catch (msgError) {
                    console.error('Error sending notification:', msgError);
                }
            }
        }

        res.status(201).json({ message: 'Message sent', data: messageData });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
});


/* -------------------------------------------------------------------------- */
/*                               Socket.io Logic                              */
/* -------------------------------------------------------------------------- */
const connectedUsers = new Map();

io.on('connection', (socket) => {

    // User explicitly joins with their ID
    socket.on('user_connected', (userId) => {
        connectedUsers.set(socket.id, userId);
        io.emit('online_users', Array.from(connectedUsers.values()));
    });

    socket.on('join_room', (roomId) => {
        socket.join(roomId);
    });

    socket.on('send_message', (data) => {
        socket.to(data.roomId).emit('receive_message', data);
    });

    socket.on('disconnect', () => {
        connectedUsers.delete(socket.id);
        io.emit('online_users', Array.from(connectedUsers.values()));
    });
});

const PORT = 3000;
server.listen(PORT, () => {
    // Server started
});

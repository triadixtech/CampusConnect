const express = require('express');
const http = require('http');
const cors = require('cors');
const mongoose = require('mongoose');
const { Server } = require('socket.io');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

// Models
const User = require('./models/User');
const Message = require('./models/Message');

// Connect Database
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/campusconnect')
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.log('MongoDB Connection Error:', err));

// Routes
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, email, password, role, department } = req.body;
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'User already exists' });
        user = new User({ name, email, password, role, department });
        await user.save();
        res.status(201).json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        // Note: Use bcrypt in production. Keeping it simple for MVP.
        if (!user || user.password !== password) {
            return res.status(400).json({ message: 'Invalid Credentials' });
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

app.get('/api/messages/:channel', async (req, res) => {
    try {
        const messages = await Message.find({ channel: req.params.channel }).populate('sender', 'name role department');
        res.json(messages);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Root route to verify backend is running
app.get('/', (req, res) => {
    res.send('CampusConnect Backend API is running successfully!');
});

// Socket.io for Real-Time Messages
io.on('connection', (socket) => {
    console.log('New client connected:', socket.id);

    socket.on('joinChannel', (channel) => {
        socket.join(channel);
        console.log(`Socket ${socket.id} joined channel ${channel}`);
    });

    socket.on('sendMessage', async (data) => {
        try {
            const msg = new Message({
                sender: data.senderId,
                content: data.content,
                channel: data.channel
            });
            await msg.save();
            const populatedMsg = await msg.populate('sender', 'name role department');
            io.to(data.channel).emit('receiveMessage', populatedMsg);
        } catch (err) {
            console.error(err);
        }
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

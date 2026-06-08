const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIO = require('socket.io');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: "http://localhost:3000",
    credentials: true
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.error('MongoDB connection error:', err));

// Models
const User = require('./models/User');
const Exam = require('./models/Exam');
const Result = require('./models/Result');
const QuestionSet = require('./models/QuestionSet');

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/exams', require('./routes/exams'));
app.use('/api/results', require('./routes/results'));
app.use('/api/admin', require('./routes/admin'));

// Socket.io for real-time proctoring
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  
  socket.on('join-exam', (examId, userId) => {
    socket.join(`exam_${examId}`);
    socket.to(`exam_${examId}`).emit('user-joined', userId);
  });
  
  socket.on('violation', (data) => {
    io.to(`exam_${data.examId}`).emit('violation-detected', {
      userId: data.userId,
      type: data.type,
      timestamp: Date.now()
    });
  });
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
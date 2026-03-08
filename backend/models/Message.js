const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    content: { type: String, required: true },
    channel: { type: String, default: 'General' },
    timestamp: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Message', MessageSchema);

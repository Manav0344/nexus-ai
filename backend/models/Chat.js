const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  tokens: { type: Number, default: 0 },
  reactions: [{ type: String, enum: ['👍','👎','❤️','⭐','😂'] }],
  isEdited: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const chatSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: 'New Chat', maxlength: 100 },
  messages: [messageSchema],
  model: { type: String, default: 'llama-3.3-70b-versatile' },
  totalTokens: { type: Number, default: 0 },
  isPinned: { type: Boolean, default: false },
  isArchived: { type: Boolean, default: false },
  isShared: { type: Boolean, default: false },
  shareId: { type: String, unique: true, sparse: true },
  folder: { type: String, default: '' },
  tags: [{ type: String }],
  systemPrompt: { type: String, default: '' },
  temperature: { type: Number, default: 0.7 },
}, { timestamps: true });

chatSchema.methods.generateTitle = function () {
  const firstUserMsg = this.messages.find(m => m.role === 'user');
  if (firstUserMsg) {
    this.title = firstUserMsg.content.substring(0, 60).trim() + (firstUserMsg.content.length > 60 ? '...' : '');
  }
};

module.exports = mongoose.model('Chat', chatSchema);

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  isActive: { type: Boolean, default: true },
  totalMessages: { type: Number, default: 0 },
  totalTokens: { type: Number, default: 0 },
  lastLogin: { type: Date },
  // Preferences
  preferences: {
    theme: { type: String, default: 'dark' },
    language: { type: String, default: 'en' },
    defaultModel: { type: String, default: 'llama-3.3-70b-versatile' },
    fontSize: { type: String, default: 'medium' },
    sendOnEnter: { type: Boolean, default: true },
    showTimestamps: { type: Boolean, default: true },
    compactMode: { type: Boolean, default: false },
    systemPrompt: { type: String, default: '' },
  },
  // Usage stats
  usage: {
    dailyMessages: { type: Number, default: 0 },
    lastResetDate: { type: Date, default: Date.now },
    totalSessions: { type: Number, default: 0 },
  },
  // Shared prompts saved
  savedPrompts: [{
    title: String,
    content: String,
    createdAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);

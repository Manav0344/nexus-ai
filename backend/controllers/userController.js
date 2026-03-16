const User = require('../models/User');
const Chat = require('../models/Chat');

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ user });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateProfile = async (req, res) => {
  try {
    const { name, avatar } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id, { name, avatar }, { new: true }
    ).select('-password');
    res.json({ user });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updatePreferences = async (req, res) => {
  try {
    const allowed = ['theme','language','defaultModel','fontSize','sendOnEnter','showTimestamps','compactMode','systemPrompt'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[`preferences.${k}`] = req.body[k]; });
    const user = await User.findByIdAndUpdate(
      req.user._id, { $set: updates }, { new: true }
    ).select('-password');
    res.json({ user });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getStats = async (req, res) => {
  try {
    const [user, chatCount, recentChats] = await Promise.all([
      User.findById(req.user._id).select('totalMessages totalTokens usage createdAt'),
      Chat.countDocuments({ user: req.user._id }),
      Chat.find({ user: req.user._id }).sort({ updatedAt: -1 }).limit(5).select('title updatedAt messages'),
    ]);
    const avgMessages = chatCount > 0 ? Math.round(user.totalMessages / chatCount) : 0;
    res.json({
      totalMessages: user.totalMessages,
      totalTokens: user.totalTokens,
      totalChats: chatCount,
      avgMessagesPerChat: avgMessages,
      memberSince: user.createdAt,
      recentChats,
    });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.savePrompt = async (req, res) => {
  try {
    const { title, content } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $push: { savedPrompts: { title, content } } },
      { new: true }
    ).select('savedPrompts');
    res.json({ savedPrompts: user.savedPrompts });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deletePrompt = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { savedPrompts: { _id: req.params.promptId } } },
      { new: true }
    ).select('savedPrompts');
    res.json({ savedPrompts: user.savedPrompts });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getSavedPrompts = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('savedPrompts');
    res.json({ savedPrompts: user.savedPrompts });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;
    const user = await User.findById(req.user._id);
    if (!(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Incorrect password' });
    }
    await Chat.deleteMany({ user: req.user._id });
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: 'Account deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

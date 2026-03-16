const User = require('../models/User');
const Chat = require('../models/Chat');

exports.getStats = async (req, res) => {
  try {
    const [totalUsers, totalChats, activeUsers, recentUsers] = await Promise.all([
      User.countDocuments(),
      Chat.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.find().sort({ createdAt: -1 }).limit(5).select('name email createdAt totalMessages'),
    ]);

    const tokenStats = await User.aggregate([
      { $group: { _id: null, totalTokens: { $sum: '$totalTokens' }, totalMessages: { $sum: '$totalMessages' } } }
    ]);

    res.json({
      stats: {
        totalUsers,
        totalChats,
        activeUsers,
        totalTokens: tokenStats[0]?.totalTokens || 0,
        totalMessages: tokenStats[0]?.totalMessages || 0,
      },
      recentUsers,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(),
    ]);

    res.json({ users, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const { role, isActive } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role, isActive },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }
    await User.findByIdAndDelete(req.params.id);
    await Chat.deleteMany({ user: req.params.id });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

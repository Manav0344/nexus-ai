const Groq = require('groq-sdk');
const Chat = require('../models/Chat');
const User = require('../models/User');
const { v4: uuidv4 } = require('uuid');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const DEFAULT_SYSTEM = `You are NexusAI, an advanced AI assistant. You are helpful, knowledgeable, concise, and friendly.
You can: answer questions, generate/explain/debug code, write emails/essays, solve problems, summarize text, translate languages, and much more.
When writing code, always use proper markdown code blocks with the language specified.
Format responses clearly using markdown where appropriate.`;

const getSystemPrompt = (chat, user) => {
  if (chat?.systemPrompt) return chat.systemPrompt;
  if (user?.preferences?.systemPrompt) return user.preferences.systemPrompt;
  return DEFAULT_SYSTEM;
};

exports.getChats = async (req, res) => {
  try {
    const { folder, tag, search } = req.query;
    let query = { user: req.user._id, isArchived: false };
    if (folder) query.folder = folder;
    if (tag) query.tags = tag;
    if (search) query.title = { $regex: search, $options: 'i' };

    const chats = await Chat.find(query)
      .select('title createdAt updatedAt isPinned totalTokens folder tags isShared shareId model')
      .sort({ isPinned: -1, updatedAt: -1 });
    res.json({ chats });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getChat = async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    res.json({ chat });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getSharedChat = async (req, res) => {
  try {
    const chat = await Chat.findOne({ shareId: req.params.shareId, isShared: true });
    if (!chat) return res.status(404).json({ error: 'Shared chat not found' });
    res.json({ chat });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.createChat = async (req, res) => {
  try {
    const { systemPrompt, model, folder } = req.body;
    const chat = await Chat.create({
      user: req.user._id,
      messages: [],
      systemPrompt: systemPrompt || '',
      model: model || req.user.preferences?.defaultModel || 'llama-3.3-70b-versatile',
      folder: folder || '',
    });
    res.status(201).json({ chat });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.sendMessage = async (req, res) => {
  try {
    const { chatId, message, model, temperature = 0.7 } = req.body;
    if (!message?.trim()) return res.status(400).json({ error: 'Message is required' });

    const user = await User.findById(req.user._id);
    let chat;
    if (chatId) {
      chat = await Chat.findOne({ _id: chatId, user: req.user._id });
      if (!chat) return res.status(404).json({ error: 'Chat not found' });
    } else {
      chat = await Chat.create({
        user: req.user._id,
        messages: [],
        model: model || user.preferences?.defaultModel || 'llama-3.3-70b-versatile',
      });
    }

    chat.messages.push({ role: 'user', content: message });

    const systemPrompt = getSystemPrompt(chat, user);
    const msgs = [
      { role: 'system', content: systemPrompt },
      ...chat.messages.slice(-30).map(m => ({ role: m.role, content: m.content })),
    ];

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    res.write(`data: ${JSON.stringify({ type: 'chatId', chatId: chat._id })}\n\n`);

    const stream = await groq.chat.completions.create({
      model: model || chat.model || 'llama-3.3-70b-versatile',
      messages: msgs,
      stream: true,
      max_tokens: 8192,
      temperature: parseFloat(temperature),
    });

    let fullContent = '';
    let totalTokens = 0;

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content || '';
      if (delta) {
        fullContent += delta;
        res.write(`data: ${JSON.stringify({ type: 'delta', content: delta })}\n\n`);
      }
      if (chunk.usage) totalTokens = chunk.usage.total_tokens;
    }

    chat.messages.push({ role: 'assistant', content: fullContent, tokens: totalTokens });
    chat.totalTokens += totalTokens;
    if (chat.messages.length === 2) chat.generateTitle();
    await chat.save();

    await User.findByIdAndUpdate(req.user._id, {
      $inc: { totalMessages: 1, totalTokens: totalTokens, 'usage.dailyMessages': 1 }
    });

    res.write(`data: ${JSON.stringify({ type: 'done', chatId: chat._id, title: chat.title })}\n\n`);
    res.end();
  } catch (err) {
    console.error(err);
    if (!res.headersSent) res.status(500).json({ error: err.message });
    else { res.write(`data: ${JSON.stringify({ type: 'error', error: err.message })}\n\n`); res.end(); }
  }
};

exports.regenerateMessage = async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ error: 'Chat not found' });

    // Remove last assistant message
    if (chat.messages[chat.messages.length - 1]?.role === 'assistant') {
      chat.messages.pop();
    }

    const systemPrompt = getSystemPrompt(chat, req.user);
    const msgs = [
      { role: 'system', content: systemPrompt },
      ...chat.messages.slice(-30).map(m => ({ role: m.role, content: m.content })),
    ];

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');

    const stream = await groq.chat.completions.create({
      model: chat.model || 'llama-3.3-70b-versatile',
      messages: msgs,
      stream: true,
      max_tokens: 8192,
    });

    let fullContent = '';
    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content || '';
      if (delta) { fullContent += delta; res.write(`data: ${JSON.stringify({ type: 'delta', content: delta })}\n\n`); }
    }

    chat.messages.push({ role: 'assistant', content: fullContent });
    await chat.save();
    res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
    res.end();
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
};

exports.renameChat = async (req, res) => {
  try {
    const chat = await Chat.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { title: req.body.title },
      { new: true }
    ).select('title');
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    res.json({ chat });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.deleteChat = async (req, res) => {
  try {
    const chat = await Chat.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    res.json({ message: 'Chat deleted' });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.togglePin = async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    chat.isPinned = !chat.isPinned;
    await chat.save();
    res.json({ chat });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.toggleShare = async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    chat.isShared = !chat.isShared;
    if (chat.isShared && !chat.shareId) chat.shareId = uuidv4();
    await chat.save();
    res.json({ chat, shareUrl: chat.isShared ? `/shared/${chat.shareId}` : null });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.updateTags = async (req, res) => {
  try {
    const chat = await Chat.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { tags: req.body.tags, folder: req.body.folder },
      { new: true }
    );
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    res.json({ chat });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.addReaction = async (req, res) => {
  try {
    const { messageIndex, reaction } = req.body;
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    if (chat.messages[messageIndex]) {
      const msg = chat.messages[messageIndex];
      const idx = msg.reactions.indexOf(reaction);
      if (idx > -1) msg.reactions.splice(idx, 1);
      else msg.reactions.push(reaction);
      await chat.save();
    }
    res.json({ message: 'Reaction updated' });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.clearAllChats = async (req, res) => {
  try {
    await Chat.deleteMany({ user: req.user._id });
    res.json({ message: 'All chats cleared' });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.archiveChat = async (req, res) => {
  try {
    const chat = await Chat.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isArchived: true },
      { new: true }
    );
    if (!chat) return res.status(404).json({ error: 'Chat not found' });
    res.json({ message: 'Chat archived' });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getArchivedChats = async (req, res) => {
  try {
    const chats = await Chat.find({ user: req.user._id, isArchived: true })
      .select('title createdAt updatedAt').sort({ updatedAt: -1 });
    res.json({ chats });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

exports.getFolders = async (req, res) => {
  try {
    const folders = await Chat.distinct('folder', { user: req.user._id, folder: { $ne: '' } });
    res.json({ folders });
  } catch (err) { res.status(500).json({ error: err.message }); }
};

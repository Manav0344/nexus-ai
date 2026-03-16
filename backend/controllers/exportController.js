const archiver = require('archiver');
const Chat = require('../models/Chat');

// Generate a beautiful HTML file from chat messages
const generateChatHTML = (chat) => {
  const messages = chat.messages.map(m => {
    const isUser = m.role === 'user';
    const time = new Date(m.createdAt).toLocaleString();
    return `
    <div class="message ${isUser ? 'user' : 'assistant'}">
      <div class="avatar">${isUser ? '👤' : '🤖'}</div>
      <div class="bubble">
        <div class="role">${isUser ? 'You' : 'NexusAI'} <span class="time">${time}</span></div>
        <div class="content">${escapeHtml(m.content)}</div>
      </div>
    </div>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${escapeHtml(chat.title)} — NexusAI Export</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      background: #0f0f0f;
      color: #e5e5e5;
      min-height: 100vh;
      padding: 40px 20px;
    }
    .container { max-width: 800px; margin: 0 auto; }
    .header {
      text-align: center;
      margin-bottom: 40px;
      padding-bottom: 24px;
      border-bottom: 1px solid #2a2a2a;
    }
    .header .logo {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
    }
    .header .logo-icon {
      width: 40px; height: 40px;
      background: #4f46e5;
      border-radius: 12px;
      display: flex; align-items: center; justify-content: center;
      font-size: 20px;
    }
    .header h1 { font-size: 24px; font-weight: 700; color: #fff; }
    .header .meta { font-size: 13px; color: #666; margin-top: 8px; }
    .messages { display: flex; flex-direction: column; gap: 24px; }
    .message { display: flex; gap: 12px; align-items: flex-start; }
    .message.user { flex-direction: row-reverse; }
    .avatar {
      width: 36px; height: 36px;
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      font-size: 18px; flex-shrink: 0;
      background: #1e1e1e;
      border: 1px solid #2a2a2a;
    }
    .bubble { max-width: 80%; }
    .role {
      font-size: 11px;
      font-weight: 600;
      color: #888;
      margin-bottom: 6px;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .message.user .role { text-align: right; }
    .time { font-weight: 400; color: #555; margin-left: 8px; }
    .content {
      padding: 14px 18px;
      border-radius: 16px;
      font-size: 14px;
      line-height: 1.7;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .message.user .content {
      background: #4f46e5;
      color: #fff;
      border-top-right-radius: 4px;
    }
    .message.assistant .content {
      background: #1a1a1a;
      color: #e5e5e5;
      border: 1px solid #2a2a2a;
      border-top-left-radius: 4px;
    }
    .footer {
      text-align: center;
      margin-top: 40px;
      padding-top: 24px;
      border-top: 1px solid #2a2a2a;
      font-size: 12px;
      color: #555;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">
        <div class="logo-icon">✨</div>
        <span style="font-size:20px;font-weight:700;color:#fff">NexusAI</span>
      </div>
      <h1>${escapeHtml(chat.title)}</h1>
      <div class="meta">
        ${chat.messages.length} messages &nbsp;•&nbsp;
        Exported on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
      </div>
    </div>
    <div class="messages">
      ${messages}
    </div>
    <div class="footer">
      Exported from NexusAI &nbsp;•&nbsp; ${new Date().toISOString()}
    </div>
  </div>
</body>
</html>`;
};

const escapeHtml = (str) => String(str)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

// Export single chat as ZIP
exports.exportChat = async (req, res) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user._id });
    if (!chat) return res.status(404).json({ error: 'Chat not found' });

    const safeName = chat.title.replace(/[^a-z0-9]/gi, '_').toLowerCase().substring(0, 40);
    const filename = `nexusai_${safeName}_${Date.now()}.zip`;

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const archive = archiver('zip', { zlib: { level: 9 } });
    archive.pipe(res);

    // Add HTML file
    const htmlContent = generateChatHTML(chat);
    archive.append(htmlContent, { name: 'chat.html' });

    // Add JSON file
    const jsonContent = JSON.stringify({
      title: chat.title,
      exportedAt: new Date().toISOString(),
      totalMessages: chat.messages.length,
      messages: chat.messages.map(m => ({
        role: m.role,
        content: m.content,
        createdAt: m.createdAt,
      })),
    }, null, 2);
    archive.append(jsonContent, { name: 'chat.json' });

    // Add README
    const readmeContent = `# NexusAI Chat Export

**Title:** ${chat.title}
**Messages:** ${chat.messages.length}
**Exported:** ${new Date().toLocaleString()}

## Files Included

- **chat.html** — Open this in any browser to read the conversation
- **chat.json** — Raw data in JSON format for developers

## How to View

1. Open \`chat.html\` in your web browser
2. That's it! No internet connection required.

---
Exported from NexusAI
`;
    archive.append(readmeContent, { name: 'README.md' });

    await archive.finalize();
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
};

// Export ALL chats as one ZIP
exports.exportAllChats = async (req, res) => {
  try {
    const chats = await Chat.find({ user: req.user._id }).sort({ createdAt: -1 });
    if (!chats.length) return res.status(404).json({ error: 'No chats to export' });

    const filename = `nexusai_all_chats_${Date.now()}.zip`;
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    const archive = archiver('zip', { zlib: { level: 9 } });
    archive.pipe(res);

    // Add each chat as its own HTML + JSON inside a folder
    chats.forEach((chat, index) => {
      const safeName = chat.title.replace(/[^a-z0-9]/gi, '_').toLowerCase().substring(0, 30);
      const folder = `chat_${String(index + 1).padStart(2, '0')}_${safeName}`;

      archive.append(generateChatHTML(chat), { name: `${folder}/chat.html` });
      archive.append(JSON.stringify({
        title: chat.title,
        exportedAt: new Date().toISOString(),
        messages: chat.messages.map(m => ({
          role: m.role,
          content: m.content,
          createdAt: m.createdAt,
        })),
      }, null, 2), { name: `${folder}/chat.json` });
    });

    // Add summary index
    const index = `# NexusAI — All Chats Export

**Total Chats:** ${chats.length}
**Exported:** ${new Date().toLocaleString()}

## Chats

${chats.map((c, i) => `${i + 1}. **${c.title}** — ${c.messages.length} messages`).join('\n')}

## How to View
Open any \`chat.html\` file in your browser.
`;
    archive.append(index, { name: 'INDEX.md' });

    await archive.finalize();
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
};

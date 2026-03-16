const Groq = require('groq-sdk');
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const streamTool = async (res, systemPrompt, userPrompt) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const stream = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || 'llama3-8b-8192',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    stream: true,
    max_tokens: 4096,
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content || '';
    if (delta) res.write(`data: ${JSON.stringify({ content: delta })}\n\n`);
  }
  res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
  res.end();
};

exports.generateCode = async (req, res) => {
  try {
    const { description, language = 'javascript' } = req.body;
    await streamTool(res,
      `You are an expert ${language} developer. Generate clean, well-commented, production-ready code. Always wrap code in markdown code blocks.`,
      `Generate ${language} code for: ${description}`
    );
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
};

exports.debugCode = async (req, res) => {
  try {
    const { code, language = 'javascript', error: errorMsg } = req.body;
    const prompt = errorMsg
      ? `Debug this ${language} code that produces this error: "${errorMsg}"\n\n\`\`\`${language}\n${code}\n\`\`\``
      : `Review and debug this ${language} code, identify all bugs and issues:\n\n\`\`\`${language}\n${code}\n\`\`\``;
    await streamTool(res,
      `You are an expert code debugger. Identify bugs, explain the issues clearly, and provide fixed code. Use markdown formatting.`,
      prompt
    );
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
};

exports.summarizeText = async (req, res) => {
  try {
    const { text, style = 'concise' } = req.body;
    const styleMap = {
      concise: 'Provide a concise 2-3 sentence summary.',
      detailed: 'Provide a detailed summary with key points as bullet points.',
      bullets: 'Summarize as a structured bullet-point list with key insights.',
    };
    await streamTool(res,
      `You are an expert at summarizing content clearly and accurately. ${styleMap[style] || styleMap.concise}`,
      `Summarize the following text:\n\n${text}`
    );
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
};

exports.generateImage = async (req, res) => {
  res.status(400).json({
    error: 'Image generation is not available with Groq. Please add an OPENAI_API_KEY to use DALL-E image generation.'
  });
};

exports.explainCode = async (req, res) => {
  try {
    const { code, language = 'javascript' } = req.body;
    await streamTool(res,
      `You are an expert teacher explaining code clearly. Break down complex concepts into simple explanations. Use markdown formatting.`,
      `Explain this ${language} code line by line:\n\n\`\`\`${language}\n${code}\n\`\`\``
    );
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ error: err.message });
  }
};

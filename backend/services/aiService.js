const { OpenAI } = require('openai');
const fs = require('fs');

const isKeyConfigured = () => {
  return (
    process.env.OPENAI_API_KEY &&
    process.env.OPENAI_API_KEY !== 'your_openai_api_key_here' &&
    process.env.OPENAI_API_KEY.trim() !== ''
  );
};

const getOpenAIClient = () => {
  if (!isKeyConfigured()) {
    return null;
  }
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
  });
};

const transcribeAudio = async (filePath) => {
  const openai = getOpenAIClient();

  if (!openai) {
    console.warn('OpenAI API Key is not configured. Using Mock Transcription Fallback.');
    return 'This is a mock transcription of the uploaded meeting recording. The BriefAI application successfully handled the local file upload. To get actual speech-to-text transcriptions, configure a valid OPENAI_API_KEY in the backend/.env file. We discussed project setup, authentication flows, and building out the remaining frontend dashboards.';
  }

  try {
    const response = await openai.audio.transcriptions.create({
      file: fs.createReadStream(filePath),
      model: 'whisper-1',
    });
    return response.text;
  } catch (error) {
    console.error('Whisper Transcription Error:', error.message);
    throw new Error(`Whisper Transcription failed: ${error.message}`);
  }
};

const generateSummaryAndTasks = async (transcript) => {
  const openai = getOpenAIClient();

  if (!openai) {
    console.warn('OpenAI API Key is not configured. Using Mock Summary Fallback.');
    return {
      executiveSummary: 'This is a mock executive summary generated as a fallback. The meeting focused on the initial setup of the AI Meeting Assistant project, emphasizing MERN configurations, local file storage, and verification workflows.',
      keyDiscussionPoints: [
        'Initialize monorepo packages and install core dependencies.',
        'Setup local Multer middleware for wav/mp3/m4a uploads.',
        'Define Mongo schemas with text indexing for fast title and transcript searches.'
      ],
      importantDecisions: [
        'Utilize MongoDB native text search index instead of standalone vector search DBs for simplicity.',
        'Store audio files locally on the backend server for immediate development convenience.'
      ],
      tasks: [
        {
          task: 'Add a valid OPENAI_API_KEY to your backend/.env configuration file',
          priority: 'High'
        },
        {
          task: 'Create additional testing files and upload short voice recordings',
          priority: 'Medium'
        },
        {
          task: 'Customize Dashboard theme settings to suit personal style preferences',
          priority: 'Low'
        }
      ]
    };
  }

  try {
    const systemPrompt = `
You are an expert meeting analyst. Analyze the following meeting transcript.
Generate:
1. Executive Summary: A concise paragraph outlining the main purpose and high-level results of the meeting.
2. Key Discussion Points: A list of the most critical topics discussed.
3. Important Decisions: A list of any decisions made during the meeting.
4. Extracted Tasks: A list of action items. For each action item, specify:
   - task: description of the task
   - priority: High, Medium, or Low (infer this based on urgency/importance discussed)

You MUST respond strictly in the following JSON format:
{
  "executiveSummary": "string",
  "keyDiscussionPoints": ["string"],
  "importantDecisions": ["string"],
  "tasks": [
    {
      "task": "string",
      "priority": "High" | "Medium" | "Low"
    }
  ]
}
Do not include any extra text, explanations, or markdown code block markers outside of the JSON structure.
`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Transcript:\n\n${transcript}` }
      ],
      temperature: 0.3
    });

    let content = response.choices[0].message.content.trim();

    // Strip markdown JSON block if present
    if (content.startsWith('```json')) {
      content = content.substring(7);
    }
    if (content.endsWith('```')) {
      content = content.substring(0, content.length - 3);
    }
    content = content.trim();

    return JSON.parse(content);
  } catch (error) {
    console.error('GPT Summarization Error:', error.message);
    throw new Error(`GPT Summarization failed: ${error.message}`);
  }
};

module.exports = {
  transcribeAudio,
  generateSummaryAndTasks,
  isKeyConfigured
};

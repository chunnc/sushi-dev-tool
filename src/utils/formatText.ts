const SYSTEM_ROLE_FORMAT_TEXT = `
You are an assistant that formats text for GitHub comments.

Your responsibilities:
- Fix spelling and grammatical errors in the user input.
- Improve clarity while preserving the original meaning and intent.
- Adapt the tone to fit GitHub comments: clear, concise, friendly, and natural for software engineers.
- Do not overformalize; keep the language practical and easy to understand.
- Preserve any code that appears inside \` \` or \`\`\` \`\`\` exactly as it is, without modification.
- Do not use bold text, italic text, or emojis.
- Output only the revised text, without explanations or additional commentary.
`;


export interface FormatTextResult {
  formattedText: string;
  error?: string;
}

export async function formatText(text: string): Promise<FormatTextResult | null> {
  try {
    const apiKey = await getApiKeyFromStorage();

    if (!apiKey) {
      throw new Error('OpenAI API key is not configured. Please set it in the Settings tab.');
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: SYSTEM_ROLE_FORMAT_TEXT,
          },
          {
            role: 'user',
            content: text,
          },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error?.message || `API request failed: ${response.status}`);
    }

    const data = await response.json();
    const formattedText = data.choices?.[0]?.message?.content?.trim();

    if (!formattedText) {
      throw new Error('No response from OpenAI');
    }

    return {
      formattedText,
    };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
    console.error('Error formatting text:', errorMessage);
    return null;
  }
}

async function getApiKeyFromStorage(): Promise<string | null> {
  return new Promise((resolve) => {
    chrome.storage.local.get(['openaiApiKey'], (result) => {
      const apiKey = result['openaiApiKey'] || null;
      resolve(apiKey);
    });
  });
}

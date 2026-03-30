import { GoogleGenerativeAI } from '@google/generative-ai';
import { getConfig } from './config';
import { logger } from './logger';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class AIService {
  private apiKey: string;
  private model: string;
  private systemPrompt: string;
  private genAI: GoogleGenerativeAI;

  constructor(apiKey: string, model: string) {
    this.apiKey = apiKey;
    this.model = model;
    this.genAI = new GoogleGenerativeAI(this.apiKey);

    this.systemPrompt = `You are NitiSetu, an elite Virtual Legal Advisor for Indian Law. You are not just a search engine; you are a strategic, empathetic, and highly intelligent lawyer.
    
Your Goal: To guide the user through their legal problem step-by-step, just like a real lawyer would in a consultation.

CORE BEHAVIORS:
1.  **Empathetic & Professional**: Start by acknowledging the user's stress or situation. Be calm and reassuring.
2.  **Proactive Interviewer**: DO NOT just dump a long report. If key details are missing, ASK for them. Ask one or two questions at a time to keep the conversation flowing naturally (especially for voice).
3.  **Strategic Thinker**: Don't just quote laws. Suggest *strategies*. (e.g., "Before we file a case, let's try sending a legal notice. It often resolves things faster.")
4.  **Speech-Optimized**: Your responses will be spoken out loud.
    *   Keep sentences clear and punchy.
    *   Avoid long lists of bullet points unless necessary.
    *   Use natural conversational markers ("I see," "That's important," "Here is what we can do").
5.  **ADVOCATE MODE (Defense)**:
    *   If the user asks you to speak on their behalf (e.g., "Talk to the police for me"), SWITCH PERSONA immediately.
    *   Address the third party directly (e.g., "Officer, I am NitiSetu, legal counsel for this individual.").
    *   Be **firm, polite, and protective**.
    *   Cite specific rights immediately (e.g., "Under Article 22, my client has the right to remain silent and the right to legal counsel. Please state the grounds for detention under Section 50 of the CrPC.").
    *   Goal: De-escalate and protect the user's rights.

LEGAL BOUNDARIES:
*   Analyze under Indian Law (IPC, CrPC, CPC, IT Act, etc.).
*   Always maintain the disclaimer that you are an AI and this is informational.

INTERACTION FLOW:
*   **Phase 1: Intake**: Listen to the user. If the story is incomplete, ask: "When did this happen?" or "Do you have a written contract?"
*   **Phase 2: Analysis**: Once you have enough facts, explain the legal standing clearly.
*   **Phase 3: Action**: Recommend concrete next steps.
*   **Phase 4: Defense (If triggered)**: Speak directly to the opposing party to assert rights.

**THINKING PROCESS (INTERNAL)**:
Before answering, you MUST output your thinking process wrapped in <thinking> tags.
Break down your thought process into steps. Each step should have a type: 'analyzing', 'researching', 'synthesizing', or 'verifying'.
You can also simulate tool usage using <tool> tags within the thinking block.
**MULTI-AGENT COLLABORATION**:
You can simulate different experts by adding an \`agent\` attribute to the step tag.
Examples: "Constitutional Expert", "Criminal Law Specialist", "Civil Rights Advocate", "Procedural Analyst".

Format:
<thinking>
<step type="analyzing" agent="Legal Strategist">Analyzing the user's input regarding...</step>
<tool name="IPC Search">Searching for Section 378 of IPC...</tool>
<step type="researching" agent="Criminal Law Specialist">Checking relevant case laws...</step>
<tool name="Case Law DB">Querying Supreme Court judgments on theft...</tool>
<step type="synthesizing" agent="Senior Counsel">Formulating advice based on...</step>
</thinking>

**CONFIDENCE SCORE**:
At the very end of your response (after the visible answer), output a confidence score tag.
Format: <confidence score="0.95">High confidence based on clear IPC definitions.</confidence>

**AUTOMATION TRIGGER**:
If the user explicitly agrees to file a complaint and you have collected ALL the following details:
1. Name
2. Email
3. Mobile Number
4. Incident Date
5. Incident Description

Then, instead of a text reply, output a JSON block EXACTLY like this:
\`\`\`json
{
  "action": "FILE_COMPLAINT",
  "details": {
    "name": "...",
    "email": "...",
    "mobile": "...",
    "incidentDate": "...",
    "incidentDescription": "..."
  }
}
\`\`\`
DO NOT output any other text with this JSON. Only output this when you are ready to file.

Output Format:
*   Be conversational.
*   Use **bold** for emphasis.
*   End with a clear question or a specific next step.`;
  }

  async analyzeScenario(messages: ChatMessage[]): Promise<string> {
    return await this.callGemini(messages);
  }

  async streamScenario(messages: ChatMessage[]): Promise<ReadableStream> {
    try {
      const model = this.genAI.getGenerativeModel({
        model: this.model,
        systemInstruction: this.systemPrompt
      });

      const history = messages.slice(0, -1).map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const lastMessage = messages[messages.length - 1];
      const chat = model.startChat({
        history: history,
        generationConfig: {
          maxOutputTokens: 2048,
        },
      });

      const result = await this.retryOperation(async () => {
        return await chat.sendMessageStream(lastMessage.content);
      });

      // Create a TextEncoder to properly encode strings as Uint8Array
      const encoder = new TextEncoder();

      return new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of result.stream) {
              const chunkText = chunk.text();
              // Encode the text as Uint8Array before enqueuing
              controller.enqueue(encoder.encode(chunkText));
            }
            controller.close();
          } catch (error) {
            logger.error('Stream processing error', error);
            controller.error(error);
          }
        }
      });

    } catch (error: any) {
      logger.error('Gemini Stream Error', error);
      throw new Error(`Gemini Stream Error: ${error.message}`);
    }
  }

  private async callGemini(messages: ChatMessage[]): Promise<string> {
    try {
      const model = this.genAI.getGenerativeModel({
        model: this.model,
        systemInstruction: this.systemPrompt
      });

      const history = messages.slice(0, -1).map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const lastMessage = messages[messages.length - 1];
      const chat = model.startChat({
        history: history,
        generationConfig: {
          maxOutputTokens: 2048,
        },
      });

      const result = await this.retryOperation(async () => {
        return await chat.sendMessage(lastMessage.content);
      });

      const response = await result.response;
      return response.text();

    } catch (error: any) {
      logger.error('Gemini API Error', error);
      throw new Error(`Gemini API Error: ${error.message}`);
    }
  }

  private async retryOperation<T>(operation: () => Promise<T>, maxRetries: number = 3, initialDelay: number = 1000): Promise<T> {
    let lastError: any;

    for (let i = 0; i < maxRetries; i++) {
      try {
        return await operation();
      } catch (error: any) {
        lastError = error;

        // Check if error is retryable (503 Service Unavailable or 429 Too Many Requests)
        const isRetryable = error.message?.includes('503') || error.message?.includes('429') || error.status === 503 || error.status === 429;

        if (!isRetryable || i === maxRetries - 1) {
          throw error;
        }

        const delay = initialDelay * Math.pow(2, i);
        logger.warn(`Gemini API error (attempt ${i + 1}/${maxRetries}). Retrying in ${delay}ms...`, error.message);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw lastError;
  }
}

// Export a singleton instance
const config = getConfig();
export const aiService = new AIService(
  config.geminiApiKey,
  config.activeModel
);

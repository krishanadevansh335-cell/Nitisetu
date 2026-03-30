# NitiSetu Agentic Roadmap

## Phase 1: Foundation - Conversational Core
- [x] **Refactor UI to Chat Interface**
    - [x] Create `ChatInterface` component to replace `ScenarioInput`
    - [x] Design message bubbles (User vs AI)
    - [x] Add "Typing..." indicators
- [x] **Implement Conversational Memory**
    - [x] Update `AIService` to accept message history (not just single prompt)
    - [x] Manage chat state in `page.tsx` (append new messages)
    - [x] Update System Prompt to handle follow-up questions

## Phase 2: Real-time Speech-to-Speech
- [x] **Speech-to-Speech Pipeline**
    - [x] **STT (Input)**: Implement Web Speech API for real-time microphone transcription.
    - [x] **TTS (Output)**: Implement auto-playing speech synthesis for AI responses.
    - [x] **Seamless Flow**: Ensure the AI speaks immediately after generating text, creating a natural conversation loop.
    - [x] **Visualizer**: Add an audio visualizer to show when the AI is listening/speaking.

## Phase 3: Lawyer Persona & Proactive Agency
- [x] **Virtual Lawyer Persona**
    - [x] Update System Prompt to adopt a professional, empathetic, and strategic "Lawyer" tone.
    - [x] Implement "Interview Mode": AI proactively asks for missing details one by one instead of dumping a list.
- [x] **Voice-First Optimization**
    - [x] Tune TTS to be slower and more deliberate (like a lawyer).
    - [x] Ensure responses are concise enough for speech (avoid reading 5-page essays).
- [x] **Real-time Defense Mode (Advocate Persona)**
    - [x] Update System Prompt to handle "Talk on my behalf" requests.
    - [x] Enable AI to address third parties (e.g., "Officer, I am my client's legal counsel...") directly.

## Phase 4: Government Portal Automation (Option B)
- [x] **Browser Automation (Puppeteer)**
    - [x] Install `puppeteer` for server-side browser control.
    - [x] Create `AutomationService` to navigate web pages.
- [x] **Complaint Filing Workflow**
    - [x] **Data Collection**: Chat loop to gather Name, Address, Incident Details.
    - [x] **Form Filling**: Script to fill fields on a target portal (e.g., Cyber Crime or Consumer Forum).
    - [x] **Visual Feedback**: Send screenshots/status updates back to the chat (e.g., "I'm filling the address now...").
    - [x] **Human-in-the-Loop**: Pause for CAPTCHA/OTP and ask user to input it via chat.

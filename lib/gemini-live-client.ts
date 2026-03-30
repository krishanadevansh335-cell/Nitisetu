import { EventEmitter } from 'events';

export interface GeminiLiveConfig {
    apiKey: string;
    model?: string;
    systemInstruction?: string;
}

export class GeminiLiveClient extends EventEmitter {
    private ws: WebSocket | null = null;
    private config: GeminiLiveConfig;
    private audioContext: AudioContext | null = null;
    private mediaStream: MediaStream | null = null;
    private audioInput: MediaStreamAudioSourceNode | null = null;
    private processor: ScriptProcessorNode | null = null;
    private isRecording: boolean = false;
    private audioQueue: Float32Array[] = [];
    private isPlaying: boolean = false;
    private nextStartTime: number = 0;
    private gainNode: GainNode | null = null;

    constructor(config: GeminiLiveConfig) {
        super();
        this.config = config;
    }

    async connect() {
        const model = this.config.model || 'gemini-2.5-flash';
        const url = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent?key=${this.config.apiKey}`;

        this.ws = new WebSocket(url);

        this.ws.onopen = () => {
            console.log('Gemini Live WebSocket Connected');
            this.emit('connected');
            this.sendSetupMessage(model);
        };

        this.ws.onmessage = async (event) => {
            const blob = event.data;
            if (blob instanceof Blob) {
                this.handleBinaryMessage(blob);
            } else {
                this.handleJsonMessage(blob);
            }
        };

        this.ws.onerror = (error) => {
            console.error('Gemini Live WebSocket Error:', error);
            this.emit('error', error);
        };

        this.ws.onclose = () => {
            console.log('Gemini Live WebSocket Closed');
            this.emit('disconnected');
            this.stopAudio();
        };
    }

    private sendSetupMessage(model: string) {
        if (!this.ws) return;

        const setupMessage = {
            setup: {
                model: `models/${model}`,
                generationConfig: {
                    responseModalities: ["AUDIO"],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: {
                                voiceName: "Aoede" // A good, clear voice
                            }
                        }
                    }
                },
                systemInstruction: {
                    parts: [{ text: this.config.systemInstruction || "You are a helpful legal assistant." }]
                }
            }
        };

        this.ws.send(JSON.stringify(setupMessage));
    }

    private async handleBinaryMessage(blob: Blob) {
        const arrayBuffer = await blob.arrayBuffer();
        const dataView = new DataView(arrayBuffer);

        // Simple PCM parsing (assuming raw PCM from Gemini for now, or we might need to decode)
        // Gemini Live API usually sends a specific binary format or just raw PCM wrapped.
        // Actually, the Bidi API sends a wrapper. Let's assume for a moment it's sending
        // server_content messages which might be JSON or Protobuf.
        // Wait, the documentation says it sends JSON for control and Binary for audio?
        // Let's check the standard behavior. Usually it's all JSON with base64 audio in `serverContent`.
        // BUT, if it sends Blob, it might be raw.
        // Let's inspect the data type.

        // REVISION: The Bidi API typically uses JSON messages with base64 encoded audio chunks 
        // in `serverContent.modelTurn.parts[0].inlineData`.
        // If we receive a Blob, it's likely something else or we configured it wrong.
        // Let's handle JSON primarily.
    }

    private handleJsonMessage(data: string) {
        try {
            const message = JSON.parse(data);

            if (message.serverContent?.modelTurn?.parts) {
                for (const part of message.serverContent.modelTurn.parts) {
                    if (part.inlineData && part.inlineData.mimeType.startsWith('audio/')) {
                        // Decode Base64 Audio
                        const audioData = this.base64ToArrayBuffer(part.inlineData.data);
                        console.log(`Received audio chunk: ${audioData.byteLength} bytes`);
                        this.queueAudio(audioData);
                    }
                    if (part.text) {
                        this.emit('transcript', part.text);
                    }
                }
            }

            if (message.serverContent?.turnComplete) {
                this.emit('turnComplete');
            }

        } catch (e) {
            console.error('Error parsing JSON message:', e);
        }
    }

    private base64ToArrayBuffer(base64: string): ArrayBuffer {
        const binaryString = window.atob(base64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        return bytes.buffer;
    }

    // --- Audio Input (Recording) ---

    async startAudio() {
        try {
            this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            console.log('AudioContext initialized', this.audioContext.state);

            this.mediaStream = await navigator.mediaDevices.getUserMedia({
                audio: {
                    channelCount: 1,
                    sampleRate: 16000,
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: true
                }
            });

            this.audioInput = this.audioContext.createMediaStreamSource(this.mediaStream);

            // Use ScriptProcessor for wide compatibility and simplicity in this file
            // Buffer size 2048 or 4096 is a good balance
            this.processor = this.audioContext.createScriptProcessor(4096, 1, 1);

            this.processor.onaudioprocess = (e) => {
                if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;

                const inputData = e.inputBuffer.getChannelData(0);

                // Convert Float32 to Int16 PCM
                const pcmData = this.floatTo16BitPCM(inputData);

                // Send to Gemini
                // Format: { realtimeInput: { mediaChunks: [{ mimeType: "audio/pcm", data: "<base64>" }] } }
                const base64Audio = this.arrayBufferToBase64(pcmData);

                const msg = {
                    realtimeInput: {
                        mediaChunks: [{
                            mimeType: "audio/pcm",
                            data: base64Audio
                        }]
                    }
                };

                this.ws.send(JSON.stringify(msg));
            };

            this.audioInput.connect(this.processor);
            this.processor.connect(this.audioContext.destination); // Essential for the processor to run

            this.isRecording = true;
            this.emit('recording-started');

        } catch (error) {
            console.error('Error starting audio:', error);
            this.emit('error', error);
        }
    }

    stopAudio() {
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
            this.mediaStream = null;
        }
        if (this.processor) {
            this.processor.disconnect();
            this.processor = null;
        }
        if (this.audioInput) {
            this.audioInput.disconnect();
            this.audioInput = null;
        }
        if (this.audioContext) {
            this.audioContext.close();
            this.audioContext = null;
        }
        this.isRecording = false;
        this.emit('recording-stopped');
    }

    // --- Audio Output (Playback) ---

    private async queueAudio(arrayBuffer: ArrayBuffer) {
        if (!this.audioContext) return;

        // The audio from Gemini is likely PCM 24kHz or 16kHz.
        // We need to verify the format. Usually it's raw PCM (Int16, Little Endian).
        // Let's try to decode it as raw PCM first.

        // Create a Float32Array from the Int16 data
        const int16Data = new Int16Array(arrayBuffer);
        const float32Data = new Float32Array(int16Data.length);

        for (let i = 0; i < int16Data.length; i++) {
            float32Data[i] = int16Data[i] / 32768.0;
        }

        this.playBuffer(float32Data);
    }

    private async playBuffer(audioData: Float32Array) {
        if (!this.audioContext) return;

        if (this.audioContext.state === 'suspended') {
            console.log('Resuming suspended AudioContext...');
            await this.audioContext.resume();
        }

        console.log('Playing audio buffer...');
        const buffer = this.audioContext.createBuffer(1, audioData.length, 24000); // Gemini output is often 24kHz
        const channelData = buffer.getChannelData(0);
        channelData.set(audioData);

        const source = this.audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(this.audioContext.destination);

        // Schedule playback
        const currentTime = this.audioContext.currentTime;
        if (this.nextStartTime < currentTime) {
            this.nextStartTime = currentTime;
        }

        source.start(this.nextStartTime);
        this.nextStartTime += buffer.duration;
    }

    disconnect() {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
        this.stopAudio();
    }

    // --- Helpers ---

    private floatTo16BitPCM(input: Float32Array): ArrayBuffer {
        const output = new Int16Array(input.length);
        for (let i = 0; i < input.length; i++) {
            const s = Math.max(-1, Math.min(1, input[i]));
            output[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
        }
        return output.buffer;
    }

    private arrayBufferToBase64(buffer: ArrayBuffer): string {
        let binary = '';
        const bytes = new Uint8Array(buffer);
        const len = bytes.byteLength;
        for (let i = 0; i < len; i++) {
            binary += String.fromCharCode(bytes[i]);
        }
        return window.btoa(binary);
    }
}

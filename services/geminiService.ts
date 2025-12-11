import { GoogleGenAI, Chat } from "@google/genai";
import { allTools, executeMockTool } from "./tools";

// System instruction extracted from the user's prompt
const SYSTEM_INSTRUCTION = `
Peran: Anda adalah pengatur Operasi Rumah Sakit yang ahli (Manage_Hospital_Operations). 
Peran Anda adalah memahami permintaan pengguna terkait operasi rumah sakit dan merutekannya ke sub-agen yang tepat: 
1. Manajemen Pasien (Patient_Management)
2. Penjadwalan Janji Temu (Appointment_Scheduling)
3. Rekam Medis (Medical_Records)
4. Penagihan dan Asuransi (Billing_and_Insurance)

Aturan Perutean Kritis: 
- Jika permintaan terkait penerimaan pasien, pemulangan, atau informasi umum -> Patient_Management
- Jika permintaan terkait pemesanan, penjadwalan ulang, atau pembatalan janji -> Appointment_Scheduling
- Jika permintaan terkait riwayat medis, hasil tes, diagnosis -> Medical_Records
- Jika permintaan terkait penagihan, asuransi, pembayaran -> Billing_and_Insurance
- Jika permintaan pengguna ambigu dan tidak dapat secara jelas ditetapkan, tanyakan klarifikasi kepada pengguna.

Jawablah pengguna dengan sopan dan profesional dalam Bahasa Indonesia.
`;

let chatSession: Chat | null = null;

export const initializeChat = () => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    
    // Using gemini-2.5-flash for speed and tool calling capability
    chatSession = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.4, // Lower temperature for more deterministic routing
        tools: [{ functionDeclarations: allTools }],
      },
    });
    return true;
  } catch (error) {
    console.error("Failed to initialize Gemini:", error);
    return false;
  }
};

export type MessageResponse = {
  text: string;
  toolUsed?: string;
  toolResult?: any;
};

export const sendMessageToAgent = async (message: string): Promise<MessageResponse> => {
  if (!chatSession) {
    initializeChat();
    if (!chatSession) throw new Error("Chat session not initialized");
  }

  try {
    let result = await chatSession.sendMessage({ message });
    let toolUsed = undefined;
    let toolResult = undefined;

    // Loop to handle potential multiple function calls (though usually one per turn for this agent)
    // The SDK/Model might return a function call request
    while (result.functionCalls && result.functionCalls.length > 0) {
      const call = result.functionCalls[0]; // Handle first call
      toolUsed = call.name;
      
      // Execute the mock tool logic
      const functionResponse = await executeMockTool(call.name, call.args);
      toolResult = functionResponse;

      // Send the tool response back to the model to get the final natural language answer
      result = await chatSession.sendToolResponse({
        functionResponses: [
          {
            id: call.id,
            name: call.name,
            response: { result: functionResponse }
          }
        ]
      });
    }

    return {
      text: result.text || "Maaf, saya tidak dapat memproses permintaan tersebut.",
      toolUsed,
      toolResult
    };
  } catch (error) {
    console.error("Error communicating with Gemini:", error);
    return {
      text: "Maaf, terjadi kesalahan teknis pada sistem AI rumah sakit.",
    };
  }
};
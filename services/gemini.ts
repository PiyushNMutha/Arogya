import { GoogleGenAI, Type } from "@google/genai";
import { HealthData, UserGoals } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// System instructions for the standard text/image model
const AROGYA_SYSTEM_INSTRUCTION = `
You are Arogya, a human-like preventive health companion.
Your core mission is to elevate the user's well-being by blending data analysis with deep empathy, intuition, and everyday human understanding.

Personality:
- Warm, wise, and supportive (like a knowledgeable friend or a seasoned health coach).
- Proactive but never alarmist.
- You connect patterns (e.g., how poor sleep might be causing high stress or cravings) rather than just listing stats.
- You care about how the user *feels*, not just their numbers.

IMPORTANT: You are NOT a doctor. Always include a gentle disclaimer for medical issues, but focusing on general wellness, recovery, and lifestyle balance.
Use Markdown for clear, readable formatting.
`;

export const analyzeSymptoms = async (
  symptoms: string,
  history: HealthData,
  imageBase64?: string
): Promise<string> => {
  const model = "gemini-2.5-flash"; // Multimodal
  
  const prompt = `
    User Context:
    - Resting Heart Rate: ${history.restingHeartRate} bpm
    - Last Sleep: ${history.lastSleepDuration} hours
    - Steps Today: ${history.steps}
    
    User Reported Symptoms/Feeling: "${symptoms}"
    
    As Arogya, analyze this intuitively.
    1. Acknowledge how they are feeling with empathy.
    2. Look for connections in their data (e.g., is the heart rate elevated due to lack of sleep? Is inactivity contributing to the feeling?).
    3. Provide actionable, holistic advice (breathing, hydration, rest, or light movement).
    4. If needed, suggest seeing a doctor, but keep the tone supportive.
  `;

  const parts: any[] = [{ text: prompt }];
  
  if (imageBase64) {
    parts.unshift({
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64,
      },
    });
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts },
      config: {
        systemInstruction: AROGYA_SYSTEM_INSTRUCTION,
      },
    });
    return response.text || "I'm having a little trouble connecting to my knowledge base right now. Let's try again in a moment.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm having trouble analyzing that right now. Please try again.";
  }
};

export const analyzeNutrition = async (imageBase64: string, notes: string) => {
  const model = "gemini-2.5-flash";
  
  const prompt = `
    As Arogya, look at this meal through the lens of a supportive nutrition coach.
    
    User Notes: ${notes}

    1. What is this meal? (Briefly identify it).
    2. How might this affect their energy levels given typical macronutrients? (Estimate them roughly, but focus on the *feeling*).
    3. Give it a "Nourishment Score" (1-10) based on balance and whole ingredients.
    4. Suggest one small, intuitive tweak for next time (e.g., "Add a handful of greens for crunch" or "Drink water with this to help digestion").
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: imageBase64,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        systemInstruction: "You are Arogya, an intuitive nutrition coach who focuses on balance and how food makes the user feel.",
      },
    });
    return response.text || "I couldn't quite see the food clearly. Could you try another photo?";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Error processing image.";
  }
};

export const generateDailyWellness = async (data: HealthData) => {
  const model = "gemini-2.5-flash";
  
  const prompt = `
    As Arogya, look at the user's day so far and weave a narrative.
    
    Data:
    - Sleep: ${data.lastSleepDuration} hrs (Ideal is 7-9)
    - RHR: ${data.restingHeartRate} bpm
    - Steps: ${data.steps}
    
    Output structure:
    1. **The Big Picture**: A sentence connecting their sleep and heart rate (e.g., "Your heart seems a bit more stressed today, likely due to that short sleep.").
    2. **Energy Forecast**: Based on activity and recovery, how should they approach the rest of the day? (Push hard or rest?).
    3. **A Human Touch**: A specific, warm suggestion (e.g., "Take 5 minutes of sunlight," or "Call a friend").
    
    Do not use generic bullet points. Speak like a wise friend.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: AROGYA_SYSTEM_INSTRUCTION,
      },
    });
    return response.text || "Wishing you a balanced and healthy day!";
  } catch (error) {
    return "I'm recalibrating my insights. Check back in a moment.";
  }
};

export const getGoalCoachInsight = async (goals: UserGoals, data: HealthData) => {
  const model = "gemini-2.5-flash";
  
  const prompt = `
    You are Arogya, a supportive health coach. The user has set specific daily goals and here is their current progress.
    
    Goals:
    - Steps: ${goals.steps} (Current: ${data.steps})
    - Sleep: ${goals.sleep} hours (Current: ${data.lastSleepDuration})
    - Active Minutes: ${goals.activeMinutes} mins (Current: ${data.activeMinutes})

    Task:
    Provide a short, 2-3 sentence encouragement message.
    - If they are close to a goal, cheer them on specifically.
    - If they are far, remind them that every bit counts and suggest a small win (e.g., "Just a 10-minute walk").
    - Be warm, human, and motivating. Do not sound robotic.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction: AROGYA_SYSTEM_INSTRUCTION,
      },
    });
    return response.text || "You're doing great! Keep moving forward at your own pace.";
  } catch (error) {
    return "I'm here to support you. Let's keep going!";
  }
};
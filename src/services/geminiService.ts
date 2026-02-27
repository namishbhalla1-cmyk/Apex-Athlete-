import { GoogleGenAI, Type } from "@google/genai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey });

console.log("ENV OBJECT:", import.meta.env);
console.log("API KEY VALUE:", apiKey);

export const geminiService = {
  async analyzeFood(base64Image: string) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image,
              },
            },
            {
              text: "Analyze this meal. Provide estimated calories, protein, carbs, and fats. Also give it a health score from 1-100 and suggest a better alternative if it's unhealthy.",
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            calories: { type: Type.NUMBER },
            protein: { type: Type.NUMBER },
            carbs: { type: Type.NUMBER },
            fats: { type: Type.NUMBER },
            healthScore: { type: Type.NUMBER },
            alternative: { type: Type.STRING },
          },
          required: ["name", "calories", "protein", "carbs", "fats", "healthScore", "alternative"],
        },
      },
    });
    return JSON.parse(response.text || "{}");
  },

  async getCoachAdvice(query: string, userStats: any) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User Query: ${query}\nUser Stats: ${JSON.stringify(userStats)}\nAct as an elite sports coach. Provide specific, actionable advice.`,
      config: {
        systemInstruction: "You are Apex Coach, a world-class athletic trainer. You are direct, motivating, and scientifically accurate.",
      },
    });
    return response.text;
  },

  async generateTrainingPlan(userProfile: any) {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a 7-day training micro-cycle for a ${userProfile.skill_tier} ${userProfile.primary_sport} athlete. 
      Primary Goal: ${userProfile.goal}.
      Workout Location: ${userProfile.equipment_access}. 
      Available Equipment: ${userProfile.equipment_list || 'None (Bodyweight only)'}.
      Ensure all exercises are strictly possible with the listed equipment.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              day: { type: Type.STRING },
              focus: { type: Type.STRING },
              exercises: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    sets: { type: Type.NUMBER },
                    reps: { type: Type.STRING },
                    rpe: { type: Type.NUMBER },
                  },
                },
              },
            },
          },
        },
      },
    });
    return JSON.parse(response.text || "[]");
  },
};

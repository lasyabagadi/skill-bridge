import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface SkillGap {
  skill: string;
  category: 'Technical' | 'Soft' | 'Tool';
  importance: 'High' | 'Medium' | 'Low';
  learningPath: string[];
  estimatedTime: string;
}

export interface SkillPoint {
  subject: string;
  current: number;
  required: number;
}

export interface InterviewQuestion {
  question: string;
  context: string;
  suggestedAnswer: string;
}

export interface AnalysisResult {
  matchScore: number;
  strengths: string[];
  gaps: SkillGap[];
  tailoredResume: string;
  feedback: string;
  radarData: SkillPoint[];
  interviewPrep: InterviewQuestion[];
  marketDemand: 'High' | 'Medium' | 'Low';
  salaryRange: string;
}

export async function analyzeSkills(resumeText: string, jobDescription: string): Promise<AnalysisResult> {
  const model = "gemini-3.1-pro-preview";
  
  const prompt = `
    Analyze the following resume against the job description.
    
    Resume:
    ${resumeText}
    
    Job Description:
    ${jobDescription}
    
    Provide a comprehensive analysis in JSON format including:
    1. matchScore (0-100)
    2. strengths (array of strings)
    3. gaps (array of objects with skill, category, importance, learningPath, estimatedTime)
    4. tailoredResume (Markdown)
    5. feedback (string)
    6. radarData (array of 5-6 points with {subject, current, required} where values are 0-100)
    7. interviewPrep (array of 3 technical questions based on gaps)
    8. marketDemand ('High', 'Medium', 'Low')
    9. salaryRange (string)
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchScore: { type: Type.NUMBER },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          gaps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING },
                category: { type: Type.STRING },
                importance: { type: Type.STRING },
                learningPath: { type: Type.ARRAY, items: { type: Type.STRING } },
                estimatedTime: { type: Type.STRING }
              },
              required: ["skill", "category", "importance", "learningPath", "estimatedTime"]
            }
          },
          tailoredResume: { type: Type.STRING },
          feedback: { type: Type.STRING },
          radarData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                subject: { type: Type.STRING },
                current: { type: Type.NUMBER },
                required: { type: Type.NUMBER }
              }
            }
          },
          interviewPrep: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                context: { type: Type.STRING },
                suggestedAnswer: { type: Type.STRING }
              }
            }
          },
          marketDemand: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
          salaryRange: { type: Type.STRING }
        },
        required: ["matchScore", "strengths", "gaps", "tailoredResume", "feedback", "radarData", "interviewPrep", "marketDemand", "salaryRange"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}

export async function chatAssistant(message: string, context: string) {
  const model = "gemini-3-flash-preview";
  const chat = ai.chats.create({
    model,
    config: {
      systemInstruction: `You are a career coach assistant for Skill-Bridge. 
      You help users understand their skill gaps and provide advice on career paths.
      Context about the user's current analysis: ${context}`
    }
  });

  const response = await chat.sendMessage({ message });
  return response.text;
}

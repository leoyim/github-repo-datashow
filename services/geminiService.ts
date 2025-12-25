
import { GoogleGenAI, Type } from "@google/genai";
import { GithubRepo, LanguageData, RepoAnalysis } from "../types";

export async function getRepoInsights(repo: GithubRepo, languages: LanguageData[]): Promise<RepoAnalysis> {
  // Initialize the GenAI client with the mandatory apiKey property
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const topLanguages = languages.slice(0, 5).map(l => `${l.name} (${l.percentage}%)`).join(', ');
  
  const prompt = `
    Analyze this GitHub repository:
    Name: ${repo.full_name}
    Description: ${repo.description || 'No description provided'}
    Top Languages: ${topLanguages}
    Stars: ${repo.stargazers_count}
    Size: ${repo.size} KB
    
    Provide a professional technical summary, estimate complexity, and list key characteristics.
  `;

  // Use ai.models.generateContent to fetch content from the model directly
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          complexityScore: { type: Type.NUMBER, description: "1 to 10 scale" },
          keyFeatures: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          }
        },
        required: ["summary", "complexityScore", "keyFeatures"],
        propertyOrdering: ["summary", "complexityScore", "keyFeatures"]
      }
    }
  });

  // Extract text output using the .text property (not a method call)
  const jsonStr = (response.text || '{}').trim();
  const rawData = JSON.parse(jsonStr);
  
  return {
    ...rawData,
    estimatedLOC: 0 // Will be handled by the caller combining byte data
  };
}

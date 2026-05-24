import 'server-only';

import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Returns a configured instance of the GoogleGenerativeAI client.
 * Strictly checks for the existence of GEMINI_API_KEY in the environment.
 * 
 * @throws Error if GEMINI_API_KEY is missing.
 */
export function createGeminiClient(): GoogleGenerativeAI {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error(
      'AI configuration error: GEMINI_API_KEY environment variable is missing. ' +
      'Please check your .env.local file and set a valid API key.'
    );
  }

  return new GoogleGenerativeAI(apiKey);
}

interface FlashModelOptions {
  /**
   * If true, configures the model to return syntactically valid JSON responses.
   * Prompts used with this option must explicitly instruct the model to return JSON.
   */
  json?: boolean;
}

/**
 * Returns a generative model instance for the `gemini-1.5-flash` model.
 * 
 * @param options - Custom configuration options like enabling strict JSON mode.
 */
export function getFlashModel(options?: FlashModelOptions) {
  const client = createGeminiClient();
  
  return client.getGenerativeModel({
    model: 'gemini-1.5-flash',
    ...(options?.json
      ? {
          generationConfig: {
            responseMimeType: 'application/json',
          },
        }
      : {}),
  });
}

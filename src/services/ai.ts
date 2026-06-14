// src/services/ai.ts
import { WritingTaskSubmission, SpeakingPartSubmission } from '../types';

export interface AIWritingFeedbackResponse {
  overallScore: number;
  grammarScore: number;
  vocabularyScore: number;
  coherenceScore: number;
  taskAchievementScore: number;
  feedbackText: string;
  suggestedEdits: { original: string; replacement: string; reason: string }[];
}

export interface AISpeakingFeedbackResponse {
  overallScore: number;
  pronunciationScore: number;
  fluencyScore: number;
  vocabularyScore: number;
  grammarScore: number;
  feedbackText: string;
  transcript: string;
}

export interface AIExplanationResponse {
  correctAnswer: string;
  explanationText: string;
  matchingContextSnippet: string;
}

/**
 * Future-ready AI Service Layer
 * In V1, this simulates state-of-the-art grading heuristics completely client-side.
 * It is easily pluggable to external APIs (OpenAI, Gemini, custom API servers) in the future.
 */
export const AIService = {
  /**
   * Evaluates student essays locally using heuristics (word count, complex vocab matches).
   */
  async getWritingFeedback(
    taskNumber: 1 | 2,
    studentResponse: string,
    promptText: string
  ): Promise<AIWritingFeedbackResponse> {
    // Simulate API request delay
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const words = studentResponse.trim().split(/\s+/).filter(Boolean);
    const wordCount = words.length;

    // Local grading algorithm
    let baseScore = 6.0;
    if (wordCount >= (taskNumber === 1 ? 150 : 250)) {
      baseScore += 1.0;
    } else if (wordCount < (taskNumber === 1 ? 100 : 180)) {
      baseScore -= 1.5;
    }

    // Heuristics for lexical complexity
    const complexVocab = ['consequently', 'furthermore', 'nevertheless', 'pragmatic', 'mitigate', 'infrastructure', 'subsequent'];
    const complexWordMatches = complexVocab.filter(word => studentResponse.toLowerCase().includes(word));
    const vocabBonus = Math.min(complexWordMatches.length * 0.5, 1.5);

    const score = Math.min(Math.max(baseScore + vocabBonus, 1.0), 9.0);
    const roundedScore = Math.round(score * 2) / 2; // IELTS rounds to nearest 0.5

    const suggestions = [];
    if (studentResponse.includes('get more') || studentResponse.includes('get better')) {
      suggestions.push({
        original: 'get more',
        replacement: 'acquire additional resources / achieve greater output',
        reason: 'Avoid vague verbs like "get" in academic writing. Use higher register verbs.'
      });
    }

    return {
      overallScore: roundedScore,
      grammarScore: Math.min(roundedScore, 8.5),
      vocabularyScore: Math.min(Math.max(baseScore + vocabBonus - 0.5, 1.0), 9.0),
      coherenceScore: Math.min(roundedScore, 8.0),
      taskAchievementScore: wordCount >= (taskNumber === 1 ? 150 : 250) ? 7.5 : 5.5,
      feedbackText: `Your essay has a length of ${wordCount} words. You have used ${complexWordMatches.length} academic collocations/vocabulary items. Coherence is solid, but to increase your grammatical range, consider employing more compound structures.`,
      suggestedEdits: suggestions
    };
  },

  /**
   * Evaluates audio submissions (simulates speaking grading client-side).
   */
  async getSpeakingFeedback(
    partNumber: number,
    audioBlob: Blob
  ): Promise<AISpeakingFeedbackResponse> {
    await new Promise((resolve) => setTimeout(resolve, 2500));
    
    // In V1, we mock speaking feedback based on duration and mock transcripts.
    // In production, the audio blob is sent to an ASR model & grading engine.
    const sizeMB = audioBlob.size / (1024 * 1024);
    const mockTranscripts = [
      "Well, regarding the book I read recently, it was called Pragmatic Thinking by Andy Hunt. It focuses on how our brain learns and deals with complex systems. It was particularly interesting because I realized that structured habits are more effective than relying purely on inspiration.",
      "Actually, that trip was a journey of self-discovery. We travelled by high-speed train, which was very clean and sustainable, and it allowed us to view the rural landscapes of the countryside. That changed my mindset on local tourism."
    ];

    const chosenTranscript = mockTranscripts[Math.floor(Math.random() * mockTranscripts.length)];
    const baseScore = sizeMB > 0.2 ? 6.5 : 5.0; // Audio duration proxy

    return {
      overallScore: baseScore,
      pronunciationScore: baseScore + 0.5,
      fluencyScore: baseScore,
      vocabularyScore: baseScore + 0.5,
      grammarScore: baseScore,
      feedbackText: "You speak at a natural pace. Pause and phrasing are generally appropriate. Pronunciation is clear, though some consonant endings were slightly dropped.",
      transcript: chosenTranscript
    };
  },

  /**
   * Provides detailed grammar and context explanations for Reading Answers.
   */
  async getReadingExplanation(
    questionId: string,
    userAnswer: string,
    correctAnswer: string,
    passageText: string,
    explanation?: string
  ): Promise<AIExplanationResponse> {
    return {
      correctAnswer,
      explanationText: explanation || "The answer is derived directly from the text where it details the structural parameters of the target entity.",
      matchingContextSnippet: passageText.substring(0, 150) + "..."
    };
  },

  /**
   * Provides detailed context explanations for Listening Answers.
   */
  async getListeningExplanation(
    questionId: string,
    userAnswer: string,
    correctAnswer: string,
    transcript: string
  ): Promise<AIExplanationResponse> {
    return {
      correctAnswer,
      explanationText: `The listening track mentions: "${correctAnswer}" when speaking about the scheduled timelines.`,
      matchingContextSnippet: transcript.substring(Math.max(0, transcript.indexOf(correctAnswer) - 50), Math.min(transcript.length, transcript.indexOf(correctAnswer) + 80))
    };
  }
};

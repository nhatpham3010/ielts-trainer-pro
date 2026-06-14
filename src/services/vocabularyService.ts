// src/services/vocabularyService.ts
import { db } from '../config/db';
import { VocabItem, VocabProgress, FavoriteWord, ReviewItem } from '../types';

export const VocabularyService = {
  /**
   * Fetch all global vocabulary items from the library
   */
  async getVocabularyList(): Promise<VocabItem[]> {
    console.log('[VocabularyService] Fetching all vocabulary words from library');
    try {
      const list = await db.vocabulary.toArray();
      return list;
    } catch (err) {
      console.error('[VocabularyService] Error fetching vocabulary list:', err);
      return [];
    }
  },

  /**
   * Fetch a user's vocabulary progress entries
   */
  async getUserProgress(userId: string): Promise<VocabProgress[]> {
    try {
      return await db.vocabularyProgress.where('userId').equals(userId).toArray();
    } catch (err) {
      console.error('[VocabularyService] Error fetching user progress:', err);
      return [];
    }
  },

  /**
   * Fetch a user's favorite words list
   */
  async getUserFavorites(userId: string): Promise<FavoriteWord[]> {
    try {
      return await db.favorites.where('userId').equals(userId).toArray();
    } catch (err) {
      console.error('[VocabularyService] Error fetching user favorites:', err);
      return [];
    }
  },

  /**
   * Toggle a word's favorite status
   */
  async toggleFavorite(userId: string, wordId: string): Promise<boolean> {
    console.log(`[VocabularyService] Toggling favorite for user: ${userId}, word: ${wordId}`);
    try {
      // Look for existing record
      const fav = await db.favorites
        .where('userId')
        .equals(userId)
        .and(item => item.wordId === wordId)
        .first();

      if (fav) {
        // Remove favorite
        await db.favorites.delete(fav.id);
        console.log(`[VocabularyService] Favorite removed: ${fav.id}`);
        return false;
      } else {
        // Add favorite
        const newFav: FavoriteWord = {
          id: `fav-${userId}-${wordId}`,
          userId,
          wordId,
          createdAt: new Date()
        };
        await db.favorites.put(newFav);
        console.log(`[VocabularyService] Favorite added: ${newFav.id}`);
        return true;
      }
    } catch (err) {
      console.error('[VocabularyService] Error toggling favorite status:', err);
      return false;
    }
  },

  /**
   * Update Spaced Repetition progress for a word
   * Leitner boxes range 1 to 5.
   * If correct: box moves up (+1). If box becomes 5, it is MASTERED.
   * If incorrect: box is reset back to 1.
   */
  async updateSRSProgress(userId: string, wordId: string, isCorrect: boolean): Promise<VocabProgress> {
    console.log(`[VocabularyService] Updating SRS for user: ${userId}, word: ${wordId}, isCorrect: ${isCorrect}`);
    try {
      const now = new Date();
      
      // Check if progress entry already exists
      let progress = await db.vocabularyProgress
        .where('userId')
        .equals(userId)
        .and(item => item.wordId === wordId)
        .first();

      let nextBox = 1;
      let status: 'NEW' | 'LEARNING' | 'REVIEW' | 'MASTERED' = 'LEARNING';
      let daysToAdd = 1;
      let nextReviewCount = 1;

      if (progress) {
        nextReviewCount = (progress.reviewCount || 0) + 1;
        if (isCorrect) {
          nextBox = Math.min(progress.box + 1, 5);
        } else {
          nextBox = 1; // reset on error
        }
      } else {
        nextBox = isCorrect ? 2 : 1;
      }

      // Calculate days to next review based on box number
      switch (nextBox) {
        case 1:
          daysToAdd = 1; // 1 day
          status = 'LEARNING';
          break;
        case 2:
          daysToAdd = 3; // 3 days
          status = 'LEARNING';
          break;
        case 3:
          daysToAdd = 7; // 7 days
          status = 'REVIEW';
          break;
        case 4:
          daysToAdd = 14; // 14 days
          status = 'REVIEW';
          break;
        case 5:
          daysToAdd = 30; // 30 days - Mastered!
          status = 'MASTERED';
          break;
      }

      const nextReviewDate = new Date(Date.now() + daysToAdd * 24 * 60 * 60 * 1000);

      const updatedProgress: VocabProgress = {
        id: progress?.id || `progress-${userId}-${wordId}`,
        userId,
        wordId,
        box: nextBox,
        status,
        nextReviewDate,
        reviewCount: nextReviewCount
      };

      await db.vocabularyProgress.put(updatedProgress);

      // Sync the reviewQueue table
      const queueId = `queue-${userId}-${wordId}`;
      if (status === 'MASTERED') {
        // If mastered, remove from reviewQueue
        await db.reviewQueue.delete(queueId);
      } else {
        // Otherwise update/add to reviewQueue
        const queueItem: ReviewItem = {
          id: queueId,
          userId,
          wordId,
          dueDate: nextReviewDate
        };
        await db.reviewQueue.put(queueItem);
      }

      // Log activity
      const wordObj = await db.vocabulary.get(wordId);
      const wordName = wordObj?.word || 'vocabulary word';
      
      await db.activityLogs.add({
        id: `log-srs-${Date.now()}`,
        userId,
        actionText: `Reviewed vocabulary: "${wordName}" (${isCorrect ? 'Correct' : 'Incorrect'}) - moved to Box ${nextBox}.`,
        type: 'VOCAB',
        createdAt: new Date()
      });

      // Award study time: 1 minute per flashcard review
      const goal = await db.userGoals.where('userId').equals(userId).first();
      if (goal) {
        await db.userGoals.update(goal.id, {
          completedMinutes: Math.min(goal.completedMinutes + 1, goal.targetMinutes * 2),
          lastCompletedDate: new Date()
        });
      }

      return updatedProgress;
    } catch (err) {
      console.error('[VocabularyService] Error updating SRS progress:', err);
      // Return a temporary mockup progress
      return {
        id: `temp-${Date.now()}`,
        userId,
        wordId,
        box: 1,
        status: 'LEARNING',
        nextReviewDate: new Date(),
        reviewCount: 1
      };
    }
  },

  /**
   * Log vocabulary quiz completion and update stats
   */
  async logQuizCompletion(
    userId: string,
    score: number,
    total: number,
    accuracy: number
  ): Promise<void> {
    console.log(`[VocabularyService] Logging quiz: ${score}/${total} (${accuracy}%)`);
    try {
      // Record activity
      await db.activityLogs.add({
        id: `log-quiz-${Date.now()}`,
        userId,
        actionText: `Completed IELTS Vocabulary Quiz: Scored ${score}/${total} with ${accuracy}% accuracy.`,
        type: 'VOCAB',
        createdAt: new Date()
      });

      // Update study minutes: award 5 minutes for completing a quiz
      const goal = await db.userGoals.where('userId').equals(userId).first();
      if (goal) {
        await db.userGoals.update(goal.id, {
          completedMinutes: Math.min(goal.completedMinutes + 5, goal.targetMinutes * 2),
          lastCompletedDate: new Date()
        });
      }

      console.log('[VocabularyService] Quiz results logged successfully.');
    } catch (err) {
      console.error('[VocabularyService] Error logging quiz completion:', err);
    }
  }
};

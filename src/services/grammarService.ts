// src/services/grammarService.ts
import { db } from '../config/db';
import { GrammarItem, GrammarProgress, GrammarPracticeLog } from '../types';

export const GrammarService = {
  /**
   * Fetch all global grammar topics
   */
  async getGrammarList(): Promise<GrammarItem[]> {
    console.log('[GrammarService] Fetching all grammar topics');
    try {
      return await db.grammar.toArray();
    } catch (err) {
      console.error('[GrammarService] Error fetching grammar list:', err);
      return [];
    }
  },

  /**
   * Fetch user grammar progress (viewed lessons)
   */
  async getUserProgress(userId: string): Promise<GrammarProgress[]> {
    try {
      return await db.grammarProgress.where('userId').equals(userId).toArray();
    } catch (err) {
      console.error('[GrammarService] Error fetching user progress:', err);
      return [];
    }
  },

  /**
   * Mark a grammar topic lesson as viewed
   */
  async markAsViewed(userId: string, topicId: string): Promise<void> {
    console.log(`[GrammarService] Marking topic as viewed: ${topicId} for user ${userId}`);
    try {
      const id = `${userId}_${topicId}`;
      const record: GrammarProgress = {
        id,
        userId,
        topicId,
        viewed: true,
        completedAt: new Date()
      };
      await db.grammarProgress.put(record);

      // Fetch topic name for logging
      const topicObj = await db.grammar.get(topicId);
      const topicName = topicObj?.topic || 'Grammar Lesson';

      // Log in activity logs
      await db.activityLogs.add({
        id: `log-grammar-view-${Date.now()}`,
        userId,
        actionText: `Completed studying grammar topic: ${topicName}`,
        type: 'GRAMMAR',
        createdAt: new Date()
      });

      // Award study time: 2 minutes for reading a grammar lesson
      const goal = await db.userGoals.where('userId').equals(userId).first();
      if (goal) {
        await db.userGoals.update(goal.id, {
          completedMinutes: Math.min(goal.completedMinutes + 2, goal.targetMinutes * 2),
          lastCompletedDate: new Date()
        });
      }
    } catch (err) {
      console.error('[GrammarService] Error marking lesson as viewed:', err);
    }
  },

  /**
   * Fetch user practice logs
   */
  async getUserPracticeLogs(userId: string): Promise<GrammarPracticeLog[]> {
    try {
      const logs = await db.grammarPracticeLogs.where('userId').equals(userId).toArray();
      // Sort descending by date
      return logs.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } catch (err) {
      console.error('[GrammarService] Error fetching practice logs:', err);
      return [];
    }
  },

  /**
   * Log practice results
   */
  async logPracticeSession(
    userId: string,
    topicId: string,
    score: number,
    totalQuestions: number
  ): Promise<GrammarPracticeLog> {
    const accuracy = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    console.log(`[GrammarService] Logging practice: ${score}/${totalQuestions} (${accuracy}%)`);
    try {
      const newLog: GrammarPracticeLog = {
        id: `glog-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        userId,
        topicId,
        score,
        totalQuestions,
        accuracy,
        createdAt: new Date()
      };

      await db.grammarPracticeLogs.put(newLog);

      // Fetch topic name for logging
      const topicObj = await db.grammar.get(topicId);
      const topicName = topicObj?.topic || 'Grammar Topic';

      // Log activity
      await db.activityLogs.add({
        id: `log-grammar-practice-${Date.now()}`,
        userId,
        actionText: `Completed grammar practice for "${topicName}": Scored ${score}/${totalQuestions} with ${accuracy}% accuracy.`,
        type: 'GRAMMAR',
        createdAt: new Date()
      });

      // Award study time: 5 minutes for practice quiz
      const goal = await db.userGoals.where('userId').equals(userId).first();
      if (goal) {
        await db.userGoals.update(goal.id, {
          completedMinutes: Math.min(goal.completedMinutes + 5, goal.targetMinutes * 2),
          lastCompletedDate: new Date()
        });
      }

      return newLog;
    } catch (err) {
      console.error('[GrammarService] Error saving practice log:', err);
      return {
        id: `glog-temp-${Date.now()}`,
        userId,
        topicId,
        score,
        totalQuestions,
        accuracy,
        createdAt: new Date()
      };
    }
  }
};

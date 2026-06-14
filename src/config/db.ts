// src/config/db.ts
import Dexie, { Table } from 'dexie';
import { enrichedIeltsVocabulary } from '../features/vocabulary/components/vocabData';
import { mockGrammarTopics } from '../features/grammar/components/grammarData';
import { 
  User, 
  VocabItem, 
  GrammarItem, 
  CollocationItem, 
  ReadingPassage, 
  ListeningLesson, 
  WritingTopic, 
  SpeakingTopic, 
  TestSubmission,
  ActivityLog,
  UserGoal,
  WritingDraft,
  VocabProgress,
  FavoriteWord,
  ReviewItem,
  GrammarProgress,
  GrammarPracticeLog
} from '../types';

export class IELTSTrainerProDB extends Dexie {
  users!: Table<User, string>;
  vocabulary!: Table<VocabItem, string>;
  grammar!: Table<GrammarItem, string>;
  collocations!: Table<CollocationItem, string>;
  readingPassages!: Table<ReadingPassage, string>;
  listeningLessons!: Table<ListeningLesson, string>;
  writingTopics!: Table<WritingTopic, string>;
  speakingTopics!: Table<SpeakingTopic, string>;
  testSubmissions!: Table<TestSubmission, string>;
  activityLogs!: Table<ActivityLog, string>;
  userGoals!: Table<UserGoal, string>;
  writingDrafts!: Table<WritingDraft, string>;
  vocabularyProgress!: Table<VocabProgress, string>;
  favorites!: Table<FavoriteWord, string>;
  reviewQueue!: Table<ReviewItem, string>;
  grammarProgress!: Table<GrammarProgress, string>;
  grammarPracticeLogs!: Table<GrammarPracticeLog, string>;

  constructor() {
    super('IELTSTrainerProDB');
    this.version(1).stores({
      users: 'id, email, role',
      vocabulary: 'id, word, bandDifficulty, box, nextReviewDate',
      grammar: 'id, topic, difficulty',
      collocations: 'id, phrase, usageCategory',
      readingPassages: 'id, title, difficulty',
      listeningLessons: 'id, title, sectionNumber',
      writingTopics: 'id, title, taskNumber',
      speakingTopics: 'id, title, partNumber',
      testSubmissions: 'id, userId, testType, status, createdAt'
    });
    this.version(2).stores({
      activityLogs: 'id, userId, type, createdAt',
      userGoals: 'id, userId, targetMinutes',
      writingDrafts: 'id, userId, taskNumber, updatedAt'
    });
    this.version(3).stores({
      vocabulary: 'id, word, bandDifficulty, category, isFavorite',
      vocabularyProgress: 'id, userId, wordId, box, status, nextReviewDate',
      favorites: 'id, userId, wordId',
      reviewQueue: 'id, userId, wordId, dueDate'
    });
    this.version(4).stores({
      grammarProgress: 'id, userId, topicId, viewed',
      grammarPracticeLogs: 'id, userId, topicId, score, accuracy, createdAt'
    });
  }
}

export const db = new IELTSTrainerProDB();

// Seeding standard mock database records on startup if database is empty
export async function seedMockData() {
  console.log("Checking database content to verify seeding status...");
  
  try {
    const vocabCount = await db.vocabulary.count();
    
    // Seed default students (id is key, bulkPut is safe and idempotent)
    await db.users.bulkPut([
      {
        id: 'student-1',
        email: 'student@ielts.com',
        firstName: 'Alex',
        lastName: 'Smith',
        role: 'STUDENT',
        createdAt: new Date()
      },
      {
        id: 'teacher-1',
        email: 'teacher@ielts.com',
        firstName: 'Sarah',
        lastName: 'Jenkins',
        role: 'TEACHER',
        createdAt: new Date()
      }
    ]);

    if (vocabCount < 50) {
      console.log(`[seedMockData] Vocabulary count is ${vocabCount} (< 50). Reseeding vocabulary...`);
      await db.vocabulary.clear();
      await db.vocabulary.bulkPut(enrichedIeltsVocabulary);
    }

    const grammarCount = await db.grammar.count();
    if (grammarCount < mockGrammarTopics.length) {
      console.log(`[seedMockData] Grammar count is ${grammarCount} (< ${mockGrammarTopics.length}). Reseeding grammar...`);
      await db.grammar.clear();
      await db.grammar.bulkPut(mockGrammarTopics);
    }

    const collocationsCount = await db.collocations.count();
    if (collocationsCount === 0) {
      console.log("[seedMockData] Seeding collocations...");
      await db.collocations.bulkPut([
        {
          id: 'colloc-1',
          phrase: 'Conduct research',
          meaning: 'To carry out academic or scientific study.',
          contextExample: 'Universities conduct research on environmental conservation methods.',
          synonyms: ['Carry out studies', 'Investigate issues'],
          usageCategory: 'Academic Writing'
        }
      ]);
    }

    const readingCount = await db.readingPassages.count();
    if (readingCount === 0) {
      console.log("[seedMockData] Seeding reading passages...");
      await db.readingPassages.bulkPut([
        {
          id: 'passage-1',
          title: 'The Rise of Digital Currencies',
          passageText: 'In the decade following the financial crisis of 2008, a novel asset class emerged: digital currencies. Operating on decentralized networks known as block chains, these assets function independently of standard banking institutions. Proponents argue they promote autonomy and reduce global transaction expenses. Skeptics, however, express fear over high volatility and their use in illegal markets.',
          difficulty: 'MEDIUM',
          estimatedBand: 7.0,
          questions: [
            {
              id: 'q-reading-1',
              questionNumber: 1,
              questionType: 'TRUE_FALSE_NOT_GIVEN',
              prompt: 'Digital currencies are managed directly by primary banking institutions.',
              correctAnswer: 'FALSE',
              explanation: 'The passage explicitly notes that digital currencies operate independently of standard banking institutions.'
            }
          ]
        }
      ]);
    }

    const writingCount = await db.writingTopics.count();
    if (writingCount === 0) {
      console.log("[seedMockData] Seeding writing topics...");
      await db.writingTopics.bulkPut([
        {
          id: 'writing-1',
          title: 'Education vs. Practical Skills',
          taskNumber: 2,
          promptText: 'Some people argue that tertiary education institutions should concentrate purely on teaching practical work skills. Others think the primary goal of universities is to teach academic theory. Discuss both viewpoints and state your opinion.',
          minimumWords: 250
        }
      ]);
    }

    const speakingCount = await db.speakingTopics.count();
    if (speakingCount === 0) {
      console.log("[seedMockData] Seeding speaking topics...");
      await db.speakingTopics.bulkPut([
        {
          id: 'speaking-1',
          title: 'A Memorable Journey',
          partNumber: 2,
          cueQuestions: [
            'Where you went',
            'Who went with you',
            'What modes of transport you used',
            'And explain why it is memorable to you'
          ]
        }
      ]);
    }

    // Seed User Goals, Timeline, and Drafts - check count first or use put to avoid key collisions
    const goalsCount = await db.userGoals.count();
    if (goalsCount === 0) {
      await db.userGoals.put({
        id: 'goal-student-1',
        userId: 'student-1',
        targetMinutes: 45,
        completedMinutes: 20,
        streakCount: 5,
        lastCompletedDate: new Date()
      });
    }

    const logsCount = await db.activityLogs.count();
    if (logsCount === 0) {
      await db.activityLogs.bulkPut([
        {
          id: 'log-1',
          userId: 'student-1',
          actionText: 'Completed Reading Passage: The Rise of Digital Currencies',
          type: 'PRACTICE',
          createdAt: new Date(Date.now() - 3600000 * 2)
        },
        {
          id: 'log-2',
          userId: 'student-1',
          actionText: 'Reviewed 12 Spaced Repetition Vocabulary Flashcards',
          type: 'VOCAB',
          createdAt: new Date(Date.now() - 3600000 * 24)
        },
        {
          id: 'log-3',
          userId: 'student-1',
          actionText: 'Passed Grammar Drill: Conditionals (Type 3)',
          type: 'GRAMMAR',
          createdAt: new Date(Date.now() - 3600000 * 48)
        }
      ]);
    }

    const draftsCount = await db.writingDrafts.count();
    if (draftsCount === 0) {
      await db.writingDrafts.bulkPut([
        {
          id: 'draft-1',
          userId: 'student-1',
          topicId: 'writing-1',
          taskNumber: 2,
          title: 'Education vs. Practical Skills',
          draftText: 'It is often argued whether university level education should be geared towards job skills rather than theoretical academic ideas. In my perspective, while academic principles are crucial for overall cognitive evolution, job capability training remains highly essential to ensure financial integration.',
          wordCount: 42,
          updatedAt: new Date(Date.now() - 3600000 * 1.5)
        },
        {
          id: 'draft-2',
          userId: 'student-1',
          topicId: 'writing-task1-mock',
          taskNumber: 1,
          title: 'Global Population Trends Graph',
          draftText: 'The line chart outlines the demographics of world inhabitant growth between 1950 and 2020. Overall, the population witnessed a massive spike...',
          wordCount: 22,
          updatedAt: new Date(Date.now() - 3600000 * 26)
        }
      ]);
    }

    const submissionsCount = await db.testSubmissions.count();
    if (submissionsCount === 0) {
      await db.testSubmissions.bulkPut([
        {
          id: 'sub-read-1',
          userId: 'student-1',
          testType: 'READING',
          status: 'COMPLETED',
          answers: [{ questionId: 'q-reading-1', userResponse: 'FALSE', isCorrect: true }],
          writingSubmissions: [],
          speakingSubmissions: [],
          createdAt: new Date(Date.now() - 86400000 * 3),
          updatedAt: new Date(Date.now() - 86400000 * 3)
        }
      ]);
    }

    console.log("Database seeded successfully.");
  } catch (err) {
    console.error("Error encountered during database seed operation:", err);
    throw err; // Propagate up to init handler
  }
}

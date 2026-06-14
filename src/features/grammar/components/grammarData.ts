// src/features/grammar/components/grammarData.ts
import { GrammarItem } from '../../../types';

export const mockGrammarTopics: GrammarItem[] = [
  {
    id: 'grammar-1',
    topic: 'Present Simple',
    ruleSummary: 'Used to express habits, general truths, and permanent situations.',
    detailedExplanation: 'The present simple tense is used for actions that happen regularly or are always true. For third-person singular subjects (he, she, it), remember to add -s or -es to the base verb. In negative sentences and questions, use the auxiliary verb do/does.',
    formula: 'Subject + Verb 1 (s/es for singular)',
    ieltsExample: 'The graph illustrates how energy consumption varies across different sectors over the ten-year period.',
    commonErrors: [
      'Using present continuous for permanent facts (e.g. Water is boiling at 100 degrees instead of Water boils)',
      'Forgetting the third-person -s/es ending (e.g. He study daily instead of He studies daily)'
    ],
    difficulty: 'BEGINNER',
    examples: [
      {
        correct: 'The Earth revolves around the Sun.',
        incorrect: 'The Earth revolving around the Sun.',
        explanation: 'A permanent scientific fact requires the present simple form with third-person singular -s.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-1-1',
        type: 'MCQ',
        prompt: 'Choose the correct sentence regarding global temperatures.',
        options: [
          'The average temperature rise every year.',
          'The average temperature rises every year.',
          'The average temperature rising every year.',
          'The average temperature does rises every year.'
        ],
        correctAnswer: 'The average temperature rises every year.',
        explanation: 'Average temperature is a singular subject, requiring the verb rise to take the -s suffix (rises).'
      },
      {
        id: 'q-grammar-1-2',
        type: 'FILL_IN_BLANK',
        prompt: 'Water ____ (freeze) at 0 degrees Celsius under normal atmospheric pressure.',
        correctAnswer: 'freezes',
        explanation: 'Present simple is used for general scientific truths. Water is uncountable and takes a singular verb.'
      },
      {
        id: 'q-grammar-1-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the word that contains a grammatical error: "He study English at the library every afternoon to prepare for the test."',
        options: ['study', 'at the library', 'every afternoon', 'to prepare'],
        correctAnswer: 'study',
        explanation: 'The subject He is third-person singular, so the verb must be studies.'
      }
    ]
  },
  {
    id: 'grammar-2',
    topic: 'Present Continuous',
    ruleSummary: 'Used to describe actions happening right now, temporary situations, or current trends.',
    detailedExplanation: 'The present continuous tense is formed using the auxiliary verb be (am/is/are) followed by the present participle of the verb (V-ing). It is highly useful in IELTS Writing Task 1 to describe current ongoing trends.',
    formula: 'Subject + am/is/are + Verb-ing',
    ieltsExample: 'The proportion of elderly citizens in the country is rising steadily.',
    commonErrors: [
      'Omitting the auxiliary verb be (e.g. They writing essays instead of They are writing essays)',
      'Using present continuous with stative verbs like want, believe, know (e.g. I am wanting to pass instead of I want to pass)'
    ],
    difficulty: 'BEGINNER',
    examples: [
      {
        correct: 'Carbon emissions are increasing at an alarming rate.',
        incorrect: 'Carbon emissions increasing at an alarming rate.',
        explanation: 'Continuous tenses require both the auxiliary be verb and the V-ing participle.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-2-1',
        type: 'MCQ',
        prompt: 'Which sentence correctly describes a current academic trend?',
        options: [
          'More students are enrolling in online courses these days.',
          'More students enrolling in online courses these days.',
          'More students is enrolling in online courses these days.',
          'More students are enroll in online courses these days.'
        ],
        correctAnswer: 'More students are enrolling in online courses these days.',
        explanation: 'Students is plural, requiring are. The present continuous structure is be + V-ing.'
      },
      {
        id: 'q-grammar-2-2',
        type: 'FILL_IN_BLANK',
        prompt: 'At present, the government ____ (implement) new policies to tackle rising inflation.',
        correctAnswer: 'is implementing',
        explanation: 'At present signals an action in progress, requiring the present continuous tense. The subject government is singular.'
      },
      {
        id: 'q-grammar-2-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the word that contains a grammatical error: "The global population are increasing rapidly and placing a strain on natural resources."',
        options: ['are', 'increasing', 'placing', 'natural resources'],
        correctAnswer: 'are',
        explanation: 'The subject population is a collective singular noun and should agree with the singular auxiliary verb is.'
      }
    ]
  },
  {
    id: 'grammar-3',
    topic: 'Present Perfect',
    ruleSummary: 'Used for past actions that have a direct relevance or connection to the present.',
    detailedExplanation: 'Formed with have/has + past participle (V3). It emphasizes the result of an action rather than the specific time it happened. Never use the present perfect with specific past time markers like yesterday, in 2012, or last year.',
    formula: 'Subject + have/has + Verb 3 (Past Participle)',
    ieltsExample: 'Many developing nations have experienced rapid urbanization over the past three decades.',
    commonErrors: [
      'Using present perfect with specific past time references (e.g. I have passed my exam yesterday instead of I passed my exam yesterday)',
      'Confusing the past participle form of irregular verbs (e.g. They have went to the school instead of They have gone to the school)'
    ],
    difficulty: 'INTERMEDIATE',
    examples: [
      {
        correct: 'The government has built a new university campus.',
        incorrect: 'The government has build a new university campus.',
        explanation: 'Present perfect requires the past participle (V3) form built, not the base form build.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-3-1',
        type: 'MCQ',
        prompt: 'Identify the correct sentence.',
        options: [
          'I have lived here since five years.',
          'I have lived here for five years.',
          'I lived here since five years.',
          'I have live here for five years.'
        ],
        correctAnswer: 'I have lived here for five years.',
        explanation: 'Use present perfect with for to indicate a duration of time (five years).'
      },
      {
        id: 'q-grammar-3-2',
        type: 'FILL_IN_BLANK',
        prompt: 'Recent statistics ____ (show) a significant decline in the consumption of fossil fuels.',
        correctAnswer: 'have shown',
        explanation: 'Recent statistics have direct relevance to the present. Statistics is plural, requiring have shown.'
      },
      {
        id: 'q-grammar-3-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the word that contains a grammatical error: "We have already completed our laboratory experiments yesterday afternoon."',
        options: ['have', 'already completed', 'laboratory', 'yesterday afternoon'],
        correctAnswer: 'have',
        explanation: 'The specific past time reference yesterday afternoon requires the past simple tense (completed) instead of the present perfect (have completed).'
      }
    ]
  },
  {
    id: 'grammar-4',
    topic: 'Past Simple',
    ruleSummary: 'Used for completed actions that took place at a definite time in the past.',
    detailedExplanation: 'Use the past simple for finished events. It is the primary tense used in IELTS Writing Task 1 when describing charts, graphs, or maps that represent historical years (e.g., in 1990, between 2000 and 2010). Regular verbs end in -ed, while irregular verbs must be memorized.',
    formula: 'Subject + Verb 2 (Past Form)',
    ieltsExample: 'The production of manufactured goods fell sharply in the second half of 2008.',
    commonErrors: [
      'Using did with a past tense verb in negatives or questions (e.g. I did not went instead of I did not go)',
      'Forgetting irregular past forms (e.g. The cost rised instead of The cost rose)'
    ],
    difficulty: 'BEGINNER',
    examples: [
      {
        correct: 'The company launched its website in 2005.',
        incorrect: 'The company has launched its website in 2005.',
        explanation: 'The year 2005 is a completed past time, which requires past simple instead of present perfect.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-4-1',
        type: 'MCQ',
        prompt: 'Select the grammatically correct sentence.',
        options: [
          'They did not agreed with the new environmental policy.',
          'They did not agree with the new environmental policy.',
          'They did not agreed to the new environmental policy.',
          'They not agreed with the new environmental policy.'
        ],
        correctAnswer: 'They did not agree with the new environmental policy.',
        explanation: 'The negative past simple structure did not + base verb requires agree rather than agreed.'
      },
      {
        id: 'q-grammar-4-2',
        type: 'FILL_IN_BLANK',
        prompt: 'Between 2010 and 2015, the rate of recycling ____ (increase) from 12% to 25%.',
        correctAnswer: 'increased',
        explanation: 'The time frame 2010 to 2015 is fully completed, indicating past simple is required.'
      },
      {
        id: 'q-grammar-4-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the word that contains a grammatical error: "The price of wheat did rose significantly during the autumn of 2018."',
        options: ['price of', 'did rose', 'significantly', 'during'],
        correctAnswer: 'did rose',
        explanation: 'In affirmative past simple sentences, the verb stands alone in the V2 form (rose) without the auxiliary did.'
      }
    ]
  },
  {
    id: 'grammar-5',
    topic: 'Future Forms',
    ruleSummary: 'Used to express predictions, intentions, arrangements, and planned future events.',
    detailedExplanation: 'Use will + V1 for general predictions and assumptions, be going to + V1 for intentions or plans made prior to speaking, and Present Continuous (am/is/are + V-ing) for pre-arranged social or academic events.',
    formula: 'Subject + will + Verb 1 OR Subject + am/is/are + going to + Verb 1',
    ieltsExample: 'It is highly probable that electric vehicles will replace traditional cars in the near future.',
    commonErrors: [
      'Using will for pre-booked or arranged plans (e.g. I will take the test tomorrow instead of I am taking/going to take the test tomorrow)',
      'Forgetting the to preposition in be going to (e.g. I am going take the exam instead of I am going to take the exam)'
    ],
    difficulty: 'BEGINNER',
    examples: [
      {
        correct: 'Experts predict that solar energy will become the primary power source.',
        incorrect: 'Experts predict that solar energy is becoming the primary power source by 2050.',
        explanation: 'Speculative predictions about the future are best expressed using will + V1.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-5-1',
        type: 'MCQ',
        prompt: 'Which future construction represents a scheduled official event?',
        options: [
          'The workshop will starting at 9 AM tomorrow.',
          'The workshop starts at 9 AM tomorrow.',
          'The workshop start at 9 AM tomorrow.',
          'The workshop is start at 9 AM tomorrow.'
        ],
        correctAnswer: 'The workshop starts at 9 AM tomorrow.',
        explanation: 'Scheduled public events or timetables are grammatically expressed using the present simple tense.'
      },
      {
        id: 'q-grammar-5-2',
        type: 'FILL_IN_BLANK',
        prompt: 'I have already booked the flight; I ____ (travel) to London next Monday.',
        correctAnswer: 'am travelling',
        explanation: 'Since the arrangement is pre-booked and finalized, the present continuous is the most natural form.'
      },
      {
        id: 'q-grammar-5-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the mistake: "We are going to discussed the project details during the meeting tomorrow morning."',
        options: ['are', 'going to discussed', 'project details', 'tomorrow morning'],
        correctAnswer: 'going to discussed',
        explanation: 'The future structure be going to must be followed by the base infinitive (discuss) instead of the past participle (discussed).'
      }
    ]
  },
  {
    id: 'grammar-6',
    topic: 'Conditionals',
    ruleSummary: 'Used to express hypothetical situations and their results across different levels of probability.',
    detailedExplanation: 'First conditional represents realistic future outcomes (If + V1, will + V1). Second conditional describes hypothetical present/future states (If + V2, would + V1). Third conditional describes hypothetical past states and results (If + had + V3, would have + V3). Mixed conditionals blend past action with present result.',
    formula: 'If + Subject + Verb, Subject + Modal + Verb (Formula varies by type)',
    ieltsExample: 'If governments had implemented strict environmental laws earlier, pollution levels would not have risen so high.',
    commonErrors: [
      'Using would/would have in the conditional if-clause (e.g. If I would have studied instead of If I had studied)',
      'Mixing up conditional formulas (e.g. If I won the lottery, I will buy a car instead of I would buy a car)'
    ],
    difficulty: 'INTERMEDIATE',
    examples: [
      {
        correct: 'If they lower taxes, businesses will thrive.',
        incorrect: 'If they will lower taxes, businesses will thrive.',
        explanation: 'In the first conditional, the if-clause uses the present simple, not the future tense will.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-6-1',
        type: 'MCQ',
        prompt: 'Choose the correct second conditional sentence.',
        options: [
          'If I had more money, I will invest in stock markets.',
          'If I would have more money, I would invest in stock markets.',
          'If I had more money, I would invest in stock markets.',
          'If I have more money, I would invest in stock markets.'
        ],
        correctAnswer: 'If I had more money, I would invest in stock markets.',
        explanation: 'The second conditional requires past simple in the if-clause (had) and would + base form in the main clause.'
      },
      {
        id: 'q-grammar-6-2',
        type: 'FILL_IN_BLANK',
        prompt: 'If the policy makers ____ (listen) to scientists years ago, they would have avoided the current water shortage.',
        correctAnswer: 'had listened',
        explanation: 'This refers to a hypothetical past situation, requiring a third conditional. The if-clause must use past perfect (had listened).'
      },
      {
        id: 'q-grammar-6-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the mistake: "If we would reduce fossil fuel consumption, we would enjoy cleaner air in urban zones."',
        options: ['would reduce', 'fossil fuel', 'would enjoy', 'cleaner air'],
        correctAnswer: 'would reduce',
        explanation: 'In a conditional clause, do not place the modal verb would. Use the simple past verb reduced for second conditional hypothetical situations.'
      }
    ]
  },
  {
    id: 'grammar-7',
    topic: 'Passive Voice',
    ruleSummary: 'Used when the focus is on the action or the object receiving the action rather than the agent.',
    detailedExplanation: 'Formed using a form of the verb be + past participle (V3). It is essential in academic writing, especially in IELTS Writing Task 1 when describing a process, and in Task 2 to write objectively.',
    formula: 'Subject + form of be + Verb 3 (Past Participle)',
    ieltsExample: 'The tea leaves are harvested by hand and then transported to the processing factory.',
    commonErrors: [
      'Forgetting the auxiliary be verb (e.g. The survey conducted last week instead of The survey was conducted)',
      'Using the past simple (V2) instead of the past participle (V3) (e.g. The book was wrote instead of The book was written)'
    ],
    difficulty: 'INTERMEDIATE',
    examples: [
      {
        correct: 'The data was analyzed carefully by researchers.',
        incorrect: 'The data analyzed carefully by researchers.',
        explanation: 'Without the verb was, this sentence is grammatically incomplete and lacks a passive auxiliary.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-7-1',
        type: 'MCQ',
        prompt: 'Identify the correct passive sentence describing a factory line.',
        options: [
          'The raw materials is washed before sorting.',
          'The raw materials washed before sorting.',
          'The raw materials are washed before sorting.',
          'The raw materials are washing before sorting.'
        ],
        correctAnswer: 'The raw materials are washed before sorting.',
        explanation: 'Raw materials is plural, requiring are. The verb must be in V3 form (washed).'
      },
      {
        id: 'q-grammar-7-2',
        type: 'FILL_IN_BLANK',
        prompt: 'Every year, millions of tons of waste ____ (dump) into the oceans.',
        correctAnswer: 'are dumped',
        explanation: 'Waste is plural here (millions of tons of waste), and the action is passive, requiring are dumped.'
      },
      {
        id: 'q-grammar-7-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the mistake: "The new academic curriculum was design to enhance critical thinking skills."',
        options: ['academic', 'was design', 'to enhance', 'critical thinking'],
        correctAnswer: 'was design',
        explanation: 'The passive voice requires was followed by the past participle (designed), not the base verb design.'
      }
    ]
  },
  {
    id: 'grammar-8',
    topic: 'Relative Clauses',
    ruleSummary: 'Used to provide extra or essential information about a noun without starting a new sentence.',
    detailedExplanation: 'Relative clauses start with relative pronouns (who/whom/whose for people, which for things, that for both, where for places). Defining relative clauses provide essential information (no commas), while non-defining clauses provide non-essential extra info (enclosed in commas).',
    formula: 'Noun + who / which / that / whose + clause',
    ieltsExample: 'Individuals who consume excessive fast food are highly prone to developing heart conditions.',
    commonErrors: [
      'Repeating the subject pronoun in the relative clause (e.g. The man who he taught me instead of The man who taught me)',
      'Confusing relative pronouns (e.g. The method who was used instead of The method which was used)'
    ],
    difficulty: 'INTERMEDIATE',
    examples: [
      {
        correct: 'This is the city where the study took place.',
        incorrect: 'This is the city which the study took place.',
        explanation: 'For a location, use where or which... in, not just which.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-8-1',
        type: 'MCQ',
        prompt: 'Select the correct sentence containing a relative clause.',
        options: [
          'The scientist which discovered the element won the prize.',
          'The scientist who he discovered the element won the prize.',
          'The scientist who discovered the element won the prize.',
          'The scientist whom discovered the element won the prize.'
        ],
        correctAnswer: 'The scientist who discovered the element won the prize.',
        explanation: 'Scientist is a person, requiring the relative pronoun who. Do not repeat the pronoun he.'
      },
      {
        id: 'q-grammar-8-2',
        type: 'FILL_IN_BLANK',
        prompt: 'This is the policy proposal ____ (who/which/where) aims to reduce urban congestion.',
        correctAnswer: 'which',
        explanation: 'Policy proposal is an inanimate object, which requires the relative pronoun which.'
      },
      {
        id: 'q-grammar-8-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the mistake: "The digital device which I bought it last week has already malfunctioned."',
        options: ['device', 'which I', 'bought it', 'malfunctioned'],
        correctAnswer: 'bought it',
        explanation: 'In relative clauses where the relative pronoun which acts as the object, the pronoun it should not be repeated.'
      }
    ]
  },
  {
    id: 'grammar-9',
    topic: 'Modal Verbs',
    ruleSummary: 'Used to express ability, obligation, permission, possibility, or advice.',
    detailedExplanation: 'Modal verbs (can, could, may, might, must, shall, should, will, would) are auxiliary verbs. They are always followed directly by the bare infinitive of the main verb (without to). They do not change form for third-person singular.',
    formula: 'Subject + Modal Verb + Verb 1 (base form)',
    ieltsExample: 'Governments should invest in public infrastructure to encourage public transport usage.',
    commonErrors: [
      'Inserting to after modal verbs (e.g. We must to protect the forests instead of We must protect)',
      'Adding third-person singular -s (e.g. She cans speak Spanish instead of She can speak)'
    ],
    difficulty: 'BEGINNER',
    examples: [
      {
        correct: 'Candidates must submit their answer sheets before the buzzer.',
        incorrect: 'Candidates must to submit their answer sheets before the buzzer.',
        explanation: 'The modal must must be followed directly by the bare verb submit without the preposition to.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-9-1',
        type: 'MCQ',
        prompt: 'Choose the sentence that correctly expresses logical advice.',
        options: [
          'Students should to review their notes daily.',
          'Students should review their notes daily.',
          'Students should reviews their notes daily.',
          'Students should reviewing their notes daily.'
        ],
        correctAnswer: 'Students should review their notes daily.',
        explanation: 'Should is followed by the base form review. No to is allowed, and no -s suffix.'
      },
      {
        id: 'q-grammar-9-2',
        type: 'FILL_IN_BLANK',
        prompt: 'If children want to improve their concentration, they ought ____ (limit) screen time.',
        correctAnswer: 'to limit',
        explanation: 'Unlike regular modals, ought requires the full infinitive with to (ought to limit).'
      },
      {
        id: 'q-grammar-9-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the mistake: "The research assistant could not to find the required archival materials yesterday."',
        options: ['assistant', 'could not', 'to find', 'archival'],
        correctAnswer: 'to find',
        explanation: 'The modal could not is followed by the bare infinitive find, so to must be omitted.'
      }
    ]
  },
  {
    id: 'grammar-10',
    topic: 'Articles',
    ruleSummary: 'Used before nouns to specify whether the noun is definite or indefinite.',
    detailedExplanation: 'Use the indefinite article (a/an) before singular countable nouns that are non-specific or introduced for the first time. Use the definite article (the) for specific nouns, unique entities (e.g. the environment), or nouns mentioned previously. Do not use articles with plurals or uncountables in a general sense.',
    formula: 'a / an + singular countable noun OR the + noun',
    ieltsExample: 'The internet plays an indispensable role in modern academic communication.',
    commonErrors: [
      'Omitting articles for singular countable nouns (e.g. He is student instead of He is a student)',
      'Overusing the article the for plural or general nouns (e.g. The technology is useful instead of Technology is useful)'
    ],
    difficulty: 'BEGINNER',
    examples: [
      {
        correct: 'Education is essential for a successful career.',
        incorrect: 'The education is essential for the successful career.',
        explanation: 'General concepts like education do not require the definite article the.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-10-1',
        type: 'MCQ',
        prompt: 'Which sentence uses articles correctly?',
        options: [
          'The environment needs global cooperation.',
          'Environment needs the global cooperation.',
          'An environment needs a global cooperation.',
          'Environment needs a global cooperation.'
        ],
        correctAnswer: 'The environment needs global cooperation.',
        explanation: 'The environment is a unique entity requiring the. Cooperation is a general concept and does not take the.'
      },
      {
        id: 'q-grammar-10-2',
        type: 'FILL_IN_BLANK',
        prompt: 'He works as ____ (a/an/the) environmental scientist at a local institute.',
        correctAnswer: 'an',
        explanation: 'Environmental starts with a vowel sound, requiring the indefinite article an since it is a general singular occupation.'
      },
      {
        id: 'q-grammar-10-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the mistake: "The inflation is a serious problem that affects many national economies today."',
        options: ['The inflation', 'a serious', 'affects', 'national economies'],
        correctAnswer: 'The inflation',
        explanation: 'Inflation is an uncountable noun used in a general sense, so the definite article The should be omitted.'
      }
    ]
  },
  {
    id: 'grammar-11',
    topic: 'Gerunds',
    ruleSummary: 'Used when a verb acts as a noun by taking the -ing form.',
    detailedExplanation: 'Gerunds function as subjects, objects, or objects of prepositions. Certain verbs must be followed by gerunds (e.g., enjoy, avoid, postpone, suggest). They are also required immediately after prepositions (e.g. good at reading).',
    formula: 'Verb-ing (functioning as a noun)',
    ieltsExample: 'Implementing green policies has helped reduce carbon outputs in major cities.',
    commonErrors: [
      'Using the infinitive after a preposition (e.g. He is interested in to learn instead of He is interested in learning)',
      'Incorrect verb patterns (e.g. I suggest to study instead of I suggest studying)'
    ],
    difficulty: 'INTERMEDIATE',
    examples: [
      {
        correct: 'She is looking forward to completing her degree.',
        incorrect: 'She is looking forward to complete her degree.',
        explanation: 'The phrase look forward to ends in a preposition to, which requires a gerund.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-11-1',
        type: 'MCQ',
        prompt: 'Choose the correct sentence involving a gerund subject.',
        options: [
          'Write essays requires concentration.',
          'To writing essays requires concentration.',
          'Writing essays requires concentration.',
          'For write essays requires concentration.'
        ],
        correctAnswer: 'Writing essays requires concentration.',
        explanation: 'Writing is a gerund acting as the subject of the sentence.'
      },
      {
        id: 'q-grammar-11-2',
        type: 'FILL_IN_BLANK',
        prompt: 'You should avoid ____ (plagiarize) material when drafting academic papers.',
        correctAnswer: 'plagiarizing',
        explanation: 'The verb avoid must be followed by a gerund.'
      },
      {
        id: 'q-grammar-11-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the mistake: "The research center is committed to develop sustainable energy alternatives for urban areas."',
        options: ['research center', 'committed to', 'develop', 'sustainable'],
        correctAnswer: 'develop',
        explanation: 'The phrase committed to ends with the preposition to, which must be followed by the gerund developing.'
      }
    ]
  },
  {
    id: 'grammar-12',
    topic: 'Infinitives',
    ruleSummary: 'Used to express purpose, or after certain verbs that require the infinitive form.',
    detailedExplanation: 'The infinitive is the base form of a verb, usually preceded by to. Use the infinitive to express purpose (e.g., I studied hard to pass). Specific verbs must be followed by an infinitive (e.g. decide, hope, manage, fail, promise, refuse).',
    formula: 'to + Verb 1 (base form)',
    ieltsExample: 'Nations must cooperate to resolve complex climate issues.',
    commonErrors: [
      'Using a gerund after verbs that require an infinitive (e.g. We decided going instead of We decided to go)',
      'Adding for to express purpose (e.g. I went to library for study instead of I went to library to study)'
    ],
    difficulty: 'INTERMEDIATE',
    examples: [
      {
        correct: 'He managed to achieve a band score of 8.0.',
        incorrect: 'He managed achieving a band score of 8.0.',
        explanation: 'The verb manage must be followed by the infinitive (to achieve).'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-12-1',
        type: 'MCQ',
        prompt: 'Identify the sentence that correctly uses the infinitive for purpose.',
        options: [
          'The country introduced laws for reduce crime.',
          'The country introduced laws to reduce crime.',
          'The country introduced laws to reducing crime.',
          'The country introduced laws in reducing crime.'
        ],
        correctAnswer: 'The country introduced laws to reduce crime.',
        explanation: 'To reduce is the infinitive of purpose. Do not use for + verb or to + V-ing.'
      },
      {
        id: 'q-grammar-12-2',
        type: 'FILL_IN_BLANK',
        prompt: 'The manager promised ____ (email) the feedback by Thursday evening.',
        correctAnswer: 'to email',
        explanation: 'The verb promise requires an infinitive (to email).'
      },
      {
        id: 'q-grammar-12-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the mistake: "Many young adults hope obtaining a secure job immediately after university graduation."',
        options: ['hope', 'obtaining', 'secure job', 'graduation'],
        correctAnswer: 'obtaining',
        explanation: 'The verb hope must be followed by the infinitive to obtain, not the gerund obtaining.'
      }
    ]
  },
  {
    id: 'grammar-13',
    topic: 'Subject-Verb Agreement',
    ruleSummary: 'Used to ensure singular subjects take singular verbs and plural subjects take plural verbs.',
    detailedExplanation: 'Subject-verb agreement requires matching the number (singular or plural) of the subject and the verb. Be careful with parenthetical phrases (e.g., along with, in addition to), collective nouns, and sentences beginning with there or here.',
    formula: 'Singular Subject + Singular Verb OR Plural Subject + Plural Verb',
    ieltsExample: 'The high percentage of international students contributes to campus diversity.',
    commonErrors: [
      'Matching the verb to the nearest plural noun instead of the singular subject (e.g. The quality of the products are good instead of The quality... is good)',
      'Treating collective nouns or singular pronouns like everyone, each as plural (e.g. Everyone are ready instead of Everyone is ready)'
    ],
    difficulty: 'BEGINNER',
    examples: [
      {
        correct: 'The database of academic articles is updated regularly.',
        incorrect: 'The database of academic articles are updated regularly.',
        explanation: 'The subject is database (singular), not articles (plural), so it requires the verb is.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-13-1',
        type: 'MCQ',
        prompt: 'Select the grammatically correct sentence.',
        options: [
          'The results of the recent trial indicates a cure.',
          'The results of the recent trial indicate a cure.',
          'The results of the recent trial is indicating a cure.',
          'The results of the recent trial does indicate a cure.'
        ],
        correctAnswer: 'The results of the recent trial indicate a cure.',
        explanation: 'The subject is results (plural), which agrees with the plural verb form indicate.'
      },
      {
        id: 'q-grammar-13-2',
        type: 'FILL_IN_BLANK',
        prompt: 'Neither the manager nor the department supervisors ____ (be) present at the audit yesterday.',
        correctAnswer: 'were',
        explanation: 'In neither... nor structures, the verb agrees with the nearest subject. Supervisors is plural, so were is used for past tense.'
      },
      {
        id: 'q-grammar-13-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the mistake: "A list of eligible candidates are currently available on the notice board."',
        options: ['A list of', 'eligible candidates', 'are', 'available on'],
        correctAnswer: 'are',
        explanation: 'The grammatical subject is list (singular), which must take the singular verb is, not are.'
      }
    ]
  },
  {
    id: 'grammar-14',
    topic: 'Reported Speech',
    ruleSummary: 'Used to report what someone else said without repeating their exact words.',
    detailedExplanation: 'When reporting speech, shift tenses back (backshifting): Present simple becomes Past simple, Present perfect becomes Past perfect, will becomes would. Pronouns and time references also change.',
    formula: 'Subject + said (that) + backshifted clause OR Subject + told + Person + (that) + backshifted clause',
    ieltsExample: 'The respondent stated that he had lived in the capital city for over ten years.',
    commonErrors: [
      'Forgetting to backshift tenses (e.g. He said he is leaving instead of He said he was leaving)',
      'Confusing say and tell (e.g. He said me that he was tired instead of He told me that he was tired)'
    ],
    difficulty: 'INTERMEDIATE',
    examples: [
      {
        correct: 'The supervisor stated that the results would be published.',
        incorrect: 'The supervisor stated that the results will be published.',
        explanation: 'Will must be backshifted to would in reported speech.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-14-1',
        type: 'MCQ',
        prompt: 'Choose the correct reported speech form of: "I have finished the test," said Alex.',
        options: [
          'Alex said he has finished the test.',
          'Alex told he had finished the test.',
          'Alex said he had finished the test.',
          'Alex said he had finish the test.'
        ],
        correctAnswer: 'Alex said he had finished the test.',
        explanation: 'The present perfect has/have finished shifts back to the past perfect had finished. Alex said does not take a personal object.'
      },
      {
        id: 'q-grammar-14-2',
        type: 'FILL_IN_BLANK',
        prompt: 'She asked me where I ____ (live) during my university years.',
        correctAnswer: 'had lived',
        explanation: 'Reporting a past event requires backshifting the simple past to the past perfect (had lived).'
      },
      {
        id: 'q-grammar-14-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the mistake: "The lecturer told that the exam would be postponed due to the national holiday."',
        options: ['lecturer', 'told', 'that', 'would be'],
        correctAnswer: 'told',
        explanation: 'The verb tell must be followed by a personal object (e.g. told us, told the students). Use said instead of told.'
      }
    ]
  },
  {
    id: 'grammar-15',
    topic: 'Linking Words',
    ruleSummary: 'Used to connect ideas, paragraphs, and sentences to achieve coherence and cohesion.',
    detailedExplanation: 'Linking words structure arguments. Contrast linkers (although, despite, however) are common in IELTS. Concession linkers like although take a full clause, while despite/in spite of take a noun phrase or gerund.',
    formula: 'Although + Subject + Verb OR Despite + Noun Phrase / Verb-ing',
    ieltsExample: 'Although renewable energy is becoming cheaper, fossil fuels remain the dominant source of power.',
    commonErrors: [
      'Using although and but in the same sentence (e.g. Although it was late but we worked instead of Although it was late, we worked)',
      'Following despite with a subject + verb clause (e.g. Despite he was tired instead of Despite being tired)'
    ],
    difficulty: 'INTERMEDIATE',
    examples: [
      {
        correct: 'Despite the high cost, the school bought new computers.',
        incorrect: 'Despite the cost was high, the school bought new computers.',
        explanation: 'Despite must be followed by a noun phrase (the high cost), not a clause.'
      }
    ],
    practiceQuestions: [
      {
        id: 'q-grammar-15-1',
        type: 'MCQ',
        prompt: 'Choose the correct contrast linking construction.',
        options: [
          'Although she studied hard, but she did not pass.',
          'Although she studied hard, she did not pass.',
          'Despite she studied hard, she did not pass.',
          'In spite of she studied hard, she did not pass.'
        ],
        correctAnswer: 'Although she studied hard, she did not pass.',
        explanation: 'Do not combine although and but in one sentence. Despite/In spite of require a noun phrase, not a clause.'
      },
      {
        id: 'q-grammar-15-2',
        type: 'FILL_IN_BLANK',
        prompt: '____ (Although/Despite) the adverse weather conditions, the research team completed their field survey.',
        correctAnswer: 'Despite',
        explanation: 'The phrase that follows is a noun phrase (the adverse weather conditions), requiring despite.'
      },
      {
        id: 'q-grammar-15-3',
        type: 'ERROR_IDENTIFICATION',
        prompt: 'Identify the mistake: "In spite of he had a headache, he attended the evening seminar."',
        options: ['In spite of', 'he had', 'headache', 'attended'],
        correctAnswer: 'In spite of',
        explanation: 'In spite of cannot introduce a clause (he had a headache). Use Although instead, or change to In spite of having a headache.'
      }
    ]
  }
];

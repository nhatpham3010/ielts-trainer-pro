const { enrichedIeltsVocabulary } = require('./src/features/vocabulary/components/vocabData.js');

console.log('Verifying enrichedIeltsVocabulary items...');
enrichedIeltsVocabulary.forEach(item => {
  for (const [key, value] of Object.entries(item)) {
    if (value && typeof value === 'object' && !(value instanceof Date) && !(Array.isArray(value))) {
      console.log(`Found nested object in ${item.word}: key "${key}" =`, value);
    }
  }
});
console.log('Verification done!');

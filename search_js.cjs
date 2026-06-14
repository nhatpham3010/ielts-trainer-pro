const fs = require('fs');
const path = require('path');

function searchDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      searchDir(fullPath);
    } else if (file.endsWith('.tsx')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      
      // Let's search for any occurrences of words in curly braces that contain:
      // - progress
      // - nextReviewDate
      // - favorites
      // - vocabItem
      // - selectedWord
      // - currentCard
      // - word
      // We will look for places where they are not followed by an attribute or method call.
      
      const lines = content.split('\n');
      lines.forEach((line, index) => {
        if (line.includes('{') && line.includes('}')) {
          // Find any JSX curly braces in the line
          const regex = /\{([^}]+)\}/g;
          let match;
          while ((match = regex.exec(line)) !== null) {
            const expr = match[1].trim();
            // Check if it's an object expression or a raw object reference
            if (expr.toLowerCase().includes('progress') || 
                expr.toLowerCase().includes('date') ||
                expr.toLowerCase().includes('vocab') ||
                expr.toLowerCase().includes('word') ||
                expr.toLowerCase().includes('favorite')) {
              console.log(`${file}:${index + 1}: ${line.trim()}`);
            }
          }
        }
      });
    }
  }
}

searchDir('E:/code/ielts_vibe_code/src');
console.log('--- Scan complete ---');

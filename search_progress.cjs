const fs = require('fs');
const path = require('path');

function searchDir(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      searchDir(fullPath);
    } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');
      lines.forEach((line, index) => {
        if (line.includes('VocabProgress')) {
          console.log(`${file}:${index + 1}: ${line.trim()}`);
        }
      });
    }
  }
}

searchDir('E:/code/ielts_vibe_code/src');
console.log('--- VocabProgress search complete ---');

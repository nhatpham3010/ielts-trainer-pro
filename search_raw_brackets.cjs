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
      const regex = /\{([a-zA-Z0-9_]+)\}/g;
      let match;
      while ((match = regex.exec(content)) !== null) {
        const varName = match[1];
        console.log(`${file}: found simple JSX brace {${varName}}`);
      }
    }
  }
}

searchDir('E:/code/ielts_vibe_code/src/features/vocabulary');
console.log('--- Raw brace search complete ---');

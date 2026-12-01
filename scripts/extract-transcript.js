const fs = require('fs');
const readline = require('readline');

async function extract() {
  const fileStream = fs.createReadStream('C:\\Users\\pc\\.gemini\\antigravity\\brain\\59687fe8-2711-4faa-a74c-b499c43e2cb6\\.system_generated\\logs\\transcript_full.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  for await (const line of rl) {
    if (line.includes('"step_index":1089')) {
      const obj = JSON.parse(line);
      const content = obj.content;
      const match = content.match(/```json\n([\s\S]*?)\n```/);
      if (match) {
        fs.writeFileSync('scripts/tgmf-extracted-raw.json', match[1]);
        console.log('Saved scripts/tgmf-extracted-raw.json successfully!');
      } else {
        console.log('JSON block not matched in step 1089, length was:', content.length);
        fs.writeFileSync('scripts/step-1089-content.txt', content);
      }
    }
    if (line.includes('"step_index":1110')) {
      const obj = JSON.parse(line);
      const content = obj.content;
      const match = content.match(/```json\n([\s\S]*?)\n```/);
      if (match) {
        fs.writeFileSync('scripts/tgmf-application-forms.json', match[1]);
        console.log('Saved scripts/tgmf-application-forms.json successfully!');
      }
    }
    if (line.includes('"step_index":1101')) {
      const obj = JSON.parse(line);
      const content = obj.content;
      const match = content.match(/```json\n([\s\S]*?)\n```/);
      if (match) {
        fs.writeFileSync('scripts/tgmf-downloads.json', match[1]);
        console.log('Saved scripts/tgmf-downloads.json successfully!');
      }
    }
  }
}
extract();

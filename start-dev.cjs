const path = require('path');
process.chdir(__dirname);
const viteBin = path.join(__dirname, 'node_modules', 'vite', 'bin', 'vite.js');
require('child_process').execFileSync(
  process.execPath,
  [viteBin, ...process.argv.slice(2)],
  { stdio: 'inherit', cwd: __dirname }
);

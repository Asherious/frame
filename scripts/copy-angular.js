const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '..', 'dist', 'project-films', 'browser');
const destDir = path.join(__dirname, '..', 'backend', 'App_Angular', 'browser');

function copyRecursiveSync(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats.isDirectory();

  if (isDirectory) {
    fs.mkdirSync(dest, { recursive: true });
    fs.readdirSync(src).forEach((child) => {
      copyRecursiveSync(path.join(src, child), path.join(dest, child));
    });
  } else {
    fs.copyFileSync(src, dest);
  }
}

if (!fs.existsSync(srcDir)) {
  console.error('Angular build output not found at', srcDir);
  process.exit(1);
}

function cleanDir(dir) {
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true });
  }
}

cleanDir(destDir);
copyRecursiveSync(srcDir, destDir);

const csrIndex = path.join(destDir, 'index.csr.html');
const finalIndex = path.join(destDir, 'index.html');
if (fs.existsSync(csrIndex)) {
  if (fs.existsSync(finalIndex)) {
    fs.unlinkSync(finalIndex);
  }
  fs.renameSync(csrIndex, finalIndex);
  console.log('Renamed index.csr.html to index.html');
}

console.log('Copied Angular build to', destDir);

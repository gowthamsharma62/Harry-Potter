const fs = require('fs');
const path = require('path');

const projectRoot = path.join(__dirname, '..');
const publicRoot = path.join(projectRoot, 'public');
const templatePath = path.join(publicRoot, 'layout', 'index.html');
const outputPath = path.join(publicRoot, 'index.html');
const sections = {
  home: 'sections/home/section.html',
  'acceptance-letter': 'sections/acceptance/section.html',
  gallery: 'sections/gallery/section.html',
  lumos: 'sections/lumos/section.html',
  upload: 'sections/upload/section.html',
  videos: 'sections/videos/section.html',
  spells: 'sections/spells/section.html',
  books: 'sections/books/section.html',
  'book-reader-templates': 'sections/books/reader-templates.html'
};

let html = fs.readFileSync(templatePath, 'utf8');

for (const [name, relativePath] of Object.entries(sections)) {
  const placeholder = `<!-- include:${name} -->`;
  const occurrences = html.split(placeholder).length - 1;
  if (occurrences !== 1) {
    throw new Error(`Expected one ${placeholder} placeholder; found ${occurrences}.`);
  }

  const sectionPath = path.join(publicRoot, relativePath);
  const sectionHtml = fs.readFileSync(sectionPath, 'utf8').trim();
  html = html.replace(placeholder, sectionHtml);
}

fs.writeFileSync(outputPath, html);
console.log(`Built ${path.relative(projectRoot, outputPath)} from section templates.`);

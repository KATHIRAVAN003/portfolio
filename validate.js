'use strict';
// Only plain text and allow-listed categories are accepted. No HTML; links are explicitly allow-listed.
const TYPES = ['Learning', 'Project', 'Idea', 'Write-up'];
const STATUSES = ['Planned', 'In progress', 'Completed'];
function cleanText(value, max) {
  if (typeof value !== 'string' || !value.trim() || value.length > max) throw new Error('Invalid text or length.');
  return value.trim();
}
function validatePost(p) {
  if (!p || !TYPES.includes(p.type) || !STATUSES.includes(p.status) || typeof p.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(p.date)) throw new Error('Invalid post category, status or date.');
  const date = new Date(p.date + 'T00:00:00Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== p.date) throw new Error('Invalid calendar date.');
  return {title:cleanText(p.title,120), type:p.type, status:p.status, date:p.date, body:cleanText(p.body,3000)};
}
const DOC_TYPES = ['CV', 'PDF', 'Certificate', 'Write-up', 'Project report'];
function validateDocument(d) {
  if (!d || !DOC_TYPES.includes(d.type) || typeof d.file !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,99}\.pdf$/.test(d.file)) throw new Error('Use a PDF filename such as my-cv.pdf (letters, numbers, hyphens and underscores only).');
  return {title:cleanText(d.title,120),type:d.type,file:d.file};
}
function validateLinkedIn(value) {
  if (value === undefined || value === '') return '';
  if (typeof value !== 'string' || value.length > 250 || !/^https:\/\/(?:www\.)?linkedin\.com\/in\/[A-Za-z0-9_-]+\/?$/.test(value)) throw new Error('Use a LinkedIn profile URL: https://www.linkedin.com/in/your-name/');
  return value;
}
function validateData(d) {
  if (!d || !Array.isArray(d.skills) || !Array.isArray(d.posts) || d.skills.length > 50 || d.posts.length > 200) throw new Error('Invalid portfolio data.');
  const docs = d.documents === undefined ? [] : d.documents;
  if (!Array.isArray(docs) || docs.length > 100) throw new Error('Invalid documents list.');
  return {skills:d.skills.map(s=>cleanText(s,60)),posts:d.posts.map(validatePost),documents:docs.map(validateDocument),linkedin:validateLinkedIn(d.linkedin)};
}
function element(tag, value, className) {
  const node = document.createElement(tag);
  node.textContent = value;
  if (className) node.className = className;
  return node;
}

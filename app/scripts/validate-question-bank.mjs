import fs from 'node:fs';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';

const root = path.resolve('public/assets/question-bank');
const safePath = (relative, label) => {
  if (typeof relative !== 'string' || path.isAbsolute(relative)) throw new Error(`${label} must be a relative path`);
  const resolved = path.resolve(root, relative);
  if (!resolved.startsWith(`${root}${path.sep}`)) throw new Error(`${label} escapes the question-bank asset directory`);
  return resolved;
};
const fail = (message) => { console.error(`✗ ${message}`); process.exitCode = 1; };

try {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  if (!Array.isArray(manifest.seasons) || manifest.seasons.length === 0) throw new Error('Manifest has no registered seasons.');
  if (new Set(manifest.seasons.map(season => season.id)).size !== manifest.seasons.length) throw new Error('Season IDs must be unique.');
  if (!manifest.seasons.some(season => season.id === manifest.activeSeasonId && season.status === 'active')) throw new Error('activeSeasonId must reference a season with active status.');

  const ajv = new Ajv2020({ allErrors: true, strict: false });
  const summary = [];
  for (const season of manifest.seasons) {
    const bankPath = safePath(season.path, `${season.id} bank path`);
    const schemaPath = safePath(season.schemaPath || 'question-bank.schema.json', `${season.id} schema path`);
    const bank = JSON.parse(fs.readFileSync(bankPath, 'utf8'));
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
    const validate = ajv.compile(schema);
    if (!validate(bank)) throw new Error(`${season.id}: ${validate.errors.slice(0, 8).map(e => `${e.instancePath || '/'} ${e.message}`).join('; ')}`);
    if (bank.id !== season.id) throw new Error(`${season.id}: bank id does not match manifest id.`);
    if (bank.schemaVersion !== season.schemaVersion) throw new Error(`${season.id}: schema version does not match manifest.`);
    if (bank.contentVersion !== season.contentVersion) throw new Error(`${season.id}: content version does not match manifest.`);
    if (bank.questions.length !== season.questionCount) throw new Error(`${season.id}: manifest says ${season.questionCount} questions, bank has ${bank.questions.length}.`);
    const ids = bank.questions.map(question => question.id);
    if (new Set(ids).size !== ids.length) throw new Error(`${season.id}: duplicate question IDs found.`);
    const difficulty = Object.fromEntries([...new Set(bank.questions.map(question => question.difficulty))].map(level => [level, bank.questions.filter(question => question.difficulty === level).length]));
    for (const [level, count] of Object.entries(season.difficultyDistribution || {})) if ((difficulty[level] || 0) !== count) throw new Error(`${season.id}: ${level} difficulty distribution mismatch.`);
    for (const question of bank.questions) {
      for (const diagram of question.diagrams) {
        if (!/^\.\.\/diagrams\/[a-z0-9_-]+\.svg$/i.test(diagram.assetPath || '')) throw new Error(`${season.id}/${question.id}: diagram assetPath must point to a local diagrams SVG.`);
        const asset = path.resolve(path.dirname(bankPath), diagram.assetPath);
        if (!asset.startsWith(`${root}${path.sep}`) || !fs.existsSync(asset)) throw new Error(`${season.id}/${question.id}: diagram asset is missing or escapes the bank folder.`);
      }
    }
    summary.push(`${season.id}: ${bank.questions.length} questions, ${Object.keys(difficulty).length} difficulty levels`);
  }
  console.log(`✓ Content bank validated: ${summary.join(' · ')}`);
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}

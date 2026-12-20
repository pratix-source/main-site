// Dependency-free reader for data/marketplace-fees.yml.
// The file uses a deliberately small YAML subset (see its header comment):
// full-line comments, top-level `key: value` scalars and one list of flat maps
// under `markets:`. Quoted (single or double) and plain scalars are supported.
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const REQUIRED_FIELDS = ['id', 'label', 'commission', 'fixed'];
const NUMBER_FIELDS = new Set(['commission', 'fixed', 'min', 'max', 'max_change', 'review_interval_days', 'version']);
const BOOLEAN_FIELDS = new Set(['auto_update']);
const ID_PATTERN = /^[a-z][a-z0-9-]*$/;

function stripComment(line) {
  const trimmed = line.trimStart();
  return trimmed.startsWith('#') ? '' : line;
}

function parseScalar(raw, lineNumber) {
  const value = raw.trim();
  if (!value.length) return '';
  if (value.startsWith("'")) {
    if (!value.endsWith("'") || value.length < 2) throw new Error(`line ${lineNumber}: unterminated single-quoted string`);
    return value.slice(1, -1).replaceAll("''", "'");
  }
  if (value.startsWith('"')) {
    if (!value.endsWith('"') || value.length < 2) throw new Error(`line ${lineNumber}: unterminated double-quoted string`);
    return JSON.parse(value);
  }
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (/^-?\d+(?:\.\d+)?$/.test(value)) return Number(value);
  if (/[[\]{}]/.test(value)) throw new Error(`line ${lineNumber}: nested YAML collections are not supported: ${value}`);
  return value;
}

function assign(record, key, value, lineNumber) {
  if (!/^[a-z_][a-z0-9_]*$/i.test(key)) throw new Error(`line ${lineNumber}: invalid key "${key}"`);
  if (Object.prototype.hasOwnProperty.call(record, key)) throw new Error(`line ${lineNumber}: duplicate key "${key}"`);
  record[key] = value;
}

function parseFeesYaml(text) {
  const result = { markets: [] };
  let current = null;
  let inMarkets = false;
  text.split(/\r?\n/).forEach((rawLine, index) => {
    const lineNumber = index + 1;
    const line = stripComment(rawLine).replace(/\s+$/, '');
    if (!line.trim()) return;
    if (/\t/.test(line)) throw new Error(`line ${lineNumber}: tabs are not allowed, use spaces`);
    const item = line.match(/^\s{2,}- ([A-Za-z_][A-Za-z0-9_]*):\s?(.*)$/);
    const pair = line.match(/^(\s*)([A-Za-z_][A-Za-z0-9_]*):\s?(.*)$/);
    if (item) {
      if (!inMarkets) throw new Error(`line ${lineNumber}: list items are only allowed under markets:`);
      current = {};
      result.markets.push(current);
      assign(current, item[1], parseScalar(item[2], lineNumber), lineNumber);
      return;
    }
    if (!pair) throw new Error(`line ${lineNumber}: unsupported YAML syntax: ${line.trim()}`);
    const [, indent, key, rawValue] = pair;
    if (indent.length === 0) {
      inMarkets = false;
      current = null;
      if (key === 'markets') {
        if (rawValue.trim()) throw new Error(`line ${lineNumber}: markets must be a list on following lines`);
        inMarkets = true;
        return;
      }
      assign(result, key, parseScalar(rawValue, lineNumber), lineNumber);
      return;
    }
    if (!inMarkets || !current) throw new Error(`line ${lineNumber}: nested mapping without a list item`);
    assign(current, key, parseScalar(rawValue, lineNumber), lineNumber);
  });
  return result;
}

function normalize(data) {
  const output = { ...data, markets: data.markets.map(market => {
    const copy = { ...market };
    for (const field of NUMBER_FIELDS) {
      if (typeof copy[field] === 'string' && copy[field] !== '' && /^-?\d+(?:\.\d+)?$/.test(copy[field])) copy[field] = Number(copy[field]);
    }
    if (copy.auto_update === '') delete copy.auto_update;
    return copy;
  }) };
  return output;
}

function validate(data, sourceName = 'marketplace-fees.yml') {
  const fail = message => { throw new Error(`${sourceName}: ${message}`); };
  if (!Array.isArray(data.markets) || !data.markets.length) fail('no markets defined');
  if (data.max_change !== undefined && !(typeof data.max_change === 'number' && data.max_change > 0 && data.max_change <= 20)) fail('max_change must be a number between 0 and 20');
  if (data.review_interval_days !== undefined && !(Number.isInteger(data.review_interval_days) && data.review_interval_days > 0)) fail('review_interval_days must be a positive integer');
  const seen = new Set();
  for (const market of data.markets) {
    for (const field of REQUIRED_FIELDS) if (market[field] === undefined || market[field] === '') fail(`market "${market.id || '?'}" is missing ${field}`);
    if (!ID_PATTERN.test(String(market.id))) fail(`invalid market id "${market.id}"`);
    if (seen.has(market.id)) fail(`duplicate market id "${market.id}"`);
    seen.add(market.id);
    if (!/^m[A-Za-z0-9]+$/.test(String(market.label))) fail(`${market.id}: label must be a copy key such as mEtsy`);
    for (const field of ['commission', 'fixed', 'min', 'max']) {
      if (market[field] === undefined) continue;
      if (typeof market[field] !== 'number' || !Number.isFinite(market[field]) || market[field] < 0) fail(`${market.id}: ${field} must be a non-negative number`);
    }
    if (market.commission > 80) fail(`${market.id}: commission looks unrealistic (${market.commission})`);
    if (market.min !== undefined && market.max !== undefined && market.min >= market.max) fail(`${market.id}: min must be lower than max`);
    for (const field of ['source', 'pattern', 'fixed_pattern']) {
      if (market[field] === undefined) continue;
      if (typeof market[field] !== 'string' || !market[field].trim()) fail(`${market.id}: ${field} must be a non-empty string`);
    }
    if (market.source && !/^https:\/\//.test(market.source)) fail(`${market.id}: source must be an https URL`);
    if (market.pattern) {
      try { new RegExp(market.pattern.replace(/^\(\?i\)/, '')); } catch (error) { fail(`${market.id}: pattern is not a valid regular expression (${error.message})`); }
    }
    if (market.fixed_pattern) {
      try { new RegExp(market.fixed_pattern.replace(/^\(\?i\)/, '')); } catch (error) { fail(`${market.id}: fixed_pattern is not a valid regular expression (${error.message})`); }
    }
  }
  return data;
}

function loadFees(root) {
  const file = path.join(root, 'data', 'marketplace-fees.yml');
  const data = normalize(parseFeesYaml(fs.readFileSync(file, 'utf8')));
  return validate(data);
}

// Shape consumed by the browser tool (same fields the template used before).
function toMarketList(data) {
  return data.markets.map(market => ({ id: market.id, label: market.label, commission: market.commission, fixed: market.fixed }));
}

module.exports = { parseFeesYaml, validate, loadFees, toMarketList, NUMBER_FIELDS, BOOLEAN_FIELDS };

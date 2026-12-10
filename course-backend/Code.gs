const TAB_NAME = 'Words';
const WORD_HEADERS = ['ID', 'English', '中文', '詞性', '更新時間', '版本'];
const SCORE_TAB = 'Familiarity';
const HISTORY_TAB = 'AppHistory';
const HISTORY_HEADERS = ['英文', '中文', '教材', '作答次數', '答對次數', '熟悉度', '最近學習'];
const OLD_HISTORY_HEADERS = ['英文', '中文', '教材', '作答次數', '答對次數', '最近學習'];
const SCORE_HEADERS = ['單字 ID', '熟悉度', '練習次數', '評分時間', '評分版本'];
// 舊版預設的範例單字。現在試算表只放自己匯入或新增的字，舊試算表裡沒改過的範例字會自動移除。
const EXAMPLES = [
  ['adapt', '適應', 'v.'],
  ['curious', '好奇的', 'adj.'],
  ['effort', '努力', 'n.'],
  ['notice', '注意到', 'v.'],
  ['patient', '有耐心的', 'adj.'],
  ['review', '複習', 'v.']
];

function doGet(event) {
  const params = event && event.parameter || {};
  const page = params.page === 'study' ? 'Study' : params.page === 'practice' ? 'Practice' : 'Library';
  const titles = {Study: '單字交換', Practice: '單字卡練習', Library: '學習統計'};
  const template = HtmlService.createTemplateFromFile(page);
  template.baseUrl = ScriptApp.getService().getUrl();
  template.switchUrl = 'https://accounts.google.com/AccountChooser?continue=' + encodeURIComponent(template.baseUrl);
  template.logoutUrl = 'https://www.google.com/accounts/Logout?continue=' +
    encodeURIComponent('https://appengine.google.com/_ah/logout?continue=' + template.baseUrl);
  template.preview = false;
  template.weakMode = params.mode === 'weak';
  template.catalogMode = params.view === 'words';
  return template.evaluate()
    .setTitle(titles[page] + '｜背單字的東西')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function include_(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

// 每個 Google 帳號各有一份試算表，ID 存在該帳號自己的 UserProperties。
const BOOK_NAME = '背單字學習紀錄';
const BOOK_KEY = 'WORD_SHEET_ID';

function prepareWordSheet_(book) {
  const sheet = book.getSheetByName(TAB_NAME) || book.insertSheet(TAB_NAME);
  if (!sheet.getLastRow()) {
    sheet.getRange(1, 1, 1, WORD_HEADERS.length).setValues([WORD_HEADERS]);
    sheet.setFrozenRows(1);
  } else {
    new SheetWordRepository(sheet).assertHeader();
  }
  return sheet;
}

// 部署者可在綁定的試算表執行一次，讓自己的帳號沿用這份既有紀錄。
function setupProject() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  if (!book) throw new Error('請從 Google 試算表開啟 Apps Script，再執行設定。');
  const lock = LockService.getUserLock();
  lock.waitLock(12000);
  try {
    prepareWordSheet_(book);
    SpreadsheetApp.flush();
    PropertiesService.getUserProperties().setProperty(BOOK_KEY, book.getId());
  } finally {
    lock.releaseLock();
  }
}

function openUserBook_() {
  const props = PropertiesService.getUserProperties();
  const id = props.getProperty(BOOK_KEY);
  if (id) {
    try {
      return SpreadsheetApp.openById(id);
    } catch (error) {
      console.warn('找不到原本的試算表，改建新的一份。', error);
    }
  }
  const legacy = legacyOwnerBook_();
  if (legacy) {
    props.setProperty(BOOK_KEY, legacy.getId());
    return legacy;
  }
  const book = SpreadsheetApp.create(BOOK_NAME);
  const first = book.getSheets()[0];
  first.setName(TAB_NAME);
  prepareWordSheet_(book);
  SpreadsheetApp.flush();
  props.setProperty(BOOK_KEY, book.getId());
  return book;
}

// 舊版把唯一一份試算表記在 ScriptProperties。只有那份試算表的擁有者會沿用它，其他人改建自己的。
function legacyOwnerBook_() {
  try {
    const legacyId = PropertiesService.getScriptProperties().getProperty(BOOK_KEY);
    if (!legacyId) return null;
    const book = SpreadsheetApp.openById(legacyId);
    const owner = book.getOwner();
    const me = Session.getActiveUser().getEmail();
    return owner && me && owner.getEmail() === me ? book : null;
  } catch (error) {
    return null;
  }
}

function accountInfo_(book) {
  let email = '';
  try {
    email = Session.getActiveUser().getEmail();
  } catch (error) {
    email = '';
  }
  return {email, sheetUrl: book.getUrl()};
}

class WordCard {
  constructor(id, term, definition, pos, updatedAt, revision) {
    Object.assign(this, {id, term, definition, pos, updatedAt, revision});
  }

  static fromRow(row) {
    const date = row[4];
    return new WordCard(String(row[0]), String(row[1]), String(row[2]), String(row[3] || ''),
      date instanceof Date ? date.toISOString() : String(date), Number(row[5]));
  }

  toRow() {
    return [this.id, this.term, this.definition, this.pos, this.updatedAt, this.revision];
  }

  toData() {
    return {id: this.id, term: this.term, definition: this.definition, pos: this.pos,
      updatedAt: this.updatedAt, revision: this.revision};
  }
}

class SheetWordRepository {
  constructor(sheet) {
    this.sheet = sheet;
  }

  assertHeader() {
    const cells = this.sheet.getRange(1, 1, 1, WORD_HEADERS.length).getValues()[0];
    if (cells.some((v, i) => v !== WORD_HEADERS[i])) {
      throw new WordAppError('FORMAT', 'Words 工作表的欄名不符，請保留初始化的第一列。');
    }
  }

  list() {
    const rowCount = this.sheet.getLastRow() - 1;
    if (rowCount <= 0) return [];
    const rows = this.sheet.getRange(2, 1, rowCount, WORD_HEADERS.length).getValues();
    return rows.flatMap((row, index) => row[0] ?
      [{rowNumber: index + 2, card: WordCard.fromRow(row)}] : []);
  }

  append(card) {
    this.sheet.appendRow(card.toRow());
  }

  appendMany(cards) {
    if (!cards.length) return;
    const start = this.sheet.getLastRow() + 1;
    const end = start + cards.length - 1;
    const capacity = this.sheet.getMaxRows();
    if (end > capacity) this.sheet.insertRowsAfter(capacity, end - capacity);
    this.sheet.getRange(start, 1, cards.length, WORD_HEADERS.length)
      .setValues(cards.map(card => card.toRow()));
  }

  overwrite(rowNumber, card) {
    this.sheet.getRange(rowNumber, 1, 1, WORD_HEADERS.length).setValues([card.toRow()]);
  }

  remove(rowNumber) {
    this.sheet.deleteRow(rowNumber);
  }
}

class WordAppError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

class FamiliarityRepository {
  constructor(book) {
    this.book = book;
    this.sheet = book.getSheetByName(SCORE_TAB);
  }

  list() {
    const count = this.sheet ? this.sheet.getLastRow() : 0;
    const results = new Map();
    if (!count) return results;
    const range = this.sheet.getRange(1, 1, count, SCORE_HEADERS.length).getValues();
    if (range[0].some((value, index) => value !== SCORE_HEADERS[index])) {
      throw new WordAppError('FORMAT', 'Familiarity 工作表的欄名不符。');
    }
    range.slice(1).forEach(([id, score, attempts, at, version], index) => {
      if (!id) return;
      if (results.has(id) || !Number.isInteger(score) || score < 1 || score > 5 ||
          !Number.isSafeInteger(attempts) || attempts < 1 || typeof version !== 'string' || !version) {
        throw new WordAppError('FORMAT', 'Familiarity 第 ' + (index + 2) + ' 列資料格式不符。');
      }
      const updatedAt = at instanceof Date ? at.toISOString() : String(at);
      results.set(id, {row: index + 2, score, attempts, updatedAt, version});
    });
    return results;
  }

  save(id, score, existing) {
    if (!this.sheet) this.sheet = this.book.insertSheet(SCORE_TAB);
    if (!this.sheet.getLastRow()) {
      this.sheet.appendRow(SCORE_HEADERS);
      this.sheet.setFrozenRows(1);
    }
    const values = [id, score, (existing ? existing.attempts : 0) + 1,
      new Date().toISOString(), Utilities.getUuid()];
    if (existing) this.sheet.getRange(existing.row, 1, 1, values.length).setValues([values]);
    else this.sheet.appendRow(values);
  }

  appendMany(rows) {
    if (!rows.length) return;
    if (!this.sheet) this.sheet = this.book.insertSheet(SCORE_TAB);
    if (!this.sheet.getLastRow()) {
      this.sheet.appendRow(SCORE_HEADERS);
      this.sheet.setFrozenRows(1);
    }
    const start = this.sheet.getLastRow() + 1;
    const capacity = this.sheet.getMaxRows();
    if (start + rows.length - 1 > capacity) this.sheet.insertRowsAfter(capacity, start + rows.length - 1 - capacity);
    this.sheet.getRange(start, 1, rows.length, SCORE_HEADERS.length).setValues(rows);
  }

  reset(existing) {
    if (existing) this.sheet.deleteRow(existing.row);
  }
}

// Words 工作表最右邊多一欄「熟悉度」給人看（程式判分只看 Familiarity）
function syncWordScores_(book, ratings) {
  const sheet = book.getSheetByName(TAB_NAME);
  const rows = sheet.getLastRow();
  if (!rows) return;
  const column = WORD_HEADERS.length + 1;
  if (sheet.getMaxColumns() < column) sheet.insertColumnsAfter(sheet.getMaxColumns(), column - sheet.getMaxColumns());
  const ids = sheet.getRange(1, 1, rows, 1).getValues();
  const current = sheet.getRange(1, column, rows, 1).getValues();
  const next = ids.map(([id], index) => [index === 0 ? '熟悉度'
    : id ? (ratings.has(id) ? ratings.get(id).score : '未評分') : '']);
  if (next.some((row, index) => row[0] !== current[index][0])) {
    sheet.getRange(1, column, rows, 1).setValues(next);
  }
}

function ratedWords_(service, ratings) {
  return service.list().map(word => {
    const rating = ratings.get(word.id);
    if (!rating) return {...word, rating: null};
    const {score, attempts, updatedAt, version} = rating;
    return {...word, rating: {score, attempts, updatedAt, version}};
  });
}

class WordService {
  constructor(repository) {
    this.repository = repository;
  }

  list() {
    return this.repository.list().map(({card}) => card.toData());
  }

  create(input) {
    const {term, definition, pos} = validateCard_(input);
    const card = new WordCard(Utilities.getUuid(), term, definition, pos, new Date().toISOString(), 1);
    this.repository.append(card);
    return card.id;
  }

  importCards(input) {
    if (!input || !Array.isArray(input.cards) || input.cards.length < 1 || input.cards.length > 500) {
      throw new WordAppError('INPUT', '一次可匯入 1 至 500 張單字卡。');
    }
    const makeKey = ({term, definition, pos}) => JSON.stringify([term.toLowerCase(), definition, pos]);
    const known = new Set(this.list().map(makeKey));
    const pending = [];
    const at = new Date().toISOString();
    input.cards.forEach((entry, index) => {
      let card;
      try {
        card = validateCard_(entry);
      } catch (error) {
        if (error instanceof WordAppError) {
          throw new WordAppError(error.code, '第 ' + (index + 1) + ' 張：' + error.message);
        }
        throw error;
      }
      const key = makeKey(card);
      if (known.has(key)) return;
      known.add(key);
      pending.push(new WordCard(Utilities.getUuid(), card.term, card.definition, card.pos, at, 1));
    });
    this.repository.appendMany(pending);
    return {added: pending.length, skipped: input.cards.length - pending.length};
  }

  current(input) {
    if (!input || typeof input.id !== 'string' || !/^[0-9a-f-]{36}$/i.test(input.id) ||
        !Number.isSafeInteger(input.revision) || input.revision < 1) {
      throw new WordAppError('INPUT', '單字資料不完整，請重新讀取再操作。');
    }
    const entry = this.repository.list().find(({card}) => card.id === input.id);
    if (!entry) throw new WordAppError('MISSING', '這張單字卡已被移除。請重新讀取。');
    if (entry.card.revision !== input.revision) {
      throw new WordAppError('STALE', '這張單字卡已更新。請關閉視窗並重新讀取後再操作。');
    }
    return entry;
  }

  update(input) {
    const {term, definition, pos} = validateCard_(input);
    const {rowNumber, card} = this.current(input);
    this.repository.overwrite(rowNumber,
      new WordCard(card.id, term, definition, pos, new Date().toISOString(), card.revision + 1));
  }

  delete(input) {
    this.repository.remove(this.current(input).rowNumber);
  }
}

function validateCard_(input) {
  function field(key, name, max, required) {
    const raw = input && input[key];
    if (typeof raw !== 'string') throw new WordAppError('INPUT', '請輸入' + name + '。');
    const value = raw.trim();
    if (required && !value) throw new WordAppError('INPUT', '請輸入' + name + '。');
    if (value.length > max) throw new WordAppError('INPUT', name + '最多 ' + max + ' 字。');
    if (/^[=+\-@]/.test(value)) {
      throw new WordAppError('INPUT', name + '請以文字開頭。');
    }
    return value;
  }
  return {term: field('term', '英文', 80, true),
    definition: field('definition', '中文釋義', 160, true), pos: field('pos', '詞性', 24, false)};
}

function getRepository_() {
  const book = openUserBook_();
  const sheet = book.getSheetByName(TAB_NAME);
  if (!sheet) throw new WordAppError('FORMAT', '找不到 Words 工作表。');
  const repository = new SheetWordRepository(sheet);
  repository.assertHeader();
  removeExamples_(book, repository);
  return {book, repository};
}

// 每份試算表只做一次：刪掉沒改過的範例字和它們的熟悉度
function removeExamples_(book, repository) {
  const props = PropertiesService.getUserProperties();
  const flag = 'EXAMPLES_REMOVED_' + book.getId();
  if (props.getProperty(flag)) return;
  const examples = new Set(EXAMPLES.map(row => JSON.stringify(row)));
  const targets = repository.list().filter(({card}) =>
    card.revision === 1 && examples.has(JSON.stringify([card.term, card.definition, card.pos])));
  const scores = new FamiliarityRepository(book);
  const ratings = scores.list();
  const ratingRows = targets.map(({card}) => ratings.get(card.id)).filter(Boolean)
    .sort((a, b) => b.row - a.row);
  ratingRows.forEach(rating => scores.reset(rating));
  targets.sort((a, b) => b.rowNumber - a.rowNumber).forEach(({rowNumber}) => repository.remove(rowNumber));
  if (targets.length) SpreadsheetApp.flush();
  props.setProperty(flag, '1');
}

function checkPracticeAnswer_(answer, term, previous) {
  if (answer !== null && (typeof answer !== 'string' || !answer.trim() || answer.length > 160)) {
    throw new WordAppError('INPUT', '請輸入英文單字，或選「我不會」。');
  }
  const normalize = value => value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');
  const correct = answer !== null && normalize(answer) === normalize(term);
  const score = correct ? (previous ? Math.min(5, previous.score + 1) : 3)
    : (previous && previous.score <= 2 ? 1 : 2);
  return {correct, score};
}

function readAppHistory_(sheet) {
  if (!sheet || sheet.getLastRow() === 0) return [];
  const width = Math.min(sheet.getLastColumn(), HISTORY_HEADERS.length);
  const values = sheet.getRange(1, 1, sheet.getLastRow(), width).getValues();
  const same = headers => headers.length === values[0].length &&
    values[0].every((value, i) => value === headers[i]);
  // 舊版工作表沒有熟悉度欄，照樣讀得到，下次匯入時改成新欄位
  const old = same(OLD_HISTORY_HEADERS);
  if (!old && !same(HISTORY_HEADERS)) {
    throw new WordAppError('FORMAT', 'AppHistory 工作表的欄名不符。');
  }
  return values.slice(1)
    .filter(row => typeof row[0] === 'string' && row[0].trim())
    .map(row => {
      const [term, definition, sources, attempts, correct] = row;
      const score = old ? 0 : Number(row[5]) || 0;
      return {term, definition, sources, attempts, correct, score, lastAt:timeOf_(row[old ? 5 : 6])};
    });
}

// 試算表裡存成日期給人看；程式內部用毫秒比較先後
function timeOf_(value) {
  if (value instanceof Date) return value.getTime();
  const number = Number(value);
  return Number.isFinite(number) ? number : Date.parse(value);
}

function importAppHistory_(book, history, input) {
  if (!input || input.format !== 'wordstudy-history-v1' || !Array.isArray(input.words) ||
      !input.words.length || input.words.length > 600) {
    throw new WordAppError('INPUT', '請匯入完整 App 匯出的已學單字檔。');
  }
  const key = value => value.trim().toLowerCase().replace(/\s+/g, ' ');
  const asText = value => /^[=+\-@]/.test(value) ? "'" + value : value;
  const merged = new Map(history.map(item => [key(item.term), item]));
  for (const entry of input.words) {
    if (typeof entry?.term !== 'string' || !entry.term.trim() || entry.term.length > 250 ||
        typeof entry.definition !== 'string' || !Array.isArray(entry.sources) ||
        entry.sources.some(source => typeof source !== 'string') ||
        !Number.isSafeInteger(entry.attempts) || entry.attempts < 0 ||
        !Number.isSafeInteger(entry.correct) || entry.correct < 0 || entry.correct > entry.attempts ||
        (entry.score !== undefined && (!Number.isInteger(entry.score) || entry.score < 0 || entry.score > 5)) ||
        !Number.isSafeInteger(entry.lastAt) || entry.lastAt <= 0 || entry.lastAt > 8640000000000000) {
      throw new WordAppError('INPUT', '學習紀錄中有一筆無法讀取。請重新從完整 App 匯出。');
    }
    const id = key(entry.term);
    const existing = merged.get(id);
    if (!existing || entry.lastAt >= existing.lastAt) {
      merged.set(id, {
        term:entry.term.trim(), definition:entry.definition.trim().slice(0,600),
        sources:entry.sources.join('、').slice(0,800), attempts:entry.attempts,
        correct:entry.correct, score:entry.score || 0, lastAt:entry.lastAt
      });
    }
  }
  const sheet = book.getSheetByName(HISTORY_TAB) || book.insertSheet(HISTORY_TAB);
  const rows = [...merged.values()].map(item =>
    [asText(item.term), asText(String(item.definition)), asText(String(item.sources)),
     item.attempts, item.correct, item.score || '', new Date(item.lastAt)]);
  const capacity = sheet.getMaxRows();
  if (sheet.getMaxColumns() < HISTORY_HEADERS.length) {
    sheet.insertColumnsAfter(sheet.getMaxColumns(), HISTORY_HEADERS.length - sheet.getMaxColumns());
  }
  if (rows.length + 1 > capacity) sheet.insertRowsAfter(capacity, rows.length + 1 - capacity);
  sheet.getRange(1,1,rows.length+1,HISTORY_HEADERS.length).setValues([HISTORY_HEADERS,...rows]);
  sheet.setFrozenRows(1);
  addHistoryWords_(book, input.words);
  SpreadsheetApp.flush();
  return [...merged.values()];
}

// 匯入的字同時加進 Words，才能在單字卡練習；本體的熟悉度當成起始分數（已有評分的不覆蓋）
function addHistoryWords_(book, entries) {
  const repository = new SheetWordRepository(book.getSheetByName(TAB_NAME));
  const key = value => value.trim().toLowerCase().replace(/\s+/g, ' ');
  const known = new Map(repository.list().map(({card}) => [key(card.term), card.id]));
  const clip = (value, max) => {
    const text = String(value).trim().replace(/^[=+\-@]+/, '');
    return text.length > max ? text.slice(0, max - 1) + '…' : text;
  };
  const at = new Date().toISOString();
  const pending = [];
  const seeds = [];
  for (const entry of entries) {
    const id = key(entry.term);
    let cardId = known.get(id);
    if (!cardId) {
      const term = clip(entry.term, 80);
      const definition = clip(entry.definition, 160);
      if (!term || !definition) continue;
      const card = new WordCard(Utilities.getUuid(), term, definition, '', at, 1);
      pending.push(card);
      known.set(id, card.id);
      cardId = card.id;
    }
    if (Number.isInteger(entry.score) && entry.score >= 1) seeds.push([cardId, entry]);
  }
  repository.appendMany(pending);
  if (!seeds.length) return;
  const scores = new FamiliarityRepository(book);
  const ratings = scores.list();
  const rows = seeds.filter(([cardId]) => !ratings.has(cardId)).map(([cardId, entry]) =>
    [cardId, entry.score, Math.max(1, entry.attempts), at, Utilities.getUuid()]);
  scores.appendMany(rows);
}

// The course pages use this allowlisted RPC. Expected errors return plain data.
function runWordAction(action, input) {
  if (!['list', 'create', 'update', 'delete', 'import', 'answer', 'resetRating', 'listHistory', 'importHistory'].includes(action)) {
    return {ok: false, code: 'ACTION', message: '不支援的操作。'};
  }
  const lock = LockService.getUserLock();
  if (!lock.tryLock(12000)) return {ok: false, code: 'BUSY', message: '目前使用中，請稍後再試。'};
  try {
    const {book, repository} = getRepository_();
    const account = accountInfo_(book);
    if (action === 'listHistory' || action === 'importHistory') {
      const history = readAppHistory_(book.getSheetByName(HISTORY_TAB));
      const result = action === 'importHistory' ? importAppHistory_(book, history, input) : history;
      if (action === 'importHistory') {
        syncWordScores_(book, new FamiliarityRepository(book).list());
        SpreadsheetApp.flush();
      }
      return {ok:true, account, history:result};
    }
    const service = new WordService(repository);
    const scores = new FamiliarityRepository(book);
    let ratings = scores.list();
    let createdId = null;
    let imported = null;
    let practice = null;
    if (action === 'create') createdId = service.create(input);
    if (action === 'update') service.update(input);
    if (action === 'delete') {
      service.delete(input);
      scores.reset(ratings.get(input.id));
    }
    if (action === 'import') imported = service.importCards(input);
    if (action === 'answer' || action === 'resetRating') {
      const {card} = service.current(input);
      const existing = ratings.get(card.id);
      if (input.ratingVersion !== (existing ? existing.version : null)) {
        throw new WordAppError('STALE', '熟悉度已變更，請重新讀取再練習。');
      }
      if (action === 'answer') {
        practice = checkPracticeAnswer_(input.answer, card.term, existing);
        scores.save(card.id, practice.score, existing);
      } else {
        scores.reset(existing);
      }
    }
    if (action !== 'list') {
      SpreadsheetApp.flush();
      if (['delete', 'answer', 'resetRating'].includes(action)) ratings = scores.list();
    }
    syncWordScores_(book, ratings);
    return {ok: true, account, words: ratedWords_(service, ratings), createdId, imported, practice};
  } catch (error) {
    if (error instanceof WordAppError) return {ok: false, code: error.code, message: error.message};
    console.error(error);
    return {ok: false, code: 'STORAGE', message: '試算表暫時無法存取，請重新讀取確認。'};
  } finally {
    lock.releaseLock();
  }
}

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

import { questionGenerator } from '../CYBERPUNKQUIZ/src/services/questionGenerator.js';
import { buildEffect } from '../CYBERPUNKQUIZ/src/services/effects.js';
import { shuffleArray } from '../CYBERPUNKQUIZ/src/utils/shuffle.js';

const CATEGORIES = ['CA', 'Healthcare', 'Programming', 'Agriculture', 'Biology'];
const TIME_LIMIT_SEC = 20;
const QUESTIONS_PER_GAME = 30;
const SESSION_COOKIE = 'bq_sess';

const SECTOR_DESCRIPTIONS = {
  CA: 'Chartered Accountancy: Auditing standards, financial accounting (IFRS/Ind AS), corporate taxation, and cost management.',
  Healthcare: 'Clinical patient care, human anatomy, pharmacology mechanisms, diagnostics, and pathology.',
  Programming: 'Data structures, algorithm complexity, software architecture, asynchronous runtimes, and security.',
  Agriculture: 'Soil science (NPK, pH), agronomy, crop rotation, precision irrigation, and pest management.',
  Biology: 'Cellular biology, molecular genetics, human physiology, evolutionary ecology, and plant systems.'
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

let questionsBank = null;
const sessionsCache = new Map();
const playerSeenQuestions = new Map();
const leaderboardEntries = [];

function loadInitialQuestions() {
  if (questionsBank) return questionsBank;

  try {
    const loaded = require('../CYBERPUNKQUIZ/data/questions.json');
    if (Array.isArray(loaded) && loaded.length > 0) {
      questionsBank = loaded.map((q) => ({ ...q }));
      return questionsBank;
    }
  } catch {
    // Fallback to explicit filesystem locations
  }

  const candidatePaths = [
    path.resolve(__dirname, '../CYBERPUNKQUIZ/data/questions.json'),
    path.resolve(process.cwd(), 'CYBERPUNKQUIZ/data/questions.json'),
    path.resolve(process.cwd(), 'data/questions.json')
  ];

  for (const candidate of candidatePaths) {
    try {
      if (fs.existsSync(candidate)) {
        const parsed = JSON.parse(fs.readFileSync(candidate, 'utf-8'));
        if (Array.isArray(parsed) && parsed.length > 0) {
          questionsBank = parsed.map((q) => ({ ...q }));
          return questionsBank;
        }
      }
    } catch {
      // Continue checking next candidate
    }
  }

  // Emergency procedural seed if JSON file was stripped
  const seeded = [];
  let nextId = 1;
  for (const cat of CATEGORIES) {
    const batch = questionGenerator.generateBatch({ category: cat, count: 25 });
    for (const q of batch) {
      seeded.push({ ...q, id: nextId++, active: true });
    }
  }
  questionsBank = seeded;
  return questionsBank;
}

function getNextQuestionId(list) {
  if (!list.length) return 1;
  let max = 0;
  for (const q of list) {
    if ((q.id || 0) > max) max = q.id;
  }
  return max + 1;
}

function calculatePoints({ correct, difficulty = 'easy', elapsedSec = 0, streak = 0, timedOut = false }) {
  if (!correct || timedOut) return 0;
  const baseScores = { easy: 100, medium: 150, hard: 200 };
  const base = baseScores[difficulty] ?? 100;
  const clampedElapsed = Math.min(Math.max(elapsedSec, 0), TIME_LIMIT_SEC);
  const remainingRatio = Math.max(0, (TIME_LIMIT_SEC - clampedElapsed) / TIME_LIMIT_SEC);
  const speedBonus = Math.round(remainingRatio * 50);
  const multiplier = streak >= 8 ? 1.5 : streak >= 5 ? 1.25 : streak >= 3 ? 1.1 : 1.0;
  return Math.round((base + speedBonus) * multiplier);
}

function httpError(statusCode, code, message) {
  const err = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  return err;
}

/**
 * Compact base64url session serializer so stateless serverless instances
 * (Vercel / Netlify cold starts or multi-instance routing) can seamlessly
 * continue any in-progress quiz session without a database.
 */
function encodeSessionToken(session) {
  try {
    const bankIds = new Set(loadInitialQuestions().map((q) => q.id));
    const customQuestions = {};
    for (const q of session.questionsSnapshot) {
      const inBank = bankIds.has(q.id) && loadInitialQuestions().some((b) => b.id === q.id && b.question === q.question);
      if (!inBank) {
        customQuestions[q.id] = q;
      }
    }

    const compact = {
      v: 1,
      id: session.id,
      p: session.playerName,
      q: session.questionsSnapshot.map((item) => item.id),
      cq: Object.keys(customQuestions).length > 0 ? customQuestions : undefined,
      i: session.currentIndex,
      s: session.score,
      st: session.streak,
      bs: session.bestStreak,
      status: session.status,
      t0: session.startedAt,
      qi: session.currentQuestionIssuedAt,
      tf: session.finishedAt,
      a: session.answers.map((ans) => [
        ans.questionId,
        ans.category,
        ans.selectedIndex,
        ans.correctIndex,
        ans.correct ? 1 : 0,
        ans.timedOut ? 1 : 0,
        ans.pointsAwarded,
        ans.elapsedSec
      ])
    };

    return Buffer.from(JSON.stringify(compact), 'utf-8').toString('base64url');
  } catch {
    return '';
  }
}

function decodeSessionToken(token, expectedId) {
  if (!token || typeof token !== 'string') return null;
  try {
    const parsed = JSON.parse(Buffer.from(token, 'base64url').toString('utf-8'));
    if (!parsed || parsed.v !== 1 || (expectedId && parsed.id !== expectedId)) return null;

    const bank = loadInitialQuestions();
    const bankById = new Map(bank.map((q) => [q.id, q]));
    const customQuestions = parsed.cq || {};

    const snapshot = [];
    for (const qId of parsed.q || []) {
      const q = customQuestions[qId] || bankById.get(qId);
      if (!q) return null;
      snapshot.push(q);
    }

    return {
      id: parsed.id,
      playerName: parsed.p || 'Player',
      questionsSnapshot: snapshot,
      questionOrder: snapshot.map((q) => q.id),
      currentIndex: Number(parsed.i) || 0,
      totalQuestions: snapshot.length,
      score: Number(parsed.s) || 0,
      streak: Number(parsed.st) || 0,
      bestStreak: Number(parsed.bs) || 0,
      status: parsed.status || 'in_progress',
      startedAt: parsed.t0 || new Date().toISOString(),
      lastActivityAt: new Date().toISOString(),
      currentQuestionIssuedAt: parsed.qi || null,
      finishedAt: parsed.tf || null,
      answers: Array.isArray(parsed.a)
        ? parsed.a.map((row) => ({
            questionId: row[0],
            category: row[1],
            selectedIndex: row[2],
            correctIndex: row[3],
            correct: Boolean(row[4]),
            timedOut: Boolean(row[5]),
            pointsAwarded: row[6],
            elapsedSec: row[7]
          }))
        : []
    };
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      out[k] = v;
    }
  }
  return out;
}

function resolveSession(sessionId, headers = {}) {
  const cached = sessionsCache.get(sessionId);
  if (cached) return cached;

  const headerToken = headers['x-quiz-session'];
  const fromHeader = decodeSessionToken(headerToken, sessionId);
  if (fromHeader) {
    sessionsCache.set(sessionId, fromHeader);
    return fromHeader;
  }

  const cookies = parseCookies(headers.cookie || '');
  const fromCookie = decodeSessionToken(cookies[SESSION_COOKIE], sessionId);
  if (fromCookie) {
    sessionsCache.set(sessionId, fromCookie);
    return fromCookie;
  }

  return null;
}

function buildSessionCookie(token) {
  if (!token || token.length > 3800) return null;
  return `${SESSION_COOKIE}=${token}; Path=/api; Max-Age=7200; SameSite=Lax`;
}

function getSectorsSummary() {
  const list = loadInitialQuestions().filter((q) => q.active !== false);
  return CATEGORIES.map((cat) => {
    const catQuestions = list.filter((q) => q.category === cat);
    const diffBreakdown = { easy: 0, medium: 0, hard: 0 };
    for (const q of catQuestions) {
      if (diffBreakdown[q.difficulty] !== undefined) diffBreakdown[q.difficulty]++;
    }
    return {
      id: cat,
      name: cat,
      description: SECTOR_DESCRIPTIONS[cat] || `${cat} professional knowledge questions`,
      questionCount: catQuestions.length,
      difficulties: diffBreakdown,
      apiGenerateUrl: `/api/v1/sectors/${encodeURIComponent(cat)}/generate`
    };
  });
}

function generateQuestionsForSector({ sector = 'Programming', count = 5, difficulty, persist = true }) {
  const list = loadInitialQuestions();
  const isAll = String(sector || '').toLowerCase() === 'all';
  const matchedCategory = isAll
    ? undefined
    : CATEGORIES.find((c) => c.toLowerCase() === String(sector).toLowerCase());

  if (!isAll && !matchedCategory) {
    throw httpError(400, 'INVALID_SECTOR', `Invalid sector: "${sector}". Available sectors: ${CATEGORIES.join(', ')}, all`);
  }

  const targetCount = Math.min(Math.max(parseInt(String(count), 10) || 5, 1), 50);
  const existingTexts = new Set(list.map((q) => q.question.trim().toLowerCase()));

  const generated = questionGenerator.generateBatch({
    category: matchedCategory,
    count: targetCount,
    difficulty,
    excludeExistingTexts: existingTexts
  });

  if (persist) {
    let nextId = getNextQuestionId(list);
    for (const q of generated) {
      q.id = nextId++;
      list.push(q);
    }
  }

  return {
    sector: matchedCategory || 'all',
    count: generated.length,
    persisted: Boolean(persist),
    questions: generated
  };
}

function selectGameDeck(options = {}) {
  const all = loadInitialQuestions();
  let pool = all.filter((q) => q.active !== false);

  if (options.category) {
    pool = pool.filter((q) => q.category.toLowerCase() === String(options.category).toLowerCase());
  }
  if (options.difficulty) {
    pool = pool.filter((q) => q.difficulty.toLowerCase() === String(options.difficulty).toLowerCase());
  }

  const defaultCount = options.category || options.difficulty
    ? Math.min(QUESTIONS_PER_GAME, pool.length > 0 ? pool.length : 10)
    : QUESTIONS_PER_GAME;
  const parsedCount = options.count !== undefined ? Math.min(Math.max(parseInt(String(options.count), 10) || 10, 1), 50) : defaultCount;

  const excludeSet = new Set(options.excludeIds || []);
  const freshQuestions = pool.filter((q) => !excludeSet.has(q.id));

  if (freshQuestions.length < parsedCount) {
    const deficit = parsedCount - freshQuestions.length;
    const existingTexts = new Set(all.map((q) => q.question.trim().toLowerCase()));
    const newlyGenerated = questionGenerator.generateBatch({
      category: options.category,
      difficulty: options.difficulty,
      count: Math.max(deficit, 10),
      excludeExistingTexts: existingTexts
    });

    let nextId = getNextQuestionId(all);
    for (const q of newlyGenerated) {
      q.id = nextId++;
      all.push(q);
      freshQuestions.push(q);
      pool.push(q);
    }
  }

  const byCategory = {};
  for (const c of CATEGORIES) byCategory[c] = [];
  for (const q of freshQuestions) {
    if (byCategory[q.category]) byCategory[q.category].push(q);
  }
  for (const c of CATEGORIES) {
    byCategory[c] = shuffleArray(byCategory[c]);
  }

  const deck = [];
  let catIndex = 0;
  const catsToUse = options.category
    ? [CATEGORIES.find((c) => c.toLowerCase() === String(options.category).toLowerCase()) || options.category]
    : CATEGORIES;

  while (deck.length < parsedCount) {
    const cat = catsToUse[catIndex % catsToUse.length];
    const available = byCategory[cat];
    if (available && available.length > 0) {
      deck.push(available.pop());
    } else {
      const remaining = freshQuestions.find((q) => !deck.some((d) => d.id === q.id));
      if (remaining) deck.push(remaining);
      else break;
    }
    catIndex++;
  }

  return shuffleArray(deck);
}

function recordLeaderboard({ playerName, score, accuracy, bestStreak, durationSec, finishedAt }) {
  leaderboardEntries.push({
    id: `${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    playerName,
    score,
    accuracy,
    bestStreak,
    durationSec,
    finishedAt: finishedAt || new Date().toISOString()
  });
  leaderboardEntries.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.durationSec - b.durationSec));
  if (leaderboardEntries.length > 10) leaderboardEntries.length = 10;
}

/**
 * Core router returning { status, headers, body }
 */
export async function routeQuizApi({ method, pathname, searchParams, headers = {}, body = null }) {
  try {
    const cleanPath = pathname.replace(/\/+$/, '') || '/';

    // GET /api/v1/health
    if (method === 'GET' && cleanPath === '/api/v1/health') {
      return {
        status: 200,
        body: {
          status: 'ok',
          timestamp: new Date().toISOString(),
          questionsLoaded: loadInitialQuestions().length
        }
      };
    }

    // GET /api/v1/sectors
    if (method === 'GET' && cleanPath === '/api/v1/sectors') {
      const sectors = getSectorsSummary();
      return {
        status: 200,
        body: {
          totalSectors: sectors.length,
          availableSectors: CATEGORIES,
          sectors
        }
      };
    }

    // POST /api/v1/sectors/generate-all
    if (method === 'POST' && cleanPath === '/api/v1/sectors/generate-all') {
      const { countPerSector = 5, difficulty, persist = true } = body || {};
      const perSector = Math.min(Math.max(parseInt(String(countPerSector), 10) || 5, 1), 25);
      const results = {};

      for (const cat of CATEGORIES) {
        const resData = generateQuestionsForSector({
          sector: cat,
          count: perSector,
          difficulty,
          persist
        });
        results[cat] = {
          generatedCount: resData.count,
          sampleQuestion: resData.questions[0]?.question
        };
      }

      return {
        status: 201,
        body: {
          success: true,
          sectors: CATEGORIES,
          totalGenerated: CATEGORIES.length * perSector,
          breakdown: results
        }
      };
    }

    // GET or POST /api/v1/sectors/:sector/generate
    const sectorGenMatch = cleanPath.match(/^\/api\/v1\/sectors\/([^/]+)\/generate$/);
    if (sectorGenMatch && (method === 'GET' || method === 'POST')) {
      const sector = decodeURIComponent(sectorGenMatch[1]);
      const count = method === 'GET' ? searchParams.get('count') || 5 : body?.count ?? 5;
      const difficulty = method === 'GET' ? searchParams.get('difficulty') || undefined : body?.difficulty;
      const persistParam = method === 'GET' ? searchParams.get('persist') : body?.persist;
      const persist = persistParam === undefined || persistParam === null ? true : String(persistParam) === 'true';

      const result = generateQuestionsForSector({ sector, count, difficulty, persist });
      return { status: method === 'POST' ? 201 : 200, body: result };
    }

    // POST /api/v1/sessions
    if (method === 'POST' && cleanPath === '/api/v1/sessions') {
      const { playerName = 'V_Netrunner', category, difficulty, count } = body || {};
      const trimmedName = String(playerName || 'Player').trim().slice(0, 32) || 'Player';
      const playerKey = trimmedName.toLowerCase();
      const seenSet = playerSeenQuestions.get(playerKey) || new Set();

      const deck = selectGameDeck({
        category,
        difficulty,
        count,
        excludeIds: Array.from(seenSet)
      });

      for (const q of deck) seenSet.add(q.id);
      playerSeenQuestions.set(playerKey, seenSet);

      const sessionId = crypto.randomBytes(12).toString('base64url');
      const nowIso = new Date().toISOString();
      const session = {
        id: sessionId,
        playerName: trimmedName,
        questionsSnapshot: deck,
        questionOrder: deck.map((q) => q.id),
        currentIndex: 0,
        totalQuestions: deck.length,
        score: 0,
        streak: 0,
        bestStreak: 0,
        answers: [],
        status: 'in_progress',
        startedAt: nowIso,
        lastActivityAt: nowIso,
        currentQuestionIssuedAt: null,
        finishedAt: null
      };

      sessionsCache.set(sessionId, session);
      const sessionToken = encodeSessionToken(session);
      const cookie = buildSessionCookie(sessionToken);

      return {
        status: 201,
        headers: cookie ? { 'Set-Cookie': cookie } : {},
        body: {
          sessionId,
          totalQuestions: session.totalQuestions,
          questionOrder: session.questionOrder,
          sessionToken
        }
      };
    }

    // GET /api/v1/sessions/:id/question
    const questionMatch = cleanPath.match(/^\/api\/v1\/sessions\/([^/]+)\/question$/);
    if (method === 'GET' && questionMatch) {
      const sessionId = decodeURIComponent(questionMatch[1]);
      const session = resolveSession(sessionId, headers);
      if (!session) throw httpError(404, 'SESSION_NOT_FOUND', `Session ${sessionId} not found`);
      if (session.status === 'finished') throw httpError(400, 'SESSION_FINISHED', 'Session is already finished');

      const currentQ = session.questionsSnapshot[session.currentIndex];
      if (!currentQ) throw httpError(400, 'NO_QUESTIONS_REMAINING', 'No more questions available');

      if (!session.currentQuestionIssuedAt) {
        session.currentQuestionIssuedAt = Date.now();
        session.lastActivityAt = new Date().toISOString();
        sessionsCache.set(sessionId, session);
      }

      const sessionToken = encodeSessionToken(session);
      const cookie = buildSessionCookie(sessionToken);

      return {
        status: 200,
        headers: cookie ? { 'Set-Cookie': cookie } : {},
        body: {
          number: session.currentIndex + 1,
          total: session.totalQuestions,
          id: currentQ.id,
          category: currentQ.category,
          difficulty: currentQ.difficulty,
          question: currentQ.question,
          options: currentQ.options,
          timeLimitSec: TIME_LIMIT_SEC,
          sessionToken
        }
      };
    }

    // POST /api/v1/sessions/:id/answer
    const answerMatch = cleanPath.match(/^\/api\/v1\/sessions\/([^/]+)\/answer$/);
    if (method === 'POST' && answerMatch) {
      const sessionId = decodeURIComponent(answerMatch[1]);
      const session = resolveSession(sessionId, headers);
      if (!session) throw httpError(404, 'SESSION_NOT_FOUND', `Session ${sessionId} not found`);
      if (session.status === 'finished') throw httpError(400, 'SESSION_FINISHED', 'Session is already finished');

      const currentQ = session.questionsSnapshot[session.currentIndex];
      if (!currentQ) throw httpError(400, 'NO_ACTIVE_QUESTION', 'No active question in session');

      const questionId = Number(body?.questionId);
      const selectedIndex = Number(body?.selectedIndex ?? 0);

      if (session.answers.some((a) => a.questionId === questionId)) {
        throw httpError(409, 'ALREADY_ANSWERED', `Question id ${questionId} has already been answered`);
      }
      if (currentQ.id !== questionId) {
        throw httpError(400, 'OUT_OF_ORDER_ANSWER', `Expected question id ${currentQ.id}, received ${questionId}`);
      }

      const issuedAt = session.currentQuestionIssuedAt || Date.now();
      const elapsedSec = (Date.now() - issuedAt) / 1000;
      const timedOut = elapsedSec > TIME_LIMIT_SEC;
      const isCorrect = !timedOut && selectedIndex === currentQ.correctIndex;

      if (isCorrect) {
        session.streak += 1;
        if (session.streak > session.bestStreak) session.bestStreak = session.streak;
      } else {
        session.streak = 0;
      }

      const pointsAwarded = calculatePoints({
        correct: isCorrect,
        difficulty: currentQ.difficulty,
        elapsedSec,
        streak: session.streak,
        timedOut
      });
      session.score += pointsAwarded;

      session.answers.push({
        questionId: currentQ.id,
        category: currentQ.category,
        selectedIndex,
        correctIndex: currentQ.correctIndex,
        correct: isCorrect,
        timedOut,
        pointsAwarded,
        elapsedSec: Math.round(elapsedSec * 10) / 10
      });

      session.currentIndex += 1;
      session.lastActivityAt = new Date().toISOString();

      const isFinished = session.currentIndex >= session.totalQuestions;
      if (isFinished) {
        session.status = 'finished';
        session.finishedAt = new Date().toISOString();
        session.currentQuestionIssuedAt = null;

        const totalElapsedSec = Math.max(1, Math.round((new Date(session.finishedAt) - new Date(session.startedAt)) / 1000));
        const accuracy = session.answers.length > 0
          ? Math.round((session.answers.filter((a) => a.correct).length / session.answers.length) * 100)
          : 0;

        recordLeaderboard({
          playerName: session.playerName,
          score: session.score,
          accuracy,
          bestStreak: session.bestStreak,
          durationSec: totalElapsedSec,
          finishedAt: session.finishedAt
        });
      } else {
        session.currentQuestionIssuedAt = Date.now();
      }

      sessionsCache.set(sessionId, session);
      const sessionToken = encodeSessionToken(session);
      const cookie = buildSessionCookie(sessionToken);

      const effect = buildEffect({
        correct: isCorrect,
        streak: session.streak,
        difficulty: currentQ.difficulty,
        timedOut,
        correctIndex: currentQ.correctIndex
      });

      return {
        status: 200,
        headers: cookie ? { 'Set-Cookie': cookie } : {},
        body: {
          correct: isCorrect,
          correctIndex: currentQ.correctIndex,
          explanation: currentQ.explanation,
          pointsAwarded,
          score: session.score,
          streak: session.streak,
          bestStreak: session.bestStreak,
          timedOut,
          finished: isFinished,
          effect,
          sessionToken
        }
      };
    }

    // GET /api/v1/sessions/:id/summary
    const summaryMatch = cleanPath.match(/^\/api\/v1\/sessions\/([^/]+)\/summary$/);
    if (method === 'GET' && summaryMatch) {
      const sessionId = decodeURIComponent(summaryMatch[1]);
      const session = resolveSession(sessionId, headers);
      if (!session) throw httpError(404, 'SESSION_NOT_FOUND', `Session ${sessionId} not found`);
      if (session.status !== 'finished') {
        throw httpError(400, 'SESSION_NOT_FINISHED', 'Summary is only available after completing all questions');
      }

      const totalAnswered = session.answers.length;
      const correctCount = session.answers.filter((a) => a.correct).length;
      const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;

      const categoryBreakdown = {};
      for (const c of CATEGORIES) categoryBreakdown[c] = { total: 0, correct: 0, accuracy: 0 };
      for (const a of session.answers) {
        if (!categoryBreakdown[a.category]) categoryBreakdown[a.category] = { total: 0, correct: 0, accuracy: 0 };
        categoryBreakdown[a.category].total++;
        if (a.correct) categoryBreakdown[a.category].correct++;
      }

      let weakestCategory = null;
      let lowestPct = 101;
      for (const [cat, stats] of Object.entries(categoryBreakdown)) {
        stats.accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
        if (stats.total > 0 && stats.accuracy < lowestPct) {
          lowestPct = stats.accuracy;
          weakestCategory = cat;
        }
      }

      const missedQuestions = session.answers
        .filter((a) => !a.correct)
        .map((a) => {
          const q = session.questionsSnapshot.find((item) => item.id === a.questionId);
          return {
            questionId: a.questionId,
            category: a.category,
            question: q ? q.question : 'Unknown',
            selectedAnswer: q && a.selectedIndex !== null ? q.options[a.selectedIndex] : null,
            correctAnswer: q ? q.options[q.correctIndex] : 'Unknown',
            explanation: q ? q.explanation : '',
            timedOut: a.timedOut
          };
        });

      const totalDurationSec = Math.max(1, Math.round((new Date(session.finishedAt) - new Date(session.startedAt)) / 1000));

      return {
        status: 200,
        body: {
          sessionId: session.id,
          playerName: session.playerName,
          score: session.score,
          accuracy,
          bestStreak: session.bestStreak,
          totalDurationSec,
          weakestCategory,
          categoryBreakdown,
          missedQuestions
        }
      };
    }

    // GET /api/v1/sessions/:id
    const stateMatch = cleanPath.match(/^\/api\/v1\/sessions\/([^/]+)$/);
    if (method === 'GET' && stateMatch && stateMatch[1] !== 'history') {
      const sessionId = decodeURIComponent(stateMatch[1]);
      const session = resolveSession(sessionId, headers);
      if (!session) throw httpError(404, 'SESSION_NOT_FOUND', `Session ${sessionId} not found`);

      const answered = session.answers.length;
      const correctCount = session.answers.filter((a) => a.correct).length;
      const accuracy = answered > 0 ? Math.round((correctCount / answered) * 100) : 0;

      return {
        status: 200,
        body: {
          sessionId: session.id,
          playerName: session.playerName,
          score: session.score,
          streak: session.streak,
          bestStreak: session.bestStreak,
          answered,
          totalQuestions: session.totalQuestions,
          accuracy,
          status: session.status
        }
      };
    }

    // GET /api/v1/leaderboard
    if (method === 'GET' && cleanPath === '/api/v1/leaderboard') {
      return { status: 200, body: { leaderboard: leaderboardEntries } };
    }

    return {
      status: 404,
      body: {
        error: {
          code: 'NOT_FOUND',
          message: `Route ${method} ${cleanPath} not found`
        }
      }
    };
  } catch (err) {
    const status = err.statusCode || 500;
    return {
      status,
      body: {
        error: {
          code: err.code || 'INTERNAL_ERROR',
          message: err.message || 'Internal server error'
        }
      }
    };
  }
}

/**
 * Web Fetch Request -> Response adapter (Netlify Functions)
 */
export async function handleWebRequest(req) {
  const url = new URL(req.url);
  let parsedBody = null;
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    try {
      const text = await req.text();
      parsedBody = text ? JSON.parse(text) : null;
    } catch {
      parsedBody = null;
    }
  }

  const headersObj = {};
  req.headers.forEach((value, key) => {
    headersObj[key.toLowerCase()] = value;
  });

  const result = await routeQuizApi({
    method: req.method,
    pathname: url.pathname,
    searchParams: url.searchParams,
    headers: headersObj,
    body: parsedBody
  });

  return Response.json(result.body, {
    status: result.status,
    headers: {
      'Cache-Control': 'no-store',
      ...(result.headers || {})
    }
  });
}

/**
 * Node HTTP IncomingMessage -> ServerResponse adapter (Vercel Serverless & Vite Dev/Preview)
 */
export async function handleNodeRequest(req, res) {
  const url = new URL(req.url || '/', 'http://localhost');
  const rewrittenRoute = url.searchParams.get('__route');
  const effectivePathname =
    rewrittenRoute && (url.pathname === '/api/index' || url.pathname === '/api/index.mjs')
      ? `/api/${rewrittenRoute.replace(/^\/+/, '')}`
      : url.pathname;
  let parsedBody = req.body ?? null;

  if (parsedBody === null && req.method !== 'GET' && req.method !== 'HEAD') {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    }
    const raw = Buffer.concat(chunks).toString('utf-8');
    if (raw) {
      try {
        parsedBody = JSON.parse(raw);
      } catch {
        parsedBody = null;
      }
    }
  } else if (typeof parsedBody === 'string' && parsedBody.trim()) {
    try {
      parsedBody = JSON.parse(parsedBody);
    } catch {
      parsedBody = null;
    }
  }

  const headersObj = {};
  for (const [k, v] of Object.entries(req.headers || {})) {
    if (Array.isArray(v)) headersObj[k.toLowerCase()] = v.join('; ');
    else if (typeof v === 'string') headersObj[k.toLowerCase()] = v;
  }

  const result = await routeQuizApi({
    method: req.method || 'GET',
    pathname: effectivePathname,
    searchParams: url.searchParams,
    headers: headersObj,
    body: parsedBody
  });

  res.statusCode = result.status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  if (result.headers) {
    for (const [k, v] of Object.entries(result.headers)) {
      res.setHeader(k, v);
    }
  }
  res.end(JSON.stringify(result.body));
}

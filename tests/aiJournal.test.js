import { describe, it, expect, beforeEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

if (typeof window.matchMedia !== 'function') {
  window.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} });
}
if (typeof window.ResizeObserver !== 'function') {
  window.ResizeObserver = class { observe() {} disconnect() {} };
}
window.scrollTo = () => {};
window.requestAnimationFrame = () => 0;
window.cancelAnimationFrame = () => {};
HTMLCanvasElement.prototype.getContext = vi.fn(() => null);

import '../src/core/bootstrapGlobals.js';
import { legacyApi, getState, setState, bindWindowGlobals } from 'virtual:lq-legacy-core';
import {
  CAPTURE_RESPONSE_SCHEMA,
  buildCaptureSystemPrompt,
  normalizeParsedCapture,
} from '../src/ai/capturePrompts.js';
import { recordJournal, commitParsedBatch } from '../src/life/lifeActions.js';
import {
  openBatchConfirmModal,
  toggleBatchNoteJournalKind,
  onBatchJournalDateChange,
  submitBatchConfirm,
} from '../src/ai/batchConfirmModal.js';
import { openCaptureModal, saveCaptureDirectAsJournal } from '../src/ai/captureUi.js';
import { registerPhase2Globals } from '../src/ai/phase2Bridge.js';

function mountBodyDom() {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  const m = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (m) {
    document.body.innerHTML = m[1].replace(/<script[\s\S]*?<\/script>/gi, '');
  }
}

describe('v7.4: AI Voice Diary (Dual-Track, Swap, Append/Overwrite & Offline)', () => {
  beforeEach(() => {
    localStorage.clear();
    mountBodyDom();
    bindWindowGlobals();
    registerPhase2Globals();
    const fresh = legacyApi.createDefaultState();
    fresh.onboarding.skipped = true;
    setState(fresh);
  });

  it('extends CAPTURE_RESPONSE_SCHEMA with journal, vision, and gratitudes using strict OpenAPI 3.0 subset', () => {
    const itemProps = CAPTURE_RESPONSE_SCHEMA.properties.items.items.properties;
    expect(itemProps.kind.enum).toContain('journal');
    expect(itemProps.vision).toEqual({ type: 'STRING', nullable: true });
    expect(itemProps.gratitudes).toEqual({
      type: 'ARRAY',
      items: { type: 'STRING' },
      nullable: true,
    });
    const rawJson = JSON.stringify(CAPTURE_RESPONSE_SCHEMA);
    expect(rawJson).not.toContain('oneOf');
    expect(rawJson).not.toContain('anyOf');
    expect(rawJson).not.toContain('additionalProperties');
  });

  it('builds distinct auto and journal prompts respecting targetDate', () => {
    const st = getState();
    const autoPrompt = buildCaptureSystemPrompt(st, { hint: 'auto' });
    expect(autoPrompt).toContain('每日日記 journal');
    expect(autoPrompt).toContain('輕度順稿');

    const journalPrompt = buildCaptureSystemPrompt(st, {
      hint: 'journal',
      targetDate: '2026-12-28',
    });
    expect(journalPrompt).toContain('專注寫日記模式');
    expect(journalPrompt).toContain('2026-12-28');
    expect(journalPrompt).toContain('不要');
  });

  it('normalizes journal items and enforces journal-only focus guard when hint=journal', () => {
    const st = getState();
    const parsedAuto = normalizeParsedCapture(
      {
        transcript: '今天完成案子很開心，感謝同事幫忙，晚餐吃了牛肉麵 180 元',
        summary: '拆出日記與飲食記帳',
        items: [
          {
            kind: 'journal',
            confidence: 'high',
            estimated: false,
            date: null,
            content: '今天順利完成案子，心情非常踏實。',
            vision: '五年後想帶領一支精悍團隊',
            gratitudes: ['同事幫忙', '同事幫忙', '好天氣', '咖啡', '多餘項目'],
          },
          {
            kind: 'transaction',
            confidence: 'high',
            estimated: false,
            amount: 180,
            category: '餐飲',
            note: '牛肉麵',
          },
        ],
      },
      st,
      { fallbackDate: '2027-01-01', hint: 'auto' }
    );
    expect(parsedAuto.items).toHaveLength(2);
    expect(parsedAuto.items[0].kind).toBe('journal');
    expect(parsedAuto.items[0].date).toBe('2027-01-01');
    expect(parsedAuto.items[0].gratitudes).toEqual(['同事幫忙', '好天氣', '咖啡']);
    expect(parsedAuto.items[0].mergeMode).toBe('append');

    // In focused journal mode, stray meal/transaction cards must be filtered out
    const parsedFocused = normalizeParsedCapture(
      {
        transcript: '今天吃了拉麵很開心',
        summary: '日記',
        items: [
          { kind: 'journal', confidence: 'high', estimated: false, content: '今天吃拉麵很滿足。' },
          { kind: 'transaction', confidence: 'high', estimated: false, amount: 280, category: '餐飲', note: '拉麵' },
        ],
      },
      st,
      { fallbackDate: '2026-12-30', hint: 'journal' }
    );
    expect(parsedFocused.items).toHaveLength(1);
    expect(parsedFocused.items[0].kind).toBe('journal');
    expect(parsedFocused.items[0].date).toBe('2026-12-30');

    // If AI misclassified a focused journal dictation as note, promote it to journal
    const parsedFallback = normalizeParsedCapture(
      {
        transcript: '今天有點累但還是撐完了運動',
        summary: '快記',
        items: [
          { kind: 'note', confidence: 'medium', estimated: false, title: '今日心情', content: '今天有點累但還是撐完了運動' },
        ],
      },
      st,
      { fallbackDate: '2026-12-29', hint: 'journal' }
    );
    expect(parsedFallback.items).toHaveLength(1);
    expect(parsedFallback.items[0].kind).toBe('journal');
    expect(parsedFallback.items[0].date).toBe('2026-12-29');
    expect(parsedFallback.items[0].content).toContain('今日心情');
  });

  it('recordJournal grants exact daily reward once and supports safe append and overwrite without double rewarding', () => {
    const st = getState();
    const date = '2027-01-02';
    const today = legacyApi.getTodayStr();
    const goldBefore = st.game.gold;
    const apBefore = st.game.apEarned || 0;
    const discExpBefore = st.game.discipline.exp;

    expect(recordJournal({
      date,
      content: '早上散步心情很好。',
      vision: '五年內保持健康作息',
      gratitudes: ['晴朗天氣'],
    })).toBe(true);

    expect(st.journals).toHaveLength(1);
    expect(st.journalRewarded[date]).toBe(true);
    expect(st.game.dailyRewardCounts[today].journal).toBe(1);
    expect(st.game.apEarned).toBe(apBefore + 1);
    expect(st.game.gold - goldBefore).toBeGreaterThanOrEqual(50);
    expect(st.game.discipline.exp).toBeGreaterThan(discExpBefore);

    const goldAfterFirst = st.game.gold;
    const apAfterFirst = st.game.apEarned;
    const discExpAfterFirst = st.game.discipline.exp;

    // Second write on same day (append): preserves original, merges gratitude, NO extra reward
    expect(recordJournal({
      date,
      content: '晚上讀了半小時書。',
      gratitudes: ['晴朗天氣', '家人煮的晚餐'],
      mergeMode: 'append',
    })).toBe(true);

    expect(st.journals).toHaveLength(1);
    expect(st.journals[0].content).toBe('早上散步心情很好。\n\n晚上讀了半小時書。');
    expect(st.journals[0].wins).toBe('早上散步心情很好。\n\n晚上讀了半小時書。');
    expect(st.journals[0].vision).toBe('五年內保持健康作息');
    expect(st.journals[0].gratitudes).toEqual(['晴朗天氣', '家人煮的晚餐', '']);
    expect(st.game.gold).toBe(goldAfterFirst);
    expect(st.game.apEarned).toBe(apAfterFirst);
    expect(st.game.discipline.exp).toBe(discExpAfterFirst);

    // Overwrite mode: replaces content but does not wipe vision/gratitudes when left blank
    expect(recordJournal({
      date,
      content: '重新整理後的今日日記。',
      vision: '',
      gratitudes: ['', '', ''],
      mergeMode: 'overwrite',
    })).toBe(true);

    expect(st.journals[0].content).toBe('重新整理後的今日日記。');
    expect(st.journals[0].vision).toBe('五年內保持健康作息');
    expect(st.journals[0].gratitudes).toEqual(['晴朗天氣', '家人煮的晚餐', '']);
    expect(st.game.gold).toBe(goldAfterFirst);
    expect(st.game.apEarned).toBe(apAfterFirst);
  });

  it('supports batch confirm smart details expand, 1-tap note <-> journal swap preserving edits, live date merge toggle, and commit', () => {
    const st = getState();
    const today = legacyApi.getTodayStr();
    const notesBefore = st.notes.length;
    st.journals = [{
      id: 'jr_existing',
      kind: 'daily',
      date: today,
      content: '原本已寫的日記。',
      wins: '原本已寫的日記。',
      vision: '',
      gratitudes: ['', '', ''],
    }];
    st.journalRewarded[today] = true;

    // 1. Note -> Journal swap preserves user edits
    openBatchConfirmModal({
      transcript: '今天其實有點感觸',
      summary: '識別 1 筆',
      items: [{ kind: 'note', confidence: 'high', estimated: false, title: '感觸', content: '原文', tags: ['生活'] }],
    });
    document.getElementById('bc-note-content-0').value = '修改後的日記感觸文字';
    toggleBatchNoteJournalKind(0);

    expect(document.getElementById('bc-journal-content-0').value).toBe('修改後的日記感觸文字');
    expect(document.getElementById('bc-journal-optional-0').hasAttribute('open')).toBe(false);
    expect(document.getElementById('bc-journal-merge-0')).toBeTruthy();

    // Switching date to a day with no diary hides merge selector
    const dateInput = document.getElementById('bc-date-0');
    dateInput.value = '2026-12-01';
    onBatchJournalDateChange(0);
    expect(document.getElementById('bc-journal-merge-0')).toBeNull();

    // Switch back to today -> merge selector returns; submit commits in append mode
    dateInput.value = today;
    onBatchJournalDateChange(0);
    expect(document.getElementById('bc-journal-merge-0')).toBeTruthy();
    submitBatchConfirm();
    expect(st.journals.find((j) => j.date === today).content).toBe('原本已寫的日記。\n\n修改後的日記感觸文字');

    // 2. Journal with gratitude auto-expands details, and can swap -> note cleanly
    openBatchConfirmModal({
      transcript: '感謝朋友',
      summary: '識別 1 筆日記',
      items: [{
        kind: 'journal',
        confidence: 'high',
        estimated: false,
        date: today,
        content: '其實這則只是靈感備忘',
        vision: '',
        gratitudes: ['感謝朋友', '', ''],
      }],
    });
    expect(document.getElementById('bc-journal-optional-0').hasAttribute('open')).toBe(true);
    toggleBatchNoteJournalKind(0);
    expect(document.getElementById('bc-note-content-0').value).toBe('其實這則只是靈感備忘');
    submitBatchConfirm();
    expect(st.notes).toHaveLength(notesBefore + 1);
    expect(st.notes[0].content).toBe('其實這則只是靈感備忘');
  });

  it('commits mixed journal + meal + note batch via commitParsedBatch', () => {
    const res = commitParsedBatch([
      { kind: 'journal', date: '2027-01-01', content: '新年第一天很平靜。', gratitudes: ['睡飽'] },
      { kind: 'note', title: '買電池', content: '記得買 3 號電池', tags: ['待辦'] },
      { kind: 'meal', date: '2027-01-01', type: '午餐', content: '雞腿便當', calories: 650, protein: 35, healthy: false },
    ]);
    expect(res.total).toBe(3);
    expect(res.byKind).toEqual({ journal: 1, note: 1, meal: 1 });
  });

  it('saves offline direct diary from journal capture sheet into selected targetDate', () => {
    openCaptureModal({ mode: 'journal', targetDate: '2026-12-25' });
    expect(document.getElementById('modal-panel').innerHTML).toContain('語音寫日記');
    expect(document.getElementById('modal-panel').innerHTML).toContain('2026-12-25');
    document.getElementById('lq-cap-text').value = '聖誕節補寫的一段回憶。';
    saveCaptureDirectAsJournal();

    const st = getState();
    const saved = st.journals.find((j) => j.date === '2026-12-25');
    expect(saved).toBeTruthy();
    expect(saved.content).toBe('聖誕節補寫的一段回憶。');
    expect(document.getElementById('modal-root').classList.contains('hidden')).toBe(true);
  });

  it('renders dedicated 語音寫日記 button targeting selected date on Review tab', () => {
    legacyApi.switchTab('review');
    legacyApi.selectJournalDate('2026-12-24');
    const html = document.getElementById('main-content').innerHTML;
    expect(html).toContain('語音寫日記');
    expect(html).toContain("mode: 'journal'");
    expect(html).toContain("targetDate: '2026-12-24'");
  });
});

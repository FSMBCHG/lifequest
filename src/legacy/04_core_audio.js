    // =========================================================================
    // 3. WEB AUDIO 8-BIT SFX (Default Muted)
    // =========================================================================
    const _lastSfxTs = {};
    function launchConfetti(opts) {
      if (state.settings.confettiEnabled === false || typeof confetti !== 'function') return;
      try {
        confetti(Object.assign({ particleCount: 70, spread: 70, origin: { y: 0.55 } }, opts || {}));
      } catch (_) {}
    }

    function suspendAudioContextSafe() {
      try {
        if (audioCtx && audioCtx.state === 'running') {
          audioCtx.suspend().catch(function() {});
        }
      } catch (_) {}
    }
    let _offlineVisReady = false;
    function stampHiddenExit() {
      try {
        if (state && state.game && _idbRestoreDone) {
          state.game.lastActiveTs = Date.now();
          localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        }
      } catch (_) {}
    }
    function syncAudioContextVisibility() {
      if (document.hidden) {
        stampHiddenExit();
        suspendAudioContextSafe();
      } else {
        if (state && state.settings && state.settings.soundEnabled && audioCtx && audioCtx.state === 'suspended') {
          try { audioCtx.resume().catch(function() {}); } catch (_) {}
        }
        if (_offlineVisReady && _idbRestoreDone && state && state.game) {
          const awaySec = Math.floor((Date.now() - (state.game.lastActiveTs || Date.now())) / 1000);
          if (awaySec >= 30) {
            const _prevStage = state.game.stage;
            checkOfflineEarnings();
            if (state.game.stage !== _prevStage) { try { spawnMonster(); } catch (_) {} }
            try { updateHUD(); } catch (_) {}
          }
          if (typeof scheduleDisciplineEngineWarning === 'function') {
            setTimeout(() => scheduleDisciplineEngineWarning(false), 450);
          }
        }
      }
    }
    document.addEventListener('visibilitychange', syncAudioContextVisibility);
    window.addEventListener('pagehide', () => { stampHiddenExit(); suspendAudioContextSafe(); });

    let _sfxMaster = null;
    let _sfxBassBus = null;
    let _sfxMasterGain = null;
    let _sfxNoiseBuf = null;
    let _combatBeatIdx = 0;
    let _lastCombatHitMs = 0;
    let _lastCritAccentMs = 0;
    let _killNoteIdx = 0;
    let _previewComboTimers = [];

    function getSfxVolume() {
      const raw = state && state.settings && typeof state.settings.sfxVolume === 'number'
        ? state.settings.sfxVolume
        : 0.65;
      if (!isFinite(raw)) return 0.65;
      return Math.max(0.05, Math.min(1.0, raw));
    }

    function updateSfxMasterVolume(val) {
      const num = Number(val);
      const v = isFinite(num) ? Math.max(0.05, Math.min(1.0, num)) : 0.65;
      if (state && state.settings) state.settings.sfxVolume = v;
      if (_sfxMasterGain && audioCtx) {
        try {
          _sfxMasterGain.gain.setTargetAtTime(v * 0.80, audioCtx.currentTime, 0.015);
        } catch (_) {
          _sfxMasterGain.gain.value = v * 0.80;
        }
      }
      return v;
    }

    function onSfxVolInput(pctVal) {
      const pct = Math.max(10, Math.min(100, Math.round(Number(pctVal) || 65)));
      const lbl = document.getElementById('set-sfx-vol-label');
      if (lbl) lbl.textContent = `${pct}%`;
      updateSfxMasterVolume(pct / 100);
    }

    function makeWarmDriveCurve(drive = 1.8) {
      const n = 1024;
      const curve = new Float32Array(n);
      const denom = Math.tanh(drive) || 1;
      for (let i = 0; i < n; i++) {
        const x = (i * 2) / (n - 1) - 1;
        curve[i] = Math.tanh(x * drive) / denom;
      }
      return curve;
    }

    function ensureSfxGraph() {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') {
        try { audioCtx.resume().catch(function() {}); } catch (_) {}
      }
      if (!_sfxMaster) {
        // Warm Cyber Bass Master Bus: lowshelf warmth -> gentle 2.65 kHz roll-off -> soft compressor -> live master gain
        const warmShelf = audioCtx.createBiquadFilter();
        warmShelf.type = 'lowshelf';
        warmShelf.frequency.value = 135;
        warmShelf.gain.value = 2.2;

        const highCut = audioCtx.createBiquadFilter();
        highCut.type = 'lowpass';
        highCut.frequency.value = 2650;
        highCut.Q.value = 0.6;

        const comp = audioCtx.createDynamicsCompressor();
        comp.threshold.value = -18;
        comp.knee.value = 20;
        comp.ratio.value = 4;
        comp.attack.value = 0.004;
        comp.release.value = 0.15;

        const masterGain = audioCtx.createGain();
        masterGain.gain.value = getSfxVolume() * 0.80;

        warmShelf.connect(highCut);
        highCut.connect(comp);
        comp.connect(masterGain);
        masterGain.connect(audioCtx.destination);

        // Dedicated Warm Saturated Bass Bus (audible punch on phone speakers + deep sub on headphones)
        const shaper = audioCtx.createWaveShaper();
        shaper.curve = makeWarmDriveCurve(1.8);
        shaper.oversample = '2x';

        const bassLp = audioCtx.createBiquadFilter();
        bassLp.type = 'lowpass';
        bassLp.frequency.value = 1450;
        bassLp.Q.value = 0.7;

        shaper.connect(bassLp);
        bassLp.connect(warmShelf);

        _sfxMaster = warmShelf;
        _sfxBassBus = shaper;
        _sfxMasterGain = masterGain;
      }
      if (!_sfxNoiseBuf) {
        const len = Math.floor(audioCtx.sampleRate * 1.5);
        const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        _sfxNoiseBuf = buf;
      }
      return true;
    }

    const AUTO_BATTLE_SFX = {
      slash: 1, crit: 1, kill: 1,
      boss_warn: 1, boss_kill: 1, supernova: 1,
      trial_descend: 1, trial_slam: 1
    };
    const COMBAT_HIT_SFX = { slash: 1, crit: 1, kill: 1 };

    function playSfx(type, opts = {}) {
      const isPreview = !!(opts && opts.preview);
      if (!isPreview) {
        if (!state || !state.settings || !state.settings.soundEnabled || document.hidden) return;
        if (AUTO_BATTLE_SFX[type] && currentTab !== 'battle') return;
        if (type === 'ascend' && opts && opts.fromAuto && currentTab !== 'battle') return;
        if (COMBAT_HIT_SFX[type] && state.settings.combatHitSfxEnabled === false) return;
      }
      const nowMs = Date.now();
      const cooldowns = { slash: 95, crit: 95, kill: 140, tab: 50, equip: 75, node_up: 55, chest: 120 };
      if (!isPreview) {
        if ((type === 'slash' || type === 'crit') && nowMs - _lastCombatHitMs < 88) return;
        if (cooldowns[type] && nowMs - (_lastSfxTs[type] || 0) < cooldowns[type]) return;
        if (cooldowns[type]) _lastSfxTs[type] = nowMs;
      }
      try {
        if (!ensureSfxGraph()) return;
        const t = audioCtx.currentTime;
        const cleanOut = _sfxMaster;
        const bassOut = _sfxBassBus || _sfxMaster;

        // Warm oscillator envelope (safe attack to prevent clicks)
        const tone = (wave, f1, f2, dur, vol, delay = 0, useBassBus = false) => {
          const st = t + delay;
          const o = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          o.type = wave;
          o.frequency.setValueAtTime(Math.max(24, f1), st);
          if (f2 !== f1) o.frequency.exponentialRampToValueAtTime(Math.max(24, f2), st + dur);
          g.gain.setValueAtTime(0.0001, st);
          g.gain.linearRampToValueAtTime(vol, st + Math.min(0.012, dur * 0.2));
          g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
          o.connect(g);
          g.connect(useBassBus ? bassOut : cleanOut);
          o.start(st);
          o.stop(st + dur + 0.03);
        };

        // Warm filtered noise burst (only lowpass / bandpass — zero harsh highpass hiss)
        const noise = (filterType, f1, f2, q, dur, vol, delay = 0, useBassBus = false) => {
          const st = t + delay;
          const src = audioCtx.createBufferSource();
          src.buffer = _sfxNoiseBuf;
          const flt = audioCtx.createBiquadFilter();
          flt.type = filterType === 'highpass' ? 'bandpass' : filterType;
          flt.Q.value = q;
          flt.frequency.setValueAtTime(Math.max(40, f1), st);
          if (f2 !== f1) flt.frequency.exponentialRampToValueAtTime(Math.max(40, f2), st + dur);
          const g = audioCtx.createGain();
          g.gain.setValueAtTime(0.0001, st);
          g.gain.linearRampToValueAtTime(vol, st + Math.min(0.01, dur * 0.18));
          g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
          src.connect(flt);
          flt.connect(g);
          g.connect(useBassBus ? bassOut : cleanOut);
          src.start(st, Math.random() * 0.35, dur + 0.03);
        };

        // 4-Beat Groove & Density Scaling for high-APS comfort
        let durScale = 1.0, volScale = 1.0, beat = 0, groovePitch = 1.0;
        if (type === 'slash' || type === 'crit') {
          const gap = isPreview ? 140 : (nowMs - _lastCombatHitMs);
          if (gap < 160) { durScale = 0.68; volScale = 0.72; }
          else if (gap < 320) { durScale = 0.85; volScale = 0.88; }
          beat = _combatBeatIdx % 4;
          _combatBeatIdx = (_combatBeatIdx + 1) % 4;
          const groove = [0.94, 1.02, 0.97, 1.08];
          groovePitch = groove[beat] * (0.98 + Math.random() * 0.04);
          if (!isPreview) _lastCombatHitMs = nowMs;
        }

        if (type === 'slash') {
          // Soft plasma arc + elastic upper-bass pulse
          noise('bandpass', 920 * groovePitch, 260 * groovePitch, 1.8, 0.075 * durScale, 0.075 * volScale);
          tone('triangle', 148 * groovePitch, 72 * groovePitch, 0.08 * durScale, 0.095 * volScale, 0, true);

        } else if (type === 'crit') {
          const isAccentedCrit = isPreview
            ? !!(opts && opts.forceAccent)
            : (!!(opts && opts.forceAccent) || beat === 0 || (nowMs - _lastCritAccentMs >= 420));
          if (isAccentedCrit) {
            if (!isPreview) _lastCritAccentMs = nowMs;
            // Accented Dual-Layer Warm Cyber Bass Punch (4-beat climax / Boss Rush start)
            tone('triangle', 195 * groovePitch, 78 * groovePitch, 0.145 * durScale, 0.18 * volScale, 0, true);
            tone('sine', 115 * groovePitch, 48, 0.18 * durScale, 0.21 * volScale, 0, true);
            noise('bandpass', 1550 * groovePitch, 320 * groovePitch, 1.5, 0.11 * durScale, 0.105 * volScale, 0.004);
            tone('sine', 440, 330, 0.12 * durScale, 0.045 * volScale, 0.015);
          } else {
            // Soft rhythmic rapid-crit slash (prevents 95% crit fatigue)
            noise('bandpass', 1250 * groovePitch, 340 * groovePitch, 1.7, 0.075 * durScale, 0.085 * volScale);
            tone('sine', 178 * groovePitch, 68 * groovePitch, 0.085 * durScale, 0.115 * volScale, 0, true);
            tone('triangle', 520 * groovePitch, 290 * groovePitch, 0.06 * durScale, 0.035 * volScale, 0.008);
          }

        } else if (type === 'kill') {
          // Warm bubble dissolve + soft pentatonic single shimmer note
          const penta = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
          const note = penta[_killNoteIdx % penta.length];
          _killNoteIdx = (_killNoteIdx + 1) % penta.length;
          tone('sine', 128, 52, 0.13, 0.10, 0, true);
          noise('lowpass', 620, 140, 1.0, 0.12, 0.07);
          tone('sine', note, note * 1.004, 0.16, 0.042, 0.025);

        } else if (type === 'boss_kill') {
          // Reactor suction swell -> Massive Warm Bass Drop -> Triumphant Warm Chord
          noise('bandpass', 260, 1400, 1.6, 0.085, 0.10, 0);
          tone('triangle', 220, 440, 0.085, 0.07, 0);
          tone('sine', 125, 30, 0.50, 0.38, 0.085, true);
          tone('triangle', 190, 58, 0.40, 0.22, 0.085, true);
          noise('lowpass', 1100, 110, 0.9, 0.48, 0.28, 0.085);
          [261.63, 329.63, 392.0, 523.25].forEach((f, i) => {
            tone('triangle', f, f * 1.003, 0.46, 0.085, 0.15 + i * 0.055);
          });

        } else if (type === 'iaido') {
          // Brief energy suction -> Cinematic Warm Sub-Bass Cleave!
          noise('bandpass', 320, 1850, 2.0, 0.075, 0.12, 0);
          tone('triangle', 330, 660, 0.075, 0.075, 0);
          tone('sine', 145, 36, 0.38, 0.36, 0.08, true);
          tone('triangle', 220, 68, 0.28, 0.22, 0.08, true);
          noise('lowpass', 1650, 160, 1.0, 0.30, 0.24, 0.08);
          tone('sine', 220, 218, 0.32, 0.07, 0.095);
          tone('sine', 330, 327, 0.28, 0.055, 0.105);

        } else if (type === 'buff') {
          // Warm turbine charge-up + rounded cyber lock chime
          tone('triangle', 160, 640, 0.26, 0.10, 0, true);
          tone('sine', 320, 960, 0.24, 0.075, 0.03);
          noise('bandpass', 500, 1900, 1.8, 0.22, 0.095);
          tone('sine', 659.25, 659.25, 0.16, 0.085, 0.24);
          tone('sine', 880.0, 880.0, 0.22, 0.095, 0.31);

        } else if (type === 'supernova') {
          // Gravity implosion -> Deep Warm Bass Drop -> Astral hum
          tone('sine', 420, 110, 0.16, 0.12, 0);
          noise('bandpass', 1400, 220, 1.6, 0.16, 0.13, 0);
          tone('sine', 110, 28, 0.64, 0.40, 0.165, true);
          tone('triangle', 180, 52, 0.50, 0.22, 0.165, true);
          noise('lowpass', 1250, 95, 0.85, 0.62, 0.30, 0.165);
          tone('sine', 220, 216, 0.55, 0.065, 0.20);
          tone('sine', 329.63, 326, 0.48, 0.05, 0.23);

        } else if (type === 'boss_warn') {
          // Deep mech bass horn + soft rounded radar double ping
          tone('triangle', 98, 92, 0.42, 0.14, 0, true);
          tone('sine', 147, 138, 0.42, 0.11, 0, true);
          tone('sine', 523.25, 523.25, 0.09, 0.065, 0.04);
          tone('sine', 523.25, 523.25, 0.11, 0.065, 0.19);

        } else if (type === 'trial_descend') {
          // Deep sky-rift low rumble & smooth lowpass air dive
          tone('triangle', 55, 92, 1.08, 0.17, 0, true);
          tone('sine', 82, 128, 1.08, 0.19, 0, true);
          noise('lowpass', 320, 1450, 1.2, 1.05, 0.18, 0.04);

        } else if (type === 'trial_slam') {
          // Colossal warm ground-slam Bass Drop
          tone('sine', 120, 28, 0.64, 0.42, 0, true);
          tone('triangle', 210, 62, 0.46, 0.24, 0, true);
          noise('lowpass', 1100, 95, 0.9, 0.58, 0.32);
          tone('sine', 180, 90, 0.35, 0.09, 0.02);

        } else if (type === 'chest') {
          // Warm magnetic unlock thump + cozy C5-E5-G5-C6 sparkle arpeggio
          tone('triangle', 180, 85, 0.09, 0.13, 0, true);
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            tone(i % 2 === 0 ? 'sine' : 'triangle', f, f * 1.004, 0.22, 0.08, 0.045 + i * 0.052);
          });

        } else if (type === 'node_up') {
          // Dedicated crisp-warm micro-switch confirmation for Artifact / Skill Tree nodes
          tone('triangle', 190, 120, 0.055, 0.095, 0, true);
          tone('sine', 520, 780, 0.08, 0.075, 0.015);

        } else if (type === 'gacha') {
          // Warm latch thump + soft reward arpeggio
          tone('triangle', 180, 85, 0.09, 0.12, 0, true);
          [392.0, 523.25, 659.25, 783.99].forEach((f, i) => {
            tone('triangle', f, f * 1.005, 0.22, 0.095, 0.04 + i * 0.055);
          });

        } else if (type === 'gacha_rare') {
          // Warm SR / SSR fanfare (no harsh hiss or metal screech, all <= 1568 Hz)
          noise('bandpass', 650, 1850, 1.8, 0.24, 0.09);
          [261.63, 329.63, 392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
            tone('triangle', f, f * 1.003, 0.42, 0.10, 0.04 + i * 0.055);
            tone('sine', f * 2, f * 2, 0.30, 0.045, 0.05 + i * 0.055);
          });

        } else if (type === 'equip') {
          // Magnetic armor lock-in thump + gentle confirmation dual chime
          tone('triangle', 210, 82, 0.075, 0.14, 0, true);
          tone('sine', 660, 880, 0.10, 0.075, 0.035);

        } else if (type === 'levelup') {
          // Warm rising upgrade chime (D5->A5->D6)
          tone('triangle', 587.33, 880.0, 0.11, 0.095);
          tone('sine', 880.0, 1174.66, 0.16, 0.095, 0.055);

        } else if (type === 'ascend') {
          // Warm celestial breakthrough chord (D4-A4-D5-F#5)
          noise('bandpass', 600, 1750, 1.8, 0.30, 0.085);
          [293.66, 440.0, 587.33, 739.99].forEach((f, i) => {
            tone('sine', f, f, 0.58, 0.10, i * 0.06);
            tone('triangle', f * 1.5, f * 1.5, 0.38, 0.04, i * 0.06 + 0.02);
          });

        } else if (type === 'prestige') {
          // Warm time-space fold sweep -> bass release -> rebirth chord
          tone('triangle', 140, 520, 0.38, 0.11, 0, true);
          noise('bandpass', 450, 1800, 1.8, 0.38, 0.12);
          tone('sine', 115, 32, 0.52, 0.32, 0.38, true);
          [220.0, 277.18, 329.63, 440.0, 554.37].forEach((f, i) => {
            tone('triangle', f, f, 0.58, 0.09, 0.40 + i * 0.055);
          });

        } else if (type === 'habit') {
          // Cozy rounded check-in triad (G4 -> C5 -> E5)
          tone('sine', 392.0, 392.0, 0.14, 0.10, 0);
          tone('sine', 523.25, 523.25, 0.18, 0.11, 0.065);
          tone('triangle', 659.25, 659.25, 0.26, 0.095, 0.13);

        } else if (type === 'tab') {
          // Ultra-soft subtle cyber micro-switch click
          tone('sine', 680, 380, 0.024, 0.04);
        }
      } catch (_) {}
    }

    function previewSfx(kind) {
      _previewComboTimers.forEach(id => clearTimeout(id));
      _previewComboTimers = [];
      if (kind === 'combo') {
        const seq = [
          { delay: 0, type: 'slash', forceAccent: false },
          { delay: 135, type: 'slash', forceAccent: false },
          { delay: 270, type: 'slash', forceAccent: false },
          { delay: 405, type: 'crit', forceAccent: true }
        ];
        seq.forEach(step => {
          const tid = setTimeout(() => {
            playSfx(step.type, { preview: true, forceAccent: step.forceAccent });
          }, step.delay);
          _previewComboTimers.push(tid);
        });
        return;
      }
      playSfx(kind, { preview: true, forceAccent: kind === 'crit' });
    }

    function syncSoundButtons() {
      const on = !!(state && state.settings && state.settings.soundEnabled);
      document.querySelectorAll('.sfx-toggle-btn').forEach(btn => {
        btn.classList.toggle('text-cyan-300', on);
        btn.classList.toggle('border-cyan-400/55', on);
        btn.classList.toggle('bg-cyan-500/15', on);
        btn.classList.toggle('text-slate-400', !on);
        btn.classList.toggle('border-slate-700/70', !on);
        btn.classList.toggle('bg-slate-800/85', !on);
        btn.innerHTML = on
          ? '<i data-lucide="volume-2" class="w-4 h-4"></i>'
          : '<i data-lucide="volume-x" class="w-4 h-4"></i>';
        btn.title = on ? '沉穩賽博重低音音效已開啟（點擊靜音）' : '目前靜音（點擊開啟沉穩賽博重低音音效）';
      });
      if (typeof lucide !== 'undefined' && lucide.createIcons) {
        try { lucide.createIcons(); } catch (_) {}
      }
    }

    function toggleSound() {
      state.settings.soundEnabled = !state.settings.soundEnabled;
      saveState();
      syncSoundButtons();
      if (state.settings.soundEnabled) playSfx('equip');
      showToast(state.settings.soundEnabled ? '已開啟沉穩賽博重低音音效' : '已切換為靜音模式', 'info');
      renderCurrentView();
    }


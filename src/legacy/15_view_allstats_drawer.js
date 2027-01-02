    function openAllStatsModal() {
      const g = state.game;
      const sb = getSetBonusSummary();
      const s = state.player.stats;

      const aps = getSamuraiAps();
      const slashDmg = getSamuraiSlashDamage();
      const heroDps = getTotalHeroDps();
      const critChance = getCritChance() * 100;
      const critMult = getCritMult();
      const ms = getMilestoneSummary(); const lb = getLifeBuffSummary();
      const dblSlash = Math.min(90, (getArtSum('doubleSlash') + getSkillTreeSum('doubleSlash') + getEquipStatSum('doubleSlash') / 100 + sb.doubleSlash + ms.doubleSlash) * 100);
      const ovfUI = getCombatOverflowSummary();
      const apM = getApIndependentMults();
      const ocTeamMultUI = getArtifactOverdriveTeamMult();
      const totalOcLvUI = getTotalArtifactOverdriveLv();
      const awUI = getArtifactAwakeningSummary();
      const ocMsUI = getArtifactOverdriveMilestones();
      const afxUI = getEquipAffixSummary();
      const bossDmg = (getArtSum('bossDmg') + getSkillTreeSum('bossDmg') + getEquipStatSum('bossDmg') / 100 + sb.bossDmg + ms.bossDmg + getEquipCodexBonusSummary().bossDmg) * 100;
      const skMsModal = getSkillMilestoneFlags();
      const bossSec = 30 + getArtSum('bossTime') + getSkillTreeSum('bossTime') + getEquipStatSum('bossTime') + sb.bossTime + ms.bossTime + getDisciplineBossTimeBonus() + (afxUI.bossTimeAdd || 0);
      const mobHpDown = Math.min(55, (getArtSum('mobHpDown') + getEquipStatSum('mobHpDown') / 100 + sb.mobHpDown + ms.mobHpDown) * 100);
      const stageSkipBase = (getArtSum('stageSkip') + getSkillTreeSum('stageSkip') + getEquipStatSum('stageSkip') / 100 + ms.stageSkip + (skMsModal.l5_lv10 ? 0.15 : 0) + (afxUI.stageSkipAdd || 0)) * 100;
      const wavesNowUI = getWavesPerStage();
      const heroRatePct = (getArtSum('heroRate') + getSkillTreeSum('heroRate') + getEquipStatSum('heroRate') / 100 + sb.heroRate + ms.heroRate) * 100;
      const infSkUI = getOverflowSkillMults();
      const allDmgMultUI = safeMulCap(
        safeMulCap(
          (1 + sb.allDmg + ms.allDmg + getSkillTreeSum('allDmg')) * (sb.allDmgIndepMult || 1) * (1 + getEquipCodexBonusSummary().allDmg) * (1 + getArtSum('allFinalDmg')),
          safeMulCap(apM.apAllFinalDmgMult, infSkUI.infSpDmgMult, 1e80),
          1e160
        ),
        safeMulCap(ocTeamMultUI, awUI.allFinalMult, 1e140),
        1e200
      );
      const allDmgLabelUI = allDmgMultUI >= 100 ? fmtMultCompact(allDmgMultUI) : `+${fmtNum(Math.round((allDmgMultUI - 1) * 100))}%`;
      const resRatePct = Math.round(getSamuraiHeroResonanceRate() * 100);
      const execParts = [];
      if (ms.execute30 > 0) execParts.push(`30%血以下 +${Math.round(ms.execute30 * 100)}%`);
      if (ms.execute40 > 0) execParts.push(`40%血以下 ×${ms.execute40.toFixed(1)}`);
      if (afxUI.executeLowHpBonusMult > 1) execParts.push(`處決異能 ×${afxUI.executeLowHpBonusMult.toFixed(2)}`);
      const execLabel = execParts.length > 0 ? execParts.join(' · ') : '無';
      const iaidoTotalPct = (getArtSum('iaido') + getSkillTreeSum('iaido') + ms.iaidoMult) * 100;
      const iaidoLabelUI = iaidoTotalPct >= 10000 ? fmtMultCompact(1 + iaidoTotalPct / 100) : `+${fmtNum(Math.round(iaidoTotalPct))}%`;
      const flatCdrLabel = `暴擊 -${(ms.critCdrSec || 0).toFixed(1)}s · 擊殺 -${(sb.killCdrSec + ms.killCdrSec).toFixed(1)}s`;

      const goldMult = getGoldMult();
      const agUI = typeof getAstralGachaSummary === 'function' ? getAstralGachaSummary() : null;
      const jpChance = Math.min(1, getArtSum('jackpot') + getSkillTreeSum('jackpot') + getEquipStatSum('jackpot') / 100 + sb.jackpotChance + ms.jackpotChance + (agUI ? agUI.jackpotChanceAdd : 0)) * 100;
      const jpMult = safeMulCap((sb.jackpotMult + ms.jackpotMultAdd) * (skMsModal.l3_lv12 ? 1.5 : 1), safeMulCap(awUI.jackpotMult || 1, safeMulCap(afxUI.jackpotTraitMult || 1, agUI ? agUI.jackpotMult : 1, 1e20), 1e25), 1e30);
      const costDisc = (1 - getCostDiscount()) * 100;
      const discPerksUI = getDisciplinePerks();
      const discOffActiveUI = discPerksUI.offlineCheat && getTodayLifeActionCount() >= 3;
      const offMult = safeMulCap(
        (1 + getArtSum('offline') + getSkillTreeSum('offline') + getEquipStatSum('offline') / 100 + sb.offline) * apM.offlineFinalMult * (discOffActiveUI ? 2.5 : 1.0) * 100,
        safeMulCap(afxUI.offlineFinalMultVal, safeMulCap(awUI.offlineMult || 1, agUI ? agUI.offlineMult : 1, 1e50), 1e60),
        1e120
      );
      const relicMult = safeMulCap(
        safeMulCap(
          1 + getArtSum('relicGain') + getSkillTreeSum('relicGain') + getEquipStatSum('relicGain') / 100 + sb.relicGain + getMilestoneSummary().relicGain + getEquipCodexBonusSummary().relicGain,
          infSkUI.infLooterRelicMult,
          1e60
        ),
        safeMulCap(
          safeMulCap(apM.relicFinalMult * ovfUI.bonusChestToRelicMult, afxUI.relicFinalMultVal, 1e120),
          safeMulCap(awUI.relicMult * ocMsUI.relicMult, safeMulCap(getDisciplineRelicMult(), agUI ? agUI.relicMult : 1, 1e100), 1e120),
          1e140
        ),
        1e180
      );
      const bonusChest = Math.min(100, ovfUI.rawBonusChest * 100);
      const maxMp = getMaxMana();
      const mpRegen = 0.55 * (1 + getArtSum('mana') + getEquipStatSum('mana') / 100 + sb.mana) * (agUI ? agUI.manaMult : 1);
      const cdrPct = Math.min(75, (getArtSum('cdr') + getSkillTreeSum('cdr') + getEquipStatSum('cdr') / 100 + sb.cdr + ms.cdr) * 100);

      const bestLifeUI = getBestOwnedLifeEquipSummary();
      const lifeMult = (1 + bestLifeUI.lifeRewardPct / 100) * bestLifeUI.lifeRewardMult * apM.lifeRewardFinalMult * (agUI ? agUI.lifeRewardMult : 1) * 100;
      const dStateUI = ensureDisciplineState();
      const dTierUI = getDisciplineTierInfo(dStateUI.rank);
      const dDmgMUI = getDisciplineDamageMult(dStateUI.rank);
      const dGoldMUI = getDisciplineGoldMult(dStateUI.rank);
      const dRelicMUI = getDisciplineRelicMult(dStateUI.rank);
      const dPwrEUI = getDisciplinePowerExp(dStateUI.rank);
      const dHeatUI = getDisciplineEngineHeat();
      const dHeatBadgeUI = getEngineHeatBadgeInfo(dHeatUI);
      const dBossMultUI = getDisciplineBossMult();
      const totalStreak = getTotalStreakDays();
      const streakMult = (getStreakDamageMult() - 1) * 100;
      const bountyDbl = Math.min(100, (getEquipStatSum('bountyDoubleChest') / 100 + sb.bountyDoubleChest) * 100);
      const activeSets = getActiveNamedSets();
      const hbAll = getHealthStreakBuffs();
      const resMultUI = getAbyssRiftResonanceMult();
      const resPctRawUI = (resMultUI - 1) * 100;
      const resPctLabelUI = resMultUI >= 100 ? fmtMultCompact(resMultUI) : `+${Math.abs(resPctRawUI - Math.round(resPctRawUI)) < 0.05 ? fmtNum(Math.round(resPctRawUI)) : resPctRawUI.toFixed(1)}%`;
      const tbUI = typeof getTrialBreakerBossMult === 'function' ? getTrialBreakerBossMult() : 1;
      const ovfPartsUI = [];
      if (ovfUI.dblToCloneDmgMult > 1) ovfPartsUI.push(`殘影×${ovfUI.dblToCloneDmgMult.toFixed(2)}`);
      if (ovfUI.critToCritDmgMult > 1) ovfPartsUI.push(`暴傷×${ovfUI.critToCritDmgMult.toFixed(2)}`);
      if (ovfUI.costToGoldMult > 1) ovfPartsUI.push(`金幣×${ovfUI.costToGoldMult.toFixed(2)}`);
      if (ovfUI.cdrToSkillDmgMult > 1) ovfPartsUI.push(`主動技×${ovfUI.cdrToSkillDmgMult.toFixed(2)}`);
      if (ovfUI.mobHpToBossDmgMult > 1) ovfPartsUI.push(`Boss×${ovfUI.mobHpToBossDmgMult.toFixed(2)}`);
      if (ovfUI.bonusChestToRelicMult > 1) ovfPartsUI.push(`聖物×${ovfUI.bonusChestToRelicMult.toFixed(2)}`);
      const boostPartsUI = [];
      if (lb.overloadActive) boostPartsUI.push(`超載${fmtMultCompact(lb.overloadMult)}`);
      if (lb.furyActive) boostPartsUI.push(`狂暴${fmtMultCompact(lb.furyMult)}`);
      if (lb.goldRushActive) boostPartsUI.push(`黃金${fmtMultCompact(lb.goldRushMult)}`);

      const row = (label, val, accent = 'text-white') => `
        <div class="flex items-center justify-between gap-2 py-1.5 px-2.5 rounded-lg bg-obsidian-950/80 border border-slate-800/70 text-xs">
          <span class="text-slate-400 shrink-0">${label}</span>
          <span class="font-mono font-bold ${accent} min-w-0 text-right break-words">${val}</span>
        </div>
      `;

      openModal(`
        <div class="space-y-3.5 max-h-[80vh] overflow-y-auto pr-1">
          <div class="flex items-center justify-between">
            <div>
              <h3 class="text-base font-extrabold text-white flex items-center gap-2"><i data-lucide="bar-chart-3" class="w-4 h-4 text-cyan-400"></i>角色全部數值總表</h3>
              <p class="text-[11px] text-slate-400 mt-0.5">已整合武士、英雄、裝備雙詞條、聖物超頻覺醒、天賦獨立乘區、自律共鳴與連勝</p>
            </div>
            <button onclick="closeModal()" class="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"><i data-lucide="x" class="w-4 h-4"></i></button>
          </div>

          <div class="space-y-1.5">
            <div class="text-[11px] font-bold text-cyan-300 uppercase tracking-wider">戰鬥與輸出</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              ${row('武士斬擊傷害', fmtNum(slashDmg) + (resRatePct > 0 ? `（含英雄 ${resRatePct}%）` : ''), 'text-cyan-300')}
              ${row('武士攻擊速度', `${aps.toFixed(2)} 刀/秒`, 'text-cyan-300')}
              ${row('二段殘影斬', `${dblSlash.toFixed(1)}%${ovfUI.dblToCloneDmgMult > 1 ? ` (獨立×${ovfUI.dblToCloneDmgMult.toFixed(2)})` : ''}`, 'text-cyan-300')}
              ${row('英雄總 DPS', `${fmtNum(heroDps)} / 秒`, 'text-sky-300')}
              ${row('英雄攻速', `+${Math.round(heroRatePct)}%`, 'text-sky-300')}
              ${row('全隊傷害', allDmgLabelUI, 'text-rose-300')}
              ${row('全隊覺醒共鳴', `+${getTotalAscensionCount() * 15}%（${getTotalAscensionCount()} ★）`, 'text-amber-300')}
              ${row('聖物星界超頻共鳴', `${fmtMultCompact(ocTeamMultUI)}（${ocMsUI.awakenedCount}/30 覺醒 · ${totalOcLvUI} 階${ocMsUI.powerExpBonus > 0 ? ' · 高維次方' : ''}）`, 'text-cyan-300')}
              ${row('深淵裂隙共鳴', `${resPctLabelUI}（最高第 ${(g.abyssRift && g.abyssRift.bestTier) || 0} 層 · ✦ ${fmtNum(g.abyssDust || 0)} 星塵）`, 'text-fuchsia-300')}
              ${row('星界超限獨立終傷', `${fmtMultCompact(getEquipOverlimitTeamMult())}（獨立乘區）`, 'text-amber-300')}
              ${(() => {
                const afx = afxUI;
                const parts = [];
                if (afx.allFinalMult > 1.001) parts.push(`全隊${fmtMultCompact(afx.allFinalMult)}`);
                if (afx.samuraiFinalMult > 1.001) parts.push(`武士${fmtMultCompact(afx.samuraiFinalMult)}`);
                if (afx.heroFinalMult > 1.001) parts.push(`英雄${fmtMultCompact(afx.heroFinalMult)}`);
                if (afx.bossFinalMult > 1.001) parts.push(`Boss${fmtMultCompact(afx.bossFinalMult)}`);
                if (afx.critFinalMult > 1.001) parts.push(`暴傷${fmtMultCompact(afx.critFinalMult)}`);
                if (afx.goldFinalMultVal > 1.001) parts.push(`金幣${fmtMultCompact(afx.goldFinalMultVal)}`);
                if (afx.relicFinalMultVal > 1.001) parts.push(`聖物${fmtMultCompact(afx.relicFinalMultVal)}`);
                if (afx.offlineFinalMultVal > 1.001) parts.push(`離線${fmtMultCompact(afx.offlineFinalMultVal)}`);
                return row('雙星界詞條獨立倍率', parts.length > 0 ? parts.join(' · ') : '尚未啟動', 'text-fuchsia-200');
              })()}
              ${row('4 件詞條共鳴／異能', afxUI.resonance ? `${afxUI.resonance.activeLabel}${afxUI.traitLabels.length > 0 ? ` · ${[...new Set(afxUI.traitLabels)].join('、')}` : ''}` : '尚未啟動', 'text-cyan-200')}
              ${row('溢出轉換獨立倍率', ovfPartsUI.length > 0 ? ovfPartsUI.join(' · ') : '尚未溢出', 'text-violet-200')}
              ${row('綜合推估總 DPS', `${fmtNum(getTotalCombinedDps())} / 秒`, 'text-white')}
              ${row('暴擊機率 / 暴擊傷害', `${critChance.toFixed(1)}% · ${fmtMultCompact(critMult)}`, 'text-orange-300')}
              ${row('即時自律爆發', boostPartsUI.length > 0 ? boostPartsUI.join(' · ') + (lb.anyBoostActive ? `（總傷${fmtMultCompact(lb.dmgMult)}）` : '') : '未啟動', 'text-rose-300')}
              ${row('對 Boss 傷害', `${bossDmg >= 10000 ? fmtMultCompact(1 + bossDmg / 100) : `+${fmtNum(Math.round(bossDmg))}%`}${ovfUI.mobHpToBossDmgMult > 1 ? ` (溢出×${ovfUI.mobHpToBossDmgMult.toFixed(2)})` : ''}${dBossMultUI > 1 ? ' (屠王×2)' : ''}${awUI.bossMult > 1 ? ` (覺醒${fmtMultCompact(awUI.bossMult)})` : ''}${tbUI > 1 ? ` (破界${fmtMultCompact(tbUI)})` : ''}`, 'text-rose-300')}
              ${row('Boss 時間', `${Math.round(bossSec)} 秒${getDisciplineBossTimeBonus() > 0 ? ' (含屠王+15s)' : ''}${afxUI.bossTimeAdd > 0 ? ` (粉碎+${afxUI.bossTimeAdd}s)` : ''}`, 'text-rose-300')}
              ${row('破甲削血', `-${mobHpDown.toFixed(1)}%`, 'text-rose-300')}
              ${row('處決傷害', execLabel, 'text-rose-300')}
              ${row('Boss 跳關率', `${stageSkipBase.toFixed(1)}% · 上限 ${getMaxStageSkipCap()} 關${sb.bossSkipChance > 0 ? ` · 套裝${Math.round(sb.bossSkipChance * 100)}%跳+${sb.bossSkipAmt}` : ''}${wavesNowUI < 10 ? ` · 每關 ${wavesNowUI} 波` : ''}`, 'text-rose-300')}
            </div>
          </div>

          <div class="space-y-1.5">
            <div class="text-[11px] font-bold text-amber-300 uppercase tracking-wider">經濟與技能</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              ${row('金幣掉落', fmtMultCompact(goldMult), 'text-amber-300')}
              ${row('暴富金幣', `${jpChance.toFixed(1)}% · ${jpMult >= 100 ? fmtMultCompact(jpMult) : `×${Number(jpMult.toFixed(1))}`}`, 'text-amber-300')}
              ${row('升級折扣', `-${costDisc.toFixed(1)}%`, 'text-amber-300')}
              ${row('離線收益', `${offMult >= 1e5 ? fmtMultCompact(offMult / 100) : `${fmtNum(Math.round(offMult))}%`}${discOffActiveUI ? ' (放置外掛×2.5)' : ''}`, 'text-amber-300')}
              ${row('轉生聖物點', relicMult >= 10 ? fmtMultCompact(relicMult) : `${Math.round(relicMult * 100)}%`, 'text-violet-300')}
              ${(() => {
                const singS = typeof getSingularitySummary === 'function' ? getSingularitySummary() : null;
                if (!singS || !singS.unlocked) return row('星界奇點經濟核心', '第 10,000 關解鎖', 'text-slate-400');
                return row('星界奇點經濟核心', `🪙${fmtNum(singS.cores)} 核 · 總 ${singS.totalCoreLv} 階（聖${fmtMultCompact(singS.relicMult)} · SP${fmtMultCompact(singS.spMult)} · 金${fmtMultCompact(singS.goldMult)} · 套${fmtMultCompact(singS.arbitrageRelicMult)}）`, 'text-amber-200');
              })()}
              ${(() => {
                if (!agUI || !agUI.unlocked) return row('星界秘寶晶片', '100 件裝備全 Lv.10 解鎖', 'text-slate-400');
                const agCoins = ensureAstralGachaState().sparkCoins || 0;
                return row('星界秘寶晶片', `${agUI.ownedCount}/24 · ${agUI.totalStars}★ · 🪙${fmtNum(agCoins)} 幣（金${fmtMultCompact(agUI.goldMult)} · 聖${fmtMultCompact(agUI.relicMult)} · 塵${fmtMultCompact(agUI.dustMult)}）`, 'text-fuchsia-200');
              })()}
              ${row('額外寶箱率', `${bonusChest.toFixed(1)}%` + (ovfUI.bonusChestOver > 0 ? ` (溢出 +${(ovfUI.bonusChestOver * 100).toFixed(1)}%→聖物×${ovfUI.bonusChestToRelicMult.toFixed(2)})` : (bonusChest >= 100 ? ' (上限，保底+1)' : '')), 'text-violet-300')}
              ${row('魔力上限／回魔', `${fmtNum(maxMp)} MP · ${mpRegen >= 1000 ? fmtNum(mpRegen) : mpRegen.toFixed(2)}/秒`, 'text-violet-300')}
              ${row('技能冷卻', `-${cdrPct.toFixed(1)}%`, 'text-violet-300')}
              ${row('暴擊／擊殺縮冷卻', flatCdrLabel, 'text-violet-300')}
              ${row('居合必殺倍率', `${iaidoLabelUI}${ovfUI.cdrToSkillDmgMult > 1 ? ` (溢出×${ovfUI.cdrToSkillDmgMult.toFixed(2)})` : ''}${awUI.iaidoMult > 1 ? ` (覺醒×${awUI.iaidoMult.toFixed(1)})` : ''}`, 'text-violet-300')}
            </div>
          </div>

          <div class="space-y-1.5">
            <div class="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">自律連動與 AP 獨立乘區</div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              ${row('自律共鳴等級', `Lv.${dStateUI.rank}【${dTierUI.name}】 · ${dHeatBadgeUI.text}`, 'text-emerald-300')}
              ${row('雙引擎膨脹倍率', `傷${fmtMultCompact(dDmgMUI)} · ^${dPwrEUI.toFixed(2)} · 金${fmtMultCompact(dGoldMUI)} · 聖${fmtMultCompact(dRelicMUI)}`, 'text-fuchsia-300')}
              ${row('生活獎勵倍率', `${lifeMult >= 10000 ? fmtMultCompact(lifeMult / 100) : `${fmtNum(Math.round(lifeMult))}%`}（生活副槽自動生效）`, 'text-emerald-300')}
              ${row('四大自律連勝總天數', `${hbAll.waterDays + hbAll.dietDays + hbAll.workoutDays + hbAll.journalDays} 天（連勝獨立 ${fmtMultCompact(apM.streakFinalMult)}${hbAll.domainMult > 1 ? ' · 領域×1.5' : ''}）`, 'text-cyan-300')}
              ${row('AP 獨立戰鬥／轉生乘區', `終傷${fmtMultCompact(apM.apAllFinalDmgMult)} · 聖物${fmtMultCompact(apM.apRelicFinalMult)} · SP${fmtMultCompact(apM.prestigeSpFinalMult)}`, 'text-emerald-200')}
              ${row('AP 獨立資源乘區', `金幣${fmtMultCompact(apM.goldFinalMult)} · 星塵${fmtMultCompact(apM.abyssDustFinalMult)} · 離線${fmtMultCompact(apM.offlineFinalMult)}`, 'text-emerald-200')}
            </div>
          </div>

          <div class="space-y-1.5">
            <div class="text-[11px] font-bold text-purple-300 uppercase tracking-wider">啟動中戰鬥套裝特效</div>
            ${activeSets.length === 0
              ? `<div class="text-xs text-slate-500 px-2">目前尚未啟動任何 2 件或 4 件戰鬥套裝特效</div>`
              : activeSets.map(a => `
                  <div class="p-2.5 rounded-xl bg-obsidian-950/85 border ${TIER_INFO[a.set.tier].cls} text-xs space-y-0.5">
                    <div class="font-bold text-white">【${esc(a.set.name)}】${a.set.tier} 級 (${a.count}/4 件)</div>
                    <div class="text-slate-200 text-[11px]"><span class="text-slate-400">2件：</span>${colorizeStatText(a.set.desc2)}</div>
                    ${a.pc4 ? `<div class="text-slate-200 text-[11px]"><span class="text-slate-400">4件：</span>${colorizeStatText(a.set.desc4)}</div>` : ''}
                  </div>
                `).join('')}
          </div>

          <div class="space-y-1.5">
            <div class="text-[11px] font-bold text-emerald-300 uppercase tracking-wider">🌿 生活副槽自動生效光環（永久疊加）</div>
            ${bestLifeUI.activeLifeSets.length === 0
              ? `<div class="text-xs text-slate-500 px-2">尚未啟動生活套裝光環（副槽已自動掛載 ${bestLifeUI.mountedCount}/4 格）</div>`
              : bestLifeUI.activeLifeSets.map(a => `
                  <div class="p-2.5 rounded-xl bg-emerald-950/25 border border-emerald-500/40 text-xs space-y-0.5">
                    <div class="font-bold text-emerald-200 flex items-center gap-1.5">
                      <span class="px-1.5 py-0.5 rounded text-[10px] ${TIER_INFO[a.set.tier].badge}">${a.set.tier}</span>
                      <span>【${esc(a.set.name)}】${a.count}/4 件</span>
                      <span class="text-[10px] text-emerald-400 font-semibold">· 自動生效</span>
                    </div>
                    <div class="text-slate-200 text-[11px]"><span class="text-slate-400">2件：</span>${colorizeStatText(a.set.desc2)}</div>
                    ${a.pc4 ? `<div class="text-slate-200 text-[11px]"><span class="text-slate-400">4件：</span>${colorizeStatText(a.set.desc4)}</div>` : ''}
                  </div>
                `).join('')}
          </div>
        </div>
      `);
    }

    function renderBattleView(root) {
      const g = state.game;
      const boss = isBossWave();
      root.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          <!-- Left: Auto-Battle Cyberpunk Arena -->
          <div class="md:col-span-6 lg:col-span-6 space-y-3 md:sticky md:top-20">
            <div class="glass-card rounded-2xl overflow-hidden">
              <div class="px-3.5 py-2.5 bg-obsidian-950/90 border-b border-slate-800 flex items-center justify-between gap-2">
                <div>
                  <div class="text-xs font-extrabold text-amber-300" id="battle-stage-label">第 ${g.stage} 關 · 最高 ${g.maxStage} 關</div>
                  <div class="text-[11px] text-slate-400" id="battle-wave-label">自動討伐進行中...</div>
                </div>
                <div class="flex items-center gap-1.5 flex-wrap justify-end">
                  ${g.bossFailed ? `<button onclick="retryBoss()" class="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold">重戰 Boss</button>` : ''}
                  ${g.stage >= 100 ? `<button onclick="openPrestigeConfirm()" class="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-obsidian-950 text-xs font-extrabold">轉生</button>` : `<span class="px-2 py-1 rounded-lg bg-slate-800/90 text-[10px] text-slate-400">100關解鎖轉生</span>`}
                  <button id="btn-boss-rush" onclick="openBossRushModal()" class="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/40 text-rose-300 text-[11px] font-bold" title="每週 60 秒極限 Boss Rush">
                    <i data-lucide="flame" class="w-3.5 h-3.5"></i>
                    <span>試煉</span>
                  </button>
                  <button id="btn-abyss-rift" onclick="openAbyssRiftModal()" class="flex items-center gap-1 px-2 py-1.5 rounded-lg ${(g.maxStage || 1) >= 1000 ? 'bg-fuchsia-500/15 hover:bg-fuchsia-500/25 border border-fuchsia-400/40 text-fuchsia-300' : 'lq-locked bg-slate-800/80 border border-slate-700 text-slate-400'} text-[11px] font-bold" title="${(g.maxStage || 1) >= 1000 ? '每日深淵裂隙異變討伐' : '最高關卡達第 1,000 關解鎖'}">
                    <i data-lucide="${(g.maxStage || 1) >= 1000 ? 'orbit' : 'lock'}" class="w-3.5 h-3.5"></i>
                    <span>裂隙</span>
                  </button>
                  <button id="btn-singularity-vault" onclick="openSingularityVaultModal()" class="flex items-center gap-1 px-2 py-1.5 rounded-lg ${(g.maxStage || 1) >= 10000 ? 'bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 hover:from-amber-500/30 hover:to-fuchsia-500/30 border border-amber-400/50 text-amber-200' : 'lq-locked bg-slate-800/80 border border-slate-700 text-slate-400'} text-[11px] font-bold" title="${(g.maxStage || 1) >= 10000 ? '星界奇點殿堂（萬關純經濟反哺）' : '最高關卡達第 10,000 關解鎖'}">
                    <i data-lucide="${(g.maxStage || 1) >= 10000 ? 'atom' : 'lock'}" class="w-3.5 h-3.5"></i>
                    <span>奇點</span>
                  </button>
                  <button onclick="openAllStatsModal()" class="flex items-center gap-1 px-2 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-[11px] font-bold" title="查看全部總數值">
                    <i data-lucide="bar-chart-3" class="w-3.5 h-3.5"></i>
                    <span>總數值</span>
                  </button>

                </div>
              </div>

              <div class="px-3.5 py-2 bg-obsidian-900/90">
                <div class="flex justify-between text-[11px] font-semibold mb-1">
                  <span id="battle-hp-label" class="${boss ? 'text-rose-400' : 'text-slate-300'}">${boss ? 'BOSS 血量' : '怪物血量'}</span>
                  <span id="battle-hp-text" class="font-mono text-slate-200">${fmtNum(Math.max(0, monsterHp))} / ${fmtNum(monsterMaxHp)} HP</span>
                </div>
                <div class="w-full h-3 rounded-full bg-slate-800 overflow-hidden">
                  <div id="battle-hp-bar" class="h-full ${boss ? 'boss-bar-fill' : 'hp-bar-fill'} rounded-full" style="width:100%"></div>
                </div>
                ${g.bossFailed ? `<div id="battle-stuck-bar" class="mt-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-[11px] text-emerald-300 text-center font-medium space-y-1.5">${renderBattleStuckBarHtml()}</div>` : ''}
                ${window._bossRushActive ? `
                  <div class="mt-2 pt-2 border-t border-rose-500/30 space-y-1.5">
                    <div class="flex items-center justify-between gap-2 text-[10px]">
                      <span id="br-arena-dmg-label" class="font-mono font-extrabold text-amber-300">總傷害 ${fmtNum(window._bossRushDamage || 0)}</span>
                      <button onclick="finishBossRush()" class="px-2 py-0.5 rounded-md bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/50 text-rose-200 font-bold transition">提前結算</button>
                    </div>
                    <div id="br-arena-segs" class="grid grid-cols-5 gap-1">
                      ${BOSS_RUSH_TIERS.map(t => `<div class="h-1.5 rounded-full ${(window._bossRushDamage || 0) >= t.dmg ? 'shadow-[0_0_8px_rgba(251,191,36,0.75)]' : 'bg-slate-800'}" style="${(window._bossRushDamage || 0) >= t.dmg ? `background:${t.color}` : ''}"></div>`).join('')}
                    </div>
                  </div>
                ` : ''}
                ${window._abyssRiftActive ? `
                  <div class="mt-2 pt-2 border-t border-fuchsia-500/30 flex items-center justify-between gap-2 text-[10px]">
                    <span id="rift-arena-prog-label" class="font-mono font-extrabold text-fuchsia-300">進度 ${Math.min(100, ((window._abyssRiftDamage || 0) / Math.max(1, window._abyssRiftTargetHp || 1)) * 100).toFixed(1)}% · 剩餘 ${(window._abyssRiftRemain || 0).toFixed(1)}s</span>
                    <button onclick="finishAbyssRift(false)" class="px-2 py-0.5 rounded-md bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/50 text-fuchsia-200 font-bold transition">退出裂隙</button>
                  </div>
                ` : ''}
              </div>

              <!-- Pure Auto-Battle Pixel Canvas (No manual tapping!) -->
              <div id="battle-canvas-wrap" class="relative w-full h-60 sm:h-72 bg-obsidian-950 select-none transition-shadow duration-300">
                <canvas id="battle-canvas" class="pixel-canvas w-full h-full block"></canvas>
                <div id="battle-buff-badges" class="absolute top-2 left-2.5 right-2.5 pointer-events-none flex items-center gap-1.5 flex-wrap"></div>
                <div id="battle-active-set-badges" class="absolute bottom-2 left-3 pointer-events-none flex items-center gap-1.5 flex-wrap">
                  ${getActiveNamedSets().map(a => `<span class="px-2 py-0.5 rounded bg-black/65 border border-slate-700/70 text-[10px] font-bold" style="color:${TIER_INFO[a.set.tier].color}">【${esc(a.set.name)}】${a.count}件</span>`).join('')}
                </div>
                <div id="battle-squad-badge" class="absolute bottom-2 right-3 pointer-events-none flex items-center gap-1.5"></div>
              </div>

              <!-- Active Skills + MP Bar (High-Frequency Controls Directly Under Arena) + Compact Tactical Stats -->
              <div class="px-3 py-2.5 bg-obsidian-900/95 border-t border-slate-800 space-y-2">
                <div>
                  <div class="flex justify-between text-[10px] text-sky-300 mb-1">
                    <span id="battle-mp-text">MP ${Math.floor(g.mana)} / ${getMaxMana()}</span>
                    ${infoTipBtn('battle_mp')}
                  </div>
                  <div class="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div id="battle-mp-bar" class="h-full bg-cyan-400 rounded-full" style="width:${Math.min(100, (g.mana / getMaxMana()) * 100)}%"></div>
                  </div>
                </div>

                <div class="grid grid-cols-3 gap-1.5 sm:gap-2">
                  <button id="skill-btn-iaido" onclick="castActiveSkill('iaido')" class="p-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-left transition">
                    <div class="flex items-center gap-1 text-cyan-300 font-bold text-xs"><i data-lucide="zap" class="w-3.5 h-3.5 shrink-0"></i><span class="truncate">居合必殺</span></div>
                    <div class="text-[10px] text-slate-400 mt-0.5 truncate">60× 斬擊爆發</div>
                    <div id="skill-cd-iaido" class="text-[10px] text-sky-300 font-semibold mt-0.5">18 MP</div>
                  </button>
                  <button id="skill-btn-overclock" onclick="castActiveSkill('overclock')" class="p-2 rounded-xl border text-left transition ${g.maxStage >= 20 ? 'bg-rose-500/15 hover:bg-rose-500/25 border-rose-500/35' : 'bg-slate-900/60 border-slate-800 opacity-55'}">
                    <div class="flex items-center gap-1 text-rose-300 font-bold text-xs"><i data-lucide="wind" class="w-3.5 h-3.5 shrink-0"></i><span class="truncate">超頻疾風</span></div>
                    <div class="text-[10px] text-slate-400 mt-0.5 truncate">英雄3.5× / 武士+35%</div>
                    <div id="skill-cd-overclock" class="text-[10px] text-sky-300 font-semibold mt-0.5">${g.maxStage >= 20 ? '25 MP' : '第 20 關解鎖'}</div>
                  </button>
                  <button id="skill-btn-hacker" onclick="castActiveSkill('hacker')" class="p-2 rounded-xl border text-left transition ${g.maxStage >= 50 ? 'bg-amber-500/15 hover:bg-amber-500/25 border-amber-500/35' : 'bg-slate-900/60 border-slate-800 opacity-55'}">
                    <div class="flex items-center gap-1 text-amber-300 font-bold text-xs"><i data-lucide="coins" class="w-3.5 h-3.5 shrink-0"></i><span class="truncate">黃金駭客</span></div>
                    <div class="text-[10px] text-slate-400 mt-0.5 truncate">金幣 5× 掉落</div>
                    <div id="skill-cd-hacker" class="text-[10px] text-sky-300 font-semibold mt-0.5">${g.maxStage >= 50 ? '22 MP' : '第 50 關解鎖'}</div>
                  </button>
                </div>

                <!-- Persistent 3-Role Combat Loadout Quick Switcher -->
                <div id="battle-preset-bar" class="grid grid-cols-3 gap-1.5">${renderBattlePresetBarHtml()}</div>

                <!-- Compact Dual DPS + 4-Cell Tactical Strip -->
                <div class="rounded-xl bg-obsidian-950/90 border border-slate-800/90 overflow-hidden">
                  <div class="grid grid-cols-2 divide-x divide-slate-800/80 border-b border-slate-800/80">
                    <div class="px-2.5 py-1.5 flex items-center justify-between gap-1.5 bg-cyan-500/5 min-w-0">
                      <span class="text-[10px] font-bold text-cyan-200/90 shrink-0">武士 DPS</span>
                      <span id="battle-stat-samurai-dps" class="text-xs sm:text-sm font-extrabold text-cyan-300 font-mono truncate">${fmtNum(getSamuraiSlashDamage() * getSamuraiAps())}</span>
                    </div>
                    <div class="px-2.5 py-1.5 flex items-center justify-between gap-1.5 bg-purple-500/5 min-w-0">
                      <span class="text-[10px] font-bold text-purple-200/90 shrink-0">英雄 DPS</span>
                      <span id="battle-stat-hero-dps" class="text-xs sm:text-sm font-extrabold text-purple-300 font-mono truncate">${fmtNum(getTotalHeroDps())}</span>
                    </div>
                  </div>
                  <div class="grid grid-cols-4 divide-x divide-slate-800/80 text-center py-1">
                    <div class="px-1 min-w-0">
                      <div class="text-[9px] text-slate-400">攻速</div>
                      <div id="battle-stat-aps" class="text-[11px] font-extrabold text-teal-300 font-mono truncate">${getSamuraiAps().toFixed(2)}</div>
                    </div>
                    <div class="px-1 min-w-0">
                      <div class="text-[9px] text-slate-400">暴率</div>
                      <div id="battle-stat-crit-chance" class="text-[11px] font-extrabold text-orange-300 font-mono truncate">${Math.round(getCritChance()*100)}%</div>
                    </div>
                    <div class="px-1 min-w-0">
                      <div class="text-[9px] text-slate-400">暴傷</div>
                      <div id="battle-stat-crit-mult" class="text-[11px] font-extrabold text-rose-300 font-mono truncate">${fmtMultCompact(getCritMult())}</div>
                    </div>
                    <div class="px-1 min-w-0">
                      <div class="text-[9px] text-slate-400">金幣</div>
                      <div id="battle-stat-gold" class="text-[11px] font-extrabold text-amber-300 font-mono truncate">${fmtMultCompact(getGoldMult())}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right: 5-Tab Progression Drawer -->
          <div class="md:col-span-6 lg:col-span-6 space-y-3">
            <div class="grid grid-cols-5 gap-1 p-1 rounded-xl bg-obsidian-900 border border-slate-800 overflow-visible">
              <button data-sub="heroes" onclick="setBattleDrawer('heroes')" class="bd-tab flex-1 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition ${battleDrawerTab === 'heroes' ? 'bg-indigo-600 text-white' : 'text-slate-400'}">武士英雄</button>
              <button data-sub="equip" onclick="setBattleDrawer('equip')" class="bd-tab flex-1 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition ${battleDrawerTab === 'equip' ? 'bg-indigo-600 text-white' : 'text-slate-400'}">裝備</button>
              <button data-sub="artifacts" onclick="setBattleDrawer('artifacts')" class="bd-tab flex-1 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition ${battleDrawerTab === 'artifacts' ? 'bg-indigo-600 text-white' : 'text-slate-400'}">${g.prestiges >= 1 ? '聖物' : '🔒聖物'}</button>
              <button data-sub="skills" onclick="setBattleDrawer('skills')" class="bd-tab flex-1 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition ${battleDrawerTab === 'skills' ? 'bg-indigo-600 text-white' : 'text-slate-400'}">天賦</button>
              <button data-sub="bounty" onclick="setBattleDrawer('bounty')" class="bd-tab flex-1 py-2 rounded-lg text-[11px] sm:text-xs font-semibold transition ${battleDrawerTab === 'bounty' ? 'bg-indigo-600 text-white' : 'text-slate-400'}">BUFF 來源</button>
            </div>
            <div id="battle-drawer-content" class="space-y-3"></div>
          </div>
        </div>
      `;

      renderBattleDrawer();
      updateBattleHudLive(true);
      if (!animFrameId) animFrameId = requestAnimationFrame(renderBattleLoop);
    }

    function drawThumbCyberFrame(ctx, S, color, accent, isAscended) {
      // Deep studio metallic base
      const bg = ctx.createRadialGradient(S * 0.5, S * 0.44, S * 0.04, S * 0.5, S * 0.5, S * 0.78);
      bg.addColorStop(0, isAscended ? 'rgba(251,191,36,0.34)' : `${color}44`);
      bg.addColorStop(0.52, '#0B1222');
      bg.addColorStop(1, '#03060E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, S, S);

      // Soft volumetric studio bloom (zero shadowBlur)
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const bloom = ctx.createRadialGradient(S * 0.5, S * 0.48, 0, S * 0.5, S * 0.48, S * 0.46);
      bloom.addColorStop(0, isAscended ? 'rgba(254,240,138,0.28)' : `${accent}30`);
      bloom.addColorStop(0.55, isAscended ? 'rgba(245,158,11,0.12)' : `${color}14`);
      bloom.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, S, S);

      // Subtle diagonal metallic studio sheen
      const sheen = ctx.createLinearGradient(0, 0, S, S);
      sheen.addColorStop(0, 'rgba(255,255,255,0.08)');
      sheen.addColorStop(0.35, 'rgba(255,255,255,0.0)');
      sheen.addColorStop(0.7, 'rgba(255,255,255,0.0)');
      sheen.addColorStop(1, isAscended ? 'rgba(251,191,36,0.14)' : `${color}18`);
      ctx.fillStyle = sheen;
      ctx.fillRect(0, 0, S, S);

      // Subtle cyber scanlines & micro-ring
      ctx.fillStyle = 'rgba(255,255,255,0.025)';
      for (let y = 3; y < S; y += 5) ctx.fillRect(0, y, S, 1);

      ctx.strokeStyle = isAscended ? 'rgba(251,191,36,0.42)' : `${color}3A`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(S * 0.5, S * 0.5, S * 0.41, 0, Math.PI * 2);
      ctx.stroke();

      if (isAscended) {
        // Golden soft aura burst & 4-point star sparkles
        ctx.strokeStyle = 'rgba(254,240,138,0.5)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(S * 0.5, S * 0.5, S * 0.35, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();

      // Inner metallic bevel rim
      ctx.strokeStyle = isAscended ? 'rgba(251,191,36,0.35)' : 'rgba(148,163,184,0.22)';
      ctx.lineWidth = 1;
      ctx.strokeRect(1.5, 1.5, S - 3, S - 3);

      // Crisp HUD corner brackets
      const bc = isAscended ? '#FBBF24' : accent;
      const len = 9, pad = 3.5;
      ctx.strokeStyle = bc;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pad, pad + len); ctx.lineTo(pad, pad); ctx.lineTo(pad + len, pad);
      ctx.moveTo(S - pad - len, pad); ctx.lineTo(S - pad, pad); ctx.lineTo(S - pad, pad + len);
      ctx.moveTo(pad, S - pad - len); ctx.lineTo(pad, S - pad); ctx.lineTo(pad + len, S - pad);
      ctx.moveTo(S - pad - len, S - pad); ctx.lineTo(S - pad, S - pad); ctx.lineTo(S - pad, S - pad - len);
      ctx.stroke();
    }

    function drawThumbSoftGlow(ctx, x, y, r, rgbaInner, rgbaMid) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgbaInner);
      g.addColorStop(0.5, rgbaMid || 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function drawSamuraiPortraitIcon(ctx, S) {
      // Sync accent to equipped weapon tier if available
      let bladeCol = '#22D3EE', bladeCore = '#ECFEFF', rimCol = '#06B6D4';
      try {
        const eq = state && state.game && state.game.equipped;
        const wItem = eq && eq.weapon && typeof EQUIPMENT_CATALOG !== 'undefined' ? EQUIPMENT_CATALOG.find(x => x.id === eq.weapon) : null;
        if (wItem && wItem.tier === 'SSR') { bladeCol = '#FBBF24'; bladeCore = '#FEF9C3'; rimCol = '#F59E0B'; }
        else if (wItem && wItem.tier === 'SR') { bladeCol = '#E879F9'; bladeCore = '#FAE8FF'; rimCol = '#C026D3'; }
        else if (wItem && wItem.tier === 'S') { bladeCol = '#38BDF8'; bladeCore = '#E0F2FE'; rimCol = '#0284C7'; }
      } catch (_) {}

      drawThumbCyberFrame(ctx, S, rimCol, bladeCol, false);

      // Diagonal unsheathed plasma katana behind shoulder
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `${bladeCol}66`;
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(11, 61); ctx.quadraticCurveTo(38, 35, 62, 11); ctx.stroke();
      ctx.restore();

      ctx.save();
      // Steel blade body + bright plasma edge
      const bGrad = ctx.createLinearGradient(12, 60, 62, 11);
      bGrad.addColorStop(0, '#64748B');
      bGrad.addColorStop(0.5, '#E2E8F0');
      bGrad.addColorStop(1, '#FFFFFF');
      ctx.strokeStyle = bGrad;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(13, 59); ctx.quadraticCurveTo(38, 35, 61, 12); ctx.stroke();

      ctx.strokeStyle = bladeCore;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(15, 57); ctx.quadraticCurveTo(39, 34, 62, 11); ctx.stroke();

      // Golden tsuba guard
      ctx.strokeStyle = '#FBBF24';
      ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(15, 51); ctx.lineTo(22, 58); ctx.stroke();
      ctx.restore();

      // Layered O-sode metallic shoulders & torso silhouette
      const armorGrad = ctx.createLinearGradient(16, 46, 56, 68);
      armorGrad.addColorStop(0, '#334155');
      armorGrad.addColorStop(0.5, '#1E293B');
      armorGrad.addColorStop(1, '#0F172A');
      ctx.fillStyle = armorGrad;
      ctx.beginPath();
      ctx.moveTo(14, 67);
      ctx.lineTo(19, 49);
      ctx.lineTo(36, 45);
      ctx.lineTo(53, 49);
      ctx.lineTo(58, 67);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `${bladeCol}88`;
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Shoulder trim lines
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(19, 55); ctx.lineTo(28, 52);
      ctx.moveTo(53, 55); ctx.lineTo(44, 52);
      ctx.stroke();

      // Face / Menpo armored mask
      const headGrad = ctx.createLinearGradient(25, 31, 47, 50);
      headGrad.addColorStop(0, '#1E293B');
      headGrad.addColorStop(1, '#090E1A');
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.moveTo(25, 34);
      ctx.lineTo(47, 34);
      ctx.lineTo(45, 46);
      ctx.lineTo(36, 51);
      ctx.lineTo(27, 46);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Glowing cyber visor slit + soft bloom
      drawThumbSoftGlow(ctx, 36, 38.5, 13, `${bladeCol}88`, `${bladeCol}22`);
      ctx.fillStyle = bladeCore;
      ctx.beginPath();
      ctx.moveTo(26.5, 37.5);
      ctx.lineTo(36, 39.2);
      ctx.lineTo(45.5, 37.5);
      ctx.lineTo(44.2, 40.2);
      ctx.lineTo(36, 41.4);
      ctx.lineTo(27.8, 40.2);
      ctx.closePath();
      ctx.fill();

      // Menpo jaw plate accent
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(30, 44.5); ctx.lineTo(36, 47); ctx.lineTo(42, 44.5);
      ctx.stroke();

      // Iconic Curved Concave Cyber Ronin Kasa (Hat)
      const kasaGrad = ctx.createLinearGradient(10, 18, 62, 36);
      kasaGrad.addColorStop(0, '#475569');
      kasaGrad.addColorStop(0.35, '#94A3B8');
      kasaGrad.addColorStop(0.55, '#1E293B');
      kasaGrad.addColorStop(0.85, '#334155');
      kasaGrad.addColorStop(1, '#0F172A');
      ctx.fillStyle = kasaGrad;
      ctx.beginPath();
      ctx.moveTo(7, 34.5);
      ctx.quadraticCurveTo(22, 29, 36, 17);
      ctx.quadraticCurveTo(50, 29, 65, 34.5);
      ctx.quadraticCurveTo(36, 38.5, 7, 34.5);
      ctx.closePath();
      ctx.fill();

      // Kasa metallic ribs & luminous rim
      ctx.strokeStyle = 'rgba(226,232,240,0.45)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(36, 17.5); ctx.lineTo(20, 34.5);
      ctx.moveTo(36, 17.5); ctx.lineTo(36, 36);
      ctx.moveTo(36, 17.5); ctx.lineTo(52, 34.5);
      ctx.stroke();

      ctx.strokeStyle = bladeCol;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(7.5, 34.5);
      ctx.quadraticCurveTo(36, 38.5, 64.5, 34.5);
      ctx.stroke();

      // Golden Crescent Maedate Crest
      drawThumbSoftGlow(ctx, 36, 20, 9, 'rgba(251,191,36,0.55)', 'rgba(245,158,11,0.12)');
      const goldGrad = ctx.createLinearGradient(28, 12, 44, 24);
      goldGrad.addColorStop(0, '#FEF08A');
      goldGrad.addColorStop(0.5, '#FBBF24');
      goldGrad.addColorStop(1, '#B45309');
      ctx.fillStyle = goldGrad;
      ctx.beginPath();
      ctx.moveTo(27.5, 14.5);
      ctx.quadraticCurveTo(36, 26.5, 44.5, 14.5);
      ctx.quadraticCurveTo(36, 21.5, 27.5, 14.5);
      ctx.closePath();
      ctx.fill();
    }

    function drawHeroPortraitIcon(ctx, S, hr, asc) {
      const col = hr.color || '#A855F7';
      const acc = hr.weapon || '#22D3EE';
      const cx = S * 0.5, cy = S * 0.5;
      drawThumbCyberFrame(ctx, S, col, acc, asc > 0);

      const steelGrad = (x0, y0, x1, y1) => {
        const g = ctx.createLinearGradient(x0, y0, x1, y1);
        g.addColorStop(0, '#E2E8F0');
        g.addColorStop(0.45, '#64748B');
        g.addColorStop(1, '#1E293B');
        return g;
      };

      ctx.save();
      switch (hr.id) {
        case 'h_01': {
          // 見習機忍：四刃精鋼手裏劍 + 電漿刃緣
          drawThumbSoftGlow(ctx, cx, cy, 24, `${acc}70`, `${col}20`);
          ctx.translate(cx, cy);
          ctx.rotate(-0.22);
          for (let i = 0; i < 4; i++) {
            ctx.save();
            ctx.rotate((Math.PI / 2) * i);
            ctx.fillStyle = steelGrad(-6, -24, 6, 0);
            ctx.beginPath();
            ctx.moveTo(0, -25);
            ctx.lineTo(7, -9);
            ctx.lineTo(0, -5);
            ctx.lineTo(-4.5, -10);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = acc;
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(0, -25); ctx.lineTo(7, -9); ctx.stroke();
            ctx.restore();
          }
          ctx.fillStyle = '#0F172A';
          ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = '#ECFEFF';
          ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'h_02': {
          // 霓虹遊俠：複合電漿長弓 + 充能光箭
          drawThumbSoftGlow(ctx, cx + 4, cy, 24, `${col}70`, `${acc}20`);
          // Bowstring
          ctx.strokeStyle = 'rgba(209,250,229,0.75)';
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(23, 14); ctx.lineTo(18, 36); ctx.lineTo(23, 58); ctx.stroke();
          // Sculpted metallic bow limbs
          ctx.strokeStyle = steelGrad(22, 12, 52, 60);
          ctx.lineWidth = 5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(23, 14);
          ctx.bezierCurveTo(46, 17, 50, 29, 44, 36);
          ctx.bezierCurveTo(50, 43, 46, 55, 23, 58);
          ctx.stroke();
          ctx.strokeStyle = col;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          // Charged plasma arrow
          ctx.strokeStyle = '#ECFDF5';
          ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.moveTo(16, 36); ctx.lineTo(57, 36); ctx.stroke();
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.moveTo(61, 36); ctx.lineTo(49, 30.5); ctx.lineTo(52, 36); ctx.lineTo(49, 41.5); ctx.closePath(); ctx.fill();
          break;
        }
        case 'h_03': {
          // 駭客法師：星盤雙環 + 浮空菱晶魔核
          drawThumbSoftGlow(ctx, cx, cy, 25, `${acc}80`, `${col}22`);
          ctx.translate(cx, cy);
          // Dual tilted astrolabe rings
          for (const ang of [-0.55, 0.55]) {
            ctx.save();
            ctx.rotate(ang);
            ctx.strokeStyle = steelGrad(-22, -10, 22, 10);
            ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.ellipse(0, 0, 24, 9.5, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.strokeStyle = `${acc}AA`;
            ctx.lineWidth = 0.9;
            ctx.beginPath(); ctx.ellipse(0, 0, 21.5, 7.5, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
          // Faceted crystal core
          const crys = ctx.createLinearGradient(-8, -17, 8, 17);
          crys.addColorStop(0, '#F5D0FE');
          crys.addColorStop(0.45, col);
          crys.addColorStop(1, '#4C1D95');
          ctx.fillStyle = crys;
          ctx.beginPath();
          ctx.moveTo(0, -18); ctx.lineTo(10, 0); ctx.lineTo(0, 18); ctx.lineTo(-10, 0);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#FAF5FF'; ctx.lineWidth = 1.1; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 18); ctx.stroke();
          break;
        }
        case 'h_04': {
          // 義體騎士：重裝六角精鋼光盾 + 震盪能量核心
          drawThumbSoftGlow(ctx, cx, cy, 24, `${col}70`, `${acc}20`);
          // Crossed shock-lance behind shield
          ctx.strokeStyle = steelGrad(14, 58, 58, 14);
          ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.moveTo(15, 57); ctx.lineTo(57, 15); ctx.stroke();
          // Hexagonal heavy tower shield
          const shGrad = ctx.createLinearGradient(18, 16, 54, 58);
          shGrad.addColorStop(0, '#94A3B8');
          shGrad.addColorStop(0.45, '#334155');
          shGrad.addColorStop(1, '#0F172A');
          ctx.fillStyle = shGrad;
          ctx.beginPath();
          ctx.moveTo(36, 13);
          ctx.lineTo(54, 21);
          ctx.lineTo(52, 44);
          ctx.lineTo(36, 59);
          ctx.lineTo(20, 44);
          ctx.lineTo(18, 21);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.2;
          ctx.stroke();
          // Golden energy crest inside shield
          ctx.fillStyle = '#FEF3C7';
          ctx.beginPath();
          ctx.moveTo(36, 23); ctx.lineTo(43, 35); ctx.lineTo(36, 47); ctx.lineTo(29, 35);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = acc; ctx.lineWidth = 1.4; ctx.stroke();
          break;
        }
        case 'h_05': {
          // 磁軌砲手：雙軌電磁砲台 + 緋紅加速器線圈
          drawThumbSoftGlow(ctx, 52, 22, 20, `${col}88`, `${acc}24`);
          ctx.translate(cx, cy);
          ctx.rotate(-0.52);
          // Main chassis
          ctx.fillStyle = steelGrad(-22, -10, 12, 12);
          ctx.fillRect(-22, -9, 20, 18);
          ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.2; ctx.strokeRect(-22, -9, 20, 18);
          // Twin rail barrels
          ctx.fillStyle = steelGrad(-2, -9, 26, -3);
          ctx.fillRect(-2, -8, 26, 5.5);
          ctx.fillRect(-2, 2.5, 26, 5.5);
          // Glowing crimson magnetic coils
          ctx.fillStyle = col;
          for (const rx of [2, 9, 16]) {
            ctx.fillRect(rx, -2.5, 3.2, 5);
          }
          // Muzzle plasma core
          ctx.fillStyle = '#FFF1F2';
          ctx.beginPath(); ctx.arc(24, 0, 4.2, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'h_06': {
          // 緋紅影刃：雙翼影刃機 + 交叉光子短刃
          drawThumbSoftGlow(ctx, cx, cy, 24, `${col}78`, `${acc}22`);
          // Swept metallic shadow wings
          ctx.fillStyle = steelGrad(10, 16, 62, 52);
          ctx.beginPath();
          ctx.moveTo(36, 38); ctx.lineTo(10, 17); ctx.lineTo(15, 34); ctx.lineTo(26, 42);
          ctx.lineTo(36, 38); ctx.lineTo(62, 17); ctx.lineTo(57, 34); ctx.lineTo(46, 42);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.stroke();
          // Crossed photon blades
          ctx.strokeStyle = '#FDF4FF';
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(19, 55); ctx.lineTo(53, 19);
          ctx.moveTo(53, 55); ctx.lineTo(19, 19);
          ctx.stroke();
          ctx.strokeStyle = acc; ctx.lineWidth = 1.2; ctx.stroke();
          // Stealth helm core
          ctx.fillStyle = '#0F172A';
          ctx.beginPath(); ctx.moveTo(36, 26); ctx.lineTo(43, 36); ctx.lineTo(36, 47); ctx.lineTo(29, 36); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#F5D0FE';
          ctx.fillRect(31.5, 34.5, 9, 2.4);
          break;
        }
        case 'h_07': {
          // 重裝機甲 泰坦：堡壘雙肩軌道砲 + 重裝面罩
          drawThumbSoftGlow(ctx, cx, cy, 24, `${col}70`, `${acc}20`);
          // Twin shoulder cannons
          ctx.fillStyle = steelGrad(12, 12, 24, 34);
          ctx.fillRect(13, 14, 9, 24);
          ctx.fillRect(50, 14, 9, 24);
          ctx.fillStyle = col;
          ctx.fillRect(15, 12, 5, 3.5);
          ctx.fillRect(52, 12, 5, 3.5);
          // Heavy armored torso/head
          ctx.fillStyle = steelGrad(20, 22, 52, 58);
          ctx.beginPath();
          ctx.moveTo(22, 24); ctx.lineTo(50, 24); ctx.lineTo(56, 38); ctx.lineTo(48, 56); ctx.lineTo(24, 56); ctx.lineTo(16, 38);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.4; ctx.stroke();
          // Glowing cyan T-visor + chest reactor
          ctx.fillStyle = '#ECFEFF';
          ctx.fillRect(25, 33, 22, 4.2);
          ctx.fillRect(34, 37, 4, 6);
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(36, 48.5, 3.5, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'h_08': {
          // 量子鍊金 蘇菲：反物質奇點核心 + 三重軌道環
          drawThumbSoftGlow(ctx, cx, cy, 24, `${col}88`, `${acc}26`);
          ctx.translate(cx, cy);
          for (let i = 0; i < 3; i++) {
            ctx.save();
            ctx.rotate((Math.PI / 3) * i + 0.25);
            ctx.strokeStyle = i === 0 ? col : `${acc}CC`;
            ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.ellipse(0, 0, 23, 8.5, 0, 0, Math.PI * 2); ctx.stroke();
            ctx.restore();
          }
          // Metallic containment clamps
          ctx.fillStyle = steelGrad(-8, -8, 8, 8);
          ctx.beginPath(); ctx.arc(0, 0, 9.5, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#090E1A';
          ctx.beginPath(); ctx.arc(0, 0, 6.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ECFCCB';
          ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'h_09': {
          // 深淵審判 維克：虛空雙鐮 + 審判裂隙之瞳
          drawThumbSoftGlow(ctx, cx, cy, 25, `${col}80`, `${acc}24`);
          // Twin curved scythe blades
          for (const dir of [-1, 1]) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(dir, 1);
            ctx.fillStyle = steelGrad(0, -24, 24, 16);
            ctx.beginPath();
            ctx.moveTo(-4, 21);
            ctx.quadraticCurveTo(22, 8, 22, -14);
            ctx.quadraticCurveTo(10, -22, -8, -19);
            ctx.quadraticCurveTo(10, -14, 13, -4);
            ctx.quadraticCurveTo(12, 8, -4, 21);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = col; ctx.lineWidth = 1.3; ctx.stroke();
            ctx.restore();
          }
          // Abyssal slit eye core
          ctx.fillStyle = '#0B1024';
          ctx.beginPath(); ctx.ellipse(cx, cy, 9, 13, 0, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = col; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.fillStyle = '#E0E7FF';
          ctx.beginPath(); ctx.ellipse(cx, cy, 2.4, 8, 0, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'h_10': {
          // 星界龍騎 奧瑞安：精雕機械龍首 + 雙角翼紋
          drawThumbSoftGlow(ctx, cx, cy, 25, `${col}88`, `${acc}26`);
          // Swept metallic dragon horns / wings
          ctx.fillStyle = steelGrad(10, 12, 62, 40);
          ctx.beginPath();
          ctx.moveTo(36, 26); ctx.lineTo(11, 12); ctx.lineTo(20, 32);
          ctx.lineTo(36, 26); ctx.lineTo(61, 12); ctx.lineTo(52, 32);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = acc; ctx.lineWidth = 1.3; ctx.stroke();
          // Angular mecha dragon snout/helm
          const dGrad = ctx.createLinearGradient(22, 22, 50, 58);
          dGrad.addColorStop(0, '#FDBA74');
          dGrad.addColorStop(0.4, '#C2410C');
          dGrad.addColorStop(1, '#431407');
          ctx.fillStyle = dGrad;
          ctx.beginPath();
          ctx.moveTo(36, 18); ctx.lineTo(51, 32); ctx.lineTo(44, 52); ctx.lineTo(36, 59); ctx.lineTo(28, 52); ctx.lineTo(21, 32);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 1.2; ctx.stroke();
          // Blazing dragon eyes + solar core
          ctx.fillStyle = '#FEF9C3';
          ctx.beginPath();
          ctx.moveTo(25, 34); ctx.lineTo(33, 37); ctx.lineTo(27, 39.5); ctx.closePath();
          ctx.moveTo(47, 34); ctx.lineTo(39, 37); ctx.lineTo(45, 39.5); ctx.closePath();
          ctx.fill();
          break;
        }
        case 'h_11': {
          // 時間織者 艾拉：黃金時鐘星盤 + 冰藍指針
          drawThumbSoftGlow(ctx, cx, cy, 25, `${col}80`, `${acc}24`);
          ctx.translate(cx, cy);
          // Outer golden-steel clock bezel
          const rim = ctx.createLinearGradient(-22, -22, 22, 22);
          rim.addColorStop(0, '#FEF08A'); rim.addColorStop(0.5, '#F59E0B'); rim.addColorStop(1, '#78350F');
          ctx.strokeStyle = rim;
          ctx.lineWidth = 3.2;
          ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.stroke();
          // Inner cyber dial
          ctx.fillStyle = '#081226';
          ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();
          // 12 tick marks
          ctx.strokeStyle = acc;
          ctx.lineWidth = 1.4;
          for (let i = 0; i < 12; i++) {
            const a = (Math.PI * 2 * i) / 12;
            const r0 = i % 3 === 0 ? 13 : 15.5;
            ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * 18, Math.sin(a) * 18); ctx.stroke();
          }
          // Glowing clock hands
          ctx.strokeStyle = '#F0F9FF';
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -13); ctx.moveTo(0, 0); ctx.lineTo(9.5, 6); ctx.stroke();
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
          break;
        }
        case 'h_12':
        default: {
          // 零號機神 歐米茄：六翼黃金熾天使 + 終焉超新星光暈
          drawThumbSoftGlow(ctx, cx, cy, 27, 'rgba(254,240,138,0.88)', 'rgba(245,158,11,0.28)');
          const gWings = ctx.createLinearGradient(10, 12, 62, 58);
          gWings.addColorStop(0, '#FEF9C3');
          gWings.addColorStop(0.45, '#FBBF24');
          gWings.addColorStop(1, '#B45309');
          // 6 golden seraphic wings
          for (const dir of [-1, 1]) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.scale(dir, 1);
            ctx.fillStyle = gWings;
            // Upper wing
            ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(25, -21); ctx.lineTo(21, -7); ctx.closePath(); ctx.fill();
            // Mid wing
            ctx.beginPath(); ctx.moveTo(5, 1); ctx.lineTo(27, -4); ctx.lineTo(22, 6); ctx.closePath(); ctx.fill();
            // Lower wing
            ctx.beginPath(); ctx.moveTo(4, 4); ctx.lineTo(22, 16); ctx.lineTo(13, 19); ctx.closePath(); ctx.fill();
            ctx.restore();
          }
          // Divine halo behind helm
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(cx, cy - 3, 12, 0, Math.PI * 2); ctx.stroke();
          // Central Omega helm
          ctx.fillStyle = '#0F172A';
          ctx.beginPath(); ctx.moveTo(cx, 20); ctx.lineTo(cx + 8.5, 34); ctx.lineTo(cx, 50); ctx.lineTo(cx - 8.5, 34); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = '#FEF08A'; ctx.lineWidth = 1.4; ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(cx, 34, 3.6, 0, Math.PI * 2); ctx.fill();
          break;
        }
      }
      ctx.restore();

      // Golden Ascension Star Badge if asc > 0
      if (asc > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(15,23,42,0.88)';
        ctx.beginPath(); ctx.roundRect(S - 23, 4, 19, 13, 4); ctx.fill();
        ctx.strokeStyle = '#FBBF24'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#FEF08A';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`★${asc}`, S - 13.5, 10.8);
        ctx.restore();
      }
    }

    const _heroThumbCache = new Map();
    const _samuraiThumbCache = { sig: '', canvas: null };
    function _makeThumbOffscreen() {
      if (typeof document === 'undefined' || typeof document.createElement !== 'function') return null;
      const c = document.createElement('canvas');
      c.width = 72; c.height = 72;
      return c;
    }
    function renderHeroThumbnails() {
      const sCv = document.getElementById('samurai-thumb-canvas');
      if (sCv) {
        const sCtx = sCv.getContext('2d');
        if (sCtx) {
          const eq = (state && state.game && state.game.equipped) || {};
          const sig = `${eq.weapon || ''}|${eq.helmet || ''}|${eq.armor || ''}|${eq.aura || ''}`;
          if (_samuraiThumbCache.sig !== sig || !_samuraiThumbCache.canvas) {
            const off = _makeThumbOffscreen();
            const oCtx = off && off.getContext('2d');
            if (oCtx) {
              drawSamuraiPortraitIcon(oCtx, 72);
              _samuraiThumbCache.sig = sig;
              _samuraiThumbCache.canvas = off;
            }
          }
          sCtx.clearRect(0, 0, 72, 72);
          if (_samuraiThumbCache.canvas) sCtx.drawImage(_samuraiThumbCache.canvas, 0, 0);
          else drawSamuraiPortraitIcon(sCtx, 72);
        }
      }
      document.querySelectorAll('.hero-thumb-canvas').forEach(cv => {
        const hid = cv.dataset.heroId;
        const asc = parseInt(cv.dataset.asc || '0', 10);
        const hr = HERO_CATALOG.find(x => x.id === hid);
        if (!hr) return;
        const hCtx = cv.getContext('2d');
        if (!hCtx) return;
        const key = `${hid}:${asc}`;
        let off = _heroThumbCache.get(key);
        if (!off) {
          off = _makeThumbOffscreen();
          const oCtx = off && off.getContext('2d');
          if (oCtx) {
            drawHeroPortraitIcon(oCtx, 72, hr, asc);
            _heroThumbCache.set(key, off);
          } else {
            off = null;
          }
        }
        hCtx.clearRect(0, 0, 72, 72);
        if (off) hCtx.drawImage(off, 0, 0);
        else drawHeroPortraitIcon(hCtx, 72, hr, asc);
      });
    }

    function renderBattleDrawer() {
      invalidatePerfCaches();
      const box = document.getElementById('battle-drawer-content');
      if (!box) return;
      const savedScrolls = {};
      box.querySelectorAll('[data-scroll-keep]').forEach(el => {
        savedScrolls[el.dataset.scrollKeep] = el.scrollTop;
      });
      const g = state.game;

      if (battleDrawerTab === 'heroes') {
        const sTargetLv = buyMult === 'MS' ? getMilestoneTargetForBulk(getSamuraiCost, g.samuraiLv, SAMURAI_MILESTONES, g.gold, Infinity, null, true, sumSamuraiCostRange) : getNextMilestoneLv(g.samuraiLv, SAMURAI_MILESTONES, true);
        const sBulk = calcBulkCost(getSamuraiCost, g.samuraiLv, buyMult, g.gold, Infinity, null, sTargetLv, sumSamuraiCostRange);
        const sNextMs = SAMURAI_MILESTONES.find(m => g.samuraiLv < m.lv);
        const sOpen = !!expandedMilestoneIds['samurai'];
        const msPlan = g.prestiges >= 1 ? previewMilestoneUpgradePass() : { totalSteps: 0 };
        const autoMsOn = !!state.settings.autoMilestone;
        box.innerHTML = `
          <div class="sticky top-[82px] md:top-[58px] z-10 flex items-center justify-between gap-2 flex-wrap px-2.5 py-1.5 rounded-xl bg-obsidian-950/92 backdrop-blur-md border border-slate-800/80 shadow-md">
            <span class="text-xs text-slate-400 font-medium flex items-center">批量升級${infoTipBtn('battle_heroes')}</span>
            <div class="flex items-center gap-1.5 flex-wrap">
              ${g.prestiges >= 1 ? `
                <button id="btn-auto-ms-once" data-can-run="${msPlan.totalSteps > 0 ? '1' : '0'}" onclick="runMilestoneUpgradePass(false)" class="px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${msPlan.totalSteps > 0 ? 'bg-gradient-to-r from-emerald-500 to-cyan-400 text-obsidian-950 shadow-[0_0_10px_rgba(16,185,129,0.4)] hover:brightness-110' : 'bg-slate-800/80 text-slate-500 cursor-default'}">${msPlan.totalSteps > 0 ? `一鍵開階 (${msPlan.totalSteps})` : '一鍵開階'}</button>
                <button onclick="toggleAutoMilestone()" title="轉生後與推關時，依「武士 → 英雄由下而上」自動開里程碑（含自動星界突破）" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${autoMsOn ? 'bg-purple-500/25 border-purple-400/70 text-purple-200 shadow-[0_0_8px_rgba(168,85,247,0.35)]' : 'bg-obsidian-900 border-slate-700 text-slate-400 hover:text-slate-200'}">自動開階 ${autoMsOn ? 'ON' : 'OFF'}</button>
              ` : ''}
              <div class="inline-flex gap-1 bg-obsidian-900 p-0.5 rounded-lg border border-slate-800">
                ${[1, 10, 'MS', 'MAX'].map(m => {
                  const active = buyMult === m;
                  const cls = active
                    ? (m === 'MS' ? 'bg-gradient-to-r from-purple-500 to-amber-400 text-obsidian-950 shadow-[0_0_8px_rgba(168,85,247,0.4)]' : 'bg-amber-500 text-obsidian-950')
                    : 'text-slate-400 hover:text-slate-200';
                  const label = m === 'MAX' ? 'MAX' : (m === 'MS' ? '下階' : `x${m}`);
                  return `<button onclick="setBuyMult(${typeof m === 'string' ? `'${m}'` : m})" class="px-2.5 py-1 rounded text-[11px] font-bold transition ${cls}">${label}</button>`;
                }).join('')}
              </div>
            </div>
          </div>

          <div class="glass-card rounded-2xl p-3.5 border-cyan-500/40 space-y-2">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border border-cyan-400/60 bg-obsidian-950 overflow-hidden shadow-[0_0_12px_rgba(34,211,238,0.28)]">
                  <canvas id="samurai-thumb-canvas" width="72" height="72" class="w-11 h-11 block"></canvas>
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">武士 Lv.${g.samuraiLv}</span>
                    <span class="font-bold text-sm text-white truncate">賽博龐克武士</span>
                    <button onclick="toggleMilestonePanel('samurai')" class="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-cyan-300 font-semibold">${sOpen ? '收合里程碑' : '里程碑'}</button>
                  </div>
                  <div class="text-xs text-slate-400 mt-1">自動斬擊 ${fmtNum(getSamuraiSlashDamage())} · 攻速 ${getSamuraiAps().toFixed(2)} 刀/秒${getSamuraiHeroResonanceRate() > 0 ? ` · <span class="text-cyan-300 font-semibold">共鳴 +${Math.round(getSamuraiHeroResonanceRate() * 100)}%</span>` : ''}</div>
                  <div class="text-[10px] text-amber-300/90 mt-0.5">${sNextMs ? `下階 Lv.${sNextMs.lv}【${sNextMs.name}】：${sNextMs.desc}` : '已解鎖全部 8 階里程碑（每 +500 級額外 ×5）'}</div>
                </div>
              </div>
              <button id="btn-upgrade-samurai" data-can-afford="${g.gold >= sBulk.cost ? '1' : '0'}" onclick="upgradeSamurai()" class="px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition ${g.gold >= sBulk.cost ? 'bg-cyan-600 hover:bg-cyan-500 text-white shadow-[0_0_12px_rgba(34,211,238,0.45)]' : 'bg-slate-800 text-slate-500'}">
                <span id="btn-samurai-lv" class="pointer-events-none">${buyMult === 'MS' && sBulk.targetLv ? `Lv.${sBulk.targetLv}` : `+${sBulk.levels} 級`}</span><br><span id="btn-samurai-cost" class="text-amber-200 pointer-events-none">${fmtNum(sBulk.cost)} G</span>
              </button>
            </div>
            ${sOpen ? `
              <div class="pt-2 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                ${SAMURAI_MILESTONES.map(ms => {
                  const ok = g.samuraiLv >= ms.lv;
                  return `<div class="p-2 rounded-lg text-[10px] border ${ok ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-200' : 'bg-obsidian-950/70 border-slate-800 text-slate-500'}"><span class="font-bold">Lv.${ms.lv} ${ms.name}</span><div class="mt-0.5">${ms.desc}</div></div>`;
                }).join('')}
              </div>
            ` : ''}
          </div>

          <div class="relative mt-3 rounded-2xl border border-purple-500/45 bg-obsidian-950/35 p-2.5 pt-3.5 shadow-[inset_0_0_18px_rgba(168,85,247,0.08)]">
            <span class="absolute -top-2.5 left-3.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-obsidian-950 border border-purple-500/60 text-[11px] font-extrabold tracking-wider text-purple-300 shadow-[0_0_10px_rgba(168,85,247,0.28)]">
              <span class="w-1.5 h-1.5 rounded-full bg-purple-400"></span>英雄
            </span>
            <span class="absolute -top-2.5 right-3.5 px-2 py-0.5 rounded-md bg-obsidian-950 border border-slate-700/80 text-[10px] font-semibold text-slate-400">
              已招募 ${HERO_CATALOG.filter(h => (g.heroes[h.id] || 0) > 0).length} / ${HERO_CATALOG.length}
            </span>
            <div data-scroll-keep="heroes-list" class="space-y-2 max-h-[540px] overflow-y-auto pr-1">
            ${(() => {
              const _heroGlobalNoDisc = getHeroGlobalDpsMultNoDisc();
              const _discDmgM = getDisciplineDamageMult();
              const _heroRawSum = HERO_CATALOG.reduce((acc, hh) => acc + getHeroSingleDps(hh, g.heroes[hh.id] || 0), 0);
              return HERO_CATALOG.map(h => {
              const lv = g.heroes[h.id] || 0;
              const asc = getHeroAscensionForLv(lv);
              const isPinnacle = lv >= HERO_MAX_LV;
              const hMs = HERO_MILESTONES[h.id] || [];
              const hSumFn = (a, b, dd) => sumHeroCostRange(h, a, b, dd);
              const hTargetLv = buyMult === 'MS' ? getMilestoneTargetForBulk((l, d) => getHeroCost(h, l, d), lv, hMs, g.gold, HERO_MAX_LV, null, false, hSumFn) : getNextMilestoneLv(lv, hMs, false);
              const bulk = calcBulkCost((l, d) => getHeroCost(h, l, d), lv, buyMult, g.gold, HERO_MAX_LV, null, hTargetLv, hSumFn);
              const nextMs = hMs.find(m => lv < m.lv);
              const isOpen = !!expandedMilestoneIds[h.id];
              const msLineText = isPinnacle
                ? `8 階全解鎖 · 星界巔峰 ★${HERO_MAX_ASC}（Lv.${HERO_MAX_LV}）`
                : nextMs
                  ? `Lv.${nextMs.lv}：${nextMs.desc}`
                  : (() => {
                      const nextStep = Math.min(HERO_MAX_LV, (Math.floor(lv / 200) + 1) * 200);
                      const nextStarLv = Math.min(HERO_MAX_LV, (asc + 1) * HERO_BASE_MAX_LV);
                      const tail = nextStep === nextStarLv
                        ? (nextStarLv >= HERO_MAX_LV ? `＋巔峰 ★${HERO_MAX_ASC}` : `＋覺醒 ★${asc + 1}`)
                        : (asc < HERO_MAX_ASC ? ` · Lv.${nextStarLv} 進階 ★${asc + 1}` : ` · Lv.${HERO_MAX_LV} 巔峰 ★${HERO_MAX_ASC}`);
                      return `下階 Lv.${nextStep}：星界突破${tail}`;
                    })();
              return `
                <div class="glass-card rounded-2xl p-3 space-y-2 ${lv === 0 ? 'opacity-85' : ''}">
                  <div class="flex items-center justify-between gap-2.5">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <div class="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border ${asc > 0 ? 'border-amber-400/70 shadow-[0_0_10px_rgba(251,191,36,0.3)]' : 'border-purple-400/45 shadow-[0_0_8px_rgba(168,85,247,0.18)]'} bg-obsidian-950 overflow-hidden">
                        <canvas class="hero-thumb-canvas w-11 h-11 block" data-hero-id="${h.id}" data-asc="${asc}" width="72" height="72"></canvas>
                      </div>
                      <div class="min-w-0">
                        <div class="flex items-center gap-1.5 flex-wrap">
                          <span class="font-bold text-sm text-slate-100 truncate">${esc(h.name)}</span>
                          <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300" style="${asc > 0 ? `border:1px solid ${h.color}66; color:${h.weapon}; box-shadow:0 0 8px ${h.color}44` : ''}">Lv.${lv}${asc > 0 ? ` ★${asc}` : ''}</span>
                          <button onclick="toggleMilestonePanel('${h.id}')" class="px-1.5 py-0.5 rounded bg-slate-800/90 hover:bg-slate-700 text-[10px] text-indigo-300 font-semibold">${isOpen ? '收合' : '里程碑'}</button>
                        </div>
                        <div class="text-[11px] text-slate-400">${esc(h.role)} · ${lv > 0 ? (() => { const raw = getHeroSingleDps(h, lv); const realDps = raw > 0 ? applyDisciplineHyperPower(safeMulCap(raw, _heroGlobalNoDisc, 1e280), _discDmgM, 292) : 0; const pct = _heroRawSum > 0 ? (raw / _heroRawSum) * 100 : 0; const pctTxt = pct < 0.1 ? '<0.1%' : pct >= 10 ? `${Math.round(pct)}%` : `${pct.toFixed(1)}%`; return `<span class="text-purple-300 font-semibold">DPS ${fmtNum(realDps)}/s</span> <span class="text-slate-500">(${pctTxt})</span>`; })() : `基礎 ${fmtNum(h.baseDps)}/s`}</div>
                        <div class="text-[10px] text-amber-300/85 truncate">${msLineText}</div>
                      </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                      ${isPinnacle ? `<span class="px-2 py-1.5 rounded-xl bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 text-[10px] font-extrabold">巔峰 ★${HERO_MAX_ASC}</span>` : ''}
                      <button id="btn-upgrade-hero-${h.id}" data-can-afford="${isPinnacle ? 'max' : (g.gold >= bulk.cost ? '1' : '0')}" onclick="upgradeHero('${h.id}')" class="px-3 py-1.5 rounded-xl text-xs font-bold transition ${isPinnacle ? 'bg-slate-800/80 border border-amber-500/30 text-amber-300/80 cursor-default' : (g.gold >= bulk.cost ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.45)]' : 'bg-slate-800 text-slate-500')}">
                        <span id="btn-hero-lv-${h.id}" class="pointer-events-none">${isPinnacle ? '巔峰' : (buyMult === 'MS' && bulk.targetLv ? `Lv.${bulk.targetLv}` : (lv === 0 ? '招募' : `+${bulk.levels}`))}</span><br><span id="btn-hero-cost-${h.id}" class="text-amber-200 pointer-events-none">${isPinnacle ? `Lv.${HERO_MAX_LV}` : `${fmtNum(bulk.cost)} G`}</span>
                      </button>
                    </div>
                  </div>
                  ${isOpen ? `
                    <div class="pt-2 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      ${hMs.map(ms => {
                        const ok = lv >= ms.lv;
                        return `<div class="p-2 rounded-lg text-[10px] border ${ok ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200' : 'bg-obsidian-950/70 border-slate-800 text-slate-500'}"><span class="font-bold">Lv.${ms.lv} ${ms.name}</span><div class="mt-0.5">${ms.desc}</div></div>`;
                      }).join('')}
                    </div>
                  ` : ''}
                </div>
              `;
              }).join('');
            })()}
            </div>
          </div>
        `;
        renderHeroThumbnails();
      } else if (battleDrawerTab === 'equip') {
        const unlockedDesc = g.maxStage >= 2000 ? '已解鎖全卡池（SSR 8% 加碼機率）！'
          : g.maxStage >= 800 ? '已解鎖全部 B / A / S / SR / SSR（2,000 關提升 SSR 機率）'
          : g.maxStage >= 500 ? `已開放 B / A / S / SR（第 800 關解鎖 SSR）`
          : g.maxStage >= 100 ? `已開放 B / A / S（第 500 關解鎖 SR）`
          : `已開放 B / A（第 100 關解鎖 S 級裝備）`;
        const activeSets = getActiveNamedSets();
        const bestLifeUI = getBestOwnedLifeEquipSummary();
        const apMultsUI = getApIndependentMults();
        const agSumUI = typeof getAstralGachaSummary === 'function' ? getAstralGachaSummary() : null;
        const lifeTotalMultUI = (1 + bestLifeUI.lifeRewardPct / 100) * bestLifeUI.lifeRewardMult * apMultsUI.lifeRewardFinalMult * (agSumUI ? agSumUI.lifeRewardMult : 1) * 100;
        const todayLifeCntUI = getTodayLifeActionCount();
        const totalOwnedCount = Object.values(g.ownedEquip || {}).filter(v => v > 0).length;
        const astralUnlockedUI = typeof isAstralGachaUnlocked === 'function' && isAstralGachaUnlocked();
        const agStateUI = astralUnlockedUI ? ensureAstralGachaState() : null;
        const chestCntUI = Math.max(0, Math.floor(Number(g.chests || 0)));
        const chestModeBtn = (mode, label, activeCls) => `<button type="button" onclick="setChestDrawMode('${mode}')" class="py-1 rounded-lg text-[11px] font-extrabold transition ${chestDrawMode === mode ? activeCls : 'text-slate-400 hover:text-white'}">${label}</button>`;
        const chestPanelHtml = astralUnlockedUI ? `
          <!-- Evolved Astral Relic Gacha Machine (100/100 Max Equip) -->
          <div class="glass-card rounded-2xl p-3.5 astral-ex-card space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="font-extrabold text-white text-sm flex items-center gap-1 flex-wrap">
                  <span>🌌 星界秘寶轉蛋機</span>
                  ${infoTipBtn('astral_gacha')}
                  <button type="button" onclick="openAstralGachaOddsModal()" title="星界轉蛋機率與規則" class="w-4 h-4 rounded-full bg-slate-800/90 border border-slate-600/80 text-slate-300 hover:text-fuchsia-300 hover:border-fuchsia-400/60 flex items-center justify-center transition shrink-0"><i data-lucide="info" class="w-2.5 h-2.5"></i></button>
                </div>
                <div class="mt-1 flex items-center gap-x-2.5 gap-y-0.5 flex-wrap text-[11px]">
                  <span class="text-slate-300">寶箱 <strong class="font-mono text-orange-300">${chestCntUI}</strong></span>
                  <span class="text-slate-300">🪙 天井幣 <strong class="font-mono text-amber-300">${fmtNum(agStateUI.sparkCoins || 0)}</strong></span>
                  <span class="text-slate-400 font-mono text-[10px]">${agSumUI.ownedCount}/24 · ${agSumUI.totalStars}★</span>
                </div>
              </div>
              <button type="button" onclick="toggleAstralSkipAnim()" class="px-2 py-1 rounded-full text-[10px] font-extrabold border shrink-0 transition active:scale-95 ${agStateUI.skipAnim ? 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200' : 'bg-slate-900/85 border-slate-700 text-slate-400 hover:text-white'}">
                ⚡ ${agStateUI.skipAnim ? '略過中' : '播動畫'}
              </button>
            </div>
            <div class="grid grid-cols-4 gap-1 text-center font-mono text-[9px]">
              <div class="py-1 px-1 rounded-lg bg-obsidian-950/90 border border-purple-500/35 text-purple-200">SR+ <strong>${agStateUI.pitySr}/10</strong></div>
              <div class="py-1 px-1 rounded-lg bg-obsidian-950/90 border border-amber-400/35 text-amber-200">SSR+ <strong>${agStateUI.pitySsr}/50</strong></div>
              <div class="py-1 px-1 rounded-lg bg-obsidian-950/90 border border-rose-400/40 text-rose-200">UR+ <strong>${agStateUI.pityUr}/150</strong></div>
              <div class="py-1 px-1 rounded-lg bg-obsidian-950/90 border border-fuchsia-400/50 text-fuchsia-200">EX <strong>${agStateUI.pityEx}/400</strong></div>
            </div>
            <div class="grid grid-cols-3 gap-1 p-1 rounded-xl bg-obsidian-950/90 border border-slate-800">
              ${chestModeBtn('one', '單抽', 'bg-fuchsia-500 text-white')}
              ${chestModeBtn('ten', '10 連', 'bg-gradient-to-r from-fuchsia-500 to-amber-400 text-obsidian-950')}
              ${chestModeBtn('all', '全開', 'bg-amber-400 text-obsidian-950')}
            </div>
            <button id="btn-open-chest" onclick="triggerChestDraw()" class="w-full py-3.5 px-4 rounded-2xl font-extrabold text-sm tracking-wide transition active:scale-[0.98] ${
              chestCntUI <= 0
                ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                : chestDrawMode === 'all'
                  ? 'bg-gradient-to-r from-fuchsia-500 via-amber-400 to-cyan-300 hover:from-fuchsia-400 hover:to-cyan-200 text-obsidian-950 shadow-lg shadow-fuchsia-500/30 border border-amber-200/75 animate-pulse'
                  : 'bg-gradient-to-r from-violet-600 via-fuchsia-500 to-amber-400 hover:from-violet-500 hover:to-amber-300 text-white shadow-lg shadow-fuchsia-600/30 border border-fuchsia-300/60'
            }">
              ${chestCntUI <= 0
                ? '目前沒有可召喚的星界寶箱'
                : chestDrawMode === 'all'
                  ? `🌌 一鍵全開星界轉蛋（${chestCntUI} 抽）`
                  : chestDrawMode === 'ten'
                    ? `💎 星界 ${Math.min(10, chestCntUI)} 連召喚`
                    : '💎 召喚 1 次星界秘寶'}
            </button>
            <div class="grid grid-cols-2 gap-2">
              <button type="button" onclick="openAstralChipCodexModal('chips')" class="py-2 px-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/45 text-cyan-200 text-[11px] font-extrabold transition">💠 晶片圖鑑＆共鳴</button>
              <button type="button" onclick="openAstralSparkShopModal()" class="py-2 px-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/45 text-amber-200 text-[11px] font-extrabold transition">🎯 天井自選商店</button>
            </div>
          </div>
        ` : `
          <!-- Big Dopamine Toggleable Chest Panel -->
          <div class="glass-card rounded-2xl p-3.5 border-orange-500/45 space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="font-bold text-white text-sm flex items-center gap-2">
                  <i data-lucide="box" class="w-4 h-4 text-orange-400 shrink-0"></i>
                  <span>裝備寶箱：<span class="text-orange-300 font-mono">${chestCntUI}</span> 個</span>
                  <button onclick="openChestOddsModal()" title="裝備抽取規則與機率" class="w-4 h-4 rounded-full bg-slate-800 border border-slate-600/80 text-slate-300 hover:text-cyan-300 hover:border-cyan-400/60 flex items-center justify-center transition shrink-0"><i data-lucide="info" class="w-2.5 h-2.5"></i></button>
                </div>
                <p class="text-[11px] text-slate-400 mt-0.5">${unlockedDesc} · 收集 ${totalOwnedCount}/100 件</p>
              </div>
            </div>
            <div class="grid grid-cols-3 gap-1 p-1 rounded-xl bg-obsidian-950/90 border border-slate-800">
              ${chestModeBtn('one', '單抽', 'bg-orange-500 text-white')}
              ${chestModeBtn('ten', '10 連', 'bg-orange-400 text-obsidian-950')}
              ${chestModeBtn('all', '全開', 'bg-amber-400 text-obsidian-950')}
            </div>
            <button id="btn-open-chest" onclick="triggerChestDraw()" class="w-full py-3.5 px-4 rounded-2xl font-extrabold text-sm tracking-wide transition active:scale-[0.98] ${
              chestCntUI <= 0
                ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                : chestDrawMode === 'all'
                  ? 'bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-300 hover:from-orange-400 hover:to-yellow-200 text-obsidian-950 shadow-lg shadow-amber-500/30 border border-amber-200/70 animate-pulse'
                  : 'bg-gradient-to-r from-orange-600 via-orange-500 to-orange-400 hover:from-orange-500 hover:to-orange-300 text-white shadow-lg shadow-orange-600/30 border border-orange-300/60'
            }">
              ${chestCntUI <= 0
                ? '目前沒有可開啟的裝備寶箱'
                : chestDrawMode === 'all'
                  ? `🔥 一鍵全開裝備寶箱（${chestCntUI} 個）`
                  : chestDrawMode === 'ten'
                    ? `🎁 10 連開裝備寶箱（${Math.min(10, chestCntUI)} 個）`
                    : '🎁 開啟 1 個裝備寶箱'}
            </button>
          </div>
        `;
        const ownedSets = EQUIPMENT_SETS.filter(set => {
          const ownedInSet = EQUIPMENT_CATALOG.filter(e => e.setId === set.id && (g.ownedEquip[e.id] || 0) > 0).length;
          if (ownedInSet === 0) return false;
          if (equipTierFilter !== 'ALL' && set.tier !== equipTierFilter) return false;
          if (equipCatFilter !== 'ALL' && getEquipSetCategory(set.id) !== equipCatFilter) return false;
          return true;
        });

        box.innerHTML = `
          ${chestPanelHtml}

          <!-- Dedicated Auto-Active Life Sub-Slots & Collection Aura Card -->
          <div class="glass-card rounded-2xl p-3.5 border border-emerald-500/45 bg-emerald-950/15 space-y-2.5">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5 flex-wrap">
                  <span class="w-2 h-2 rounded-full shrink-0 ${bestLifeUI.mountedCount > 0 ? 'bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.85)]' : 'bg-slate-500'}"></span>
                  <span class="text-xs sm:text-sm font-extrabold text-emerald-200">🌿 生活副裝備槽</span>
                  <span class="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold border ${bestLifeUI.mountedCount > 0 ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200' : 'bg-slate-800/80 border-slate-700 text-slate-400'}">${bestLifeUI.mountedCount > 0 ? '自動生效中（免穿戴）' : '開箱解鎖後自動生效'}</span>
                </div>
                <div class="mt-1.5 flex items-center gap-x-3 gap-y-1 flex-wrap text-[11px]">
                  <span class="text-slate-300">生活獎勵倍率 <strong class="font-mono font-extrabold text-emerald-300">${lifeTotalMultUI >= 10000 ? fmtMultCompact(lifeTotalMultUI / 100) : `${fmtNum(Math.round(lifeTotalMultUI))}%`}</strong></span>
                  <span class="text-slate-400 font-mono text-[10px]">副槽掛載 ${bestLifeUI.mountedCount}/4 · 光環套裝 ${bestLifeUI.activeLifeSets.length}/5</span>
                </div>
              </div>
              <button type="button" onclick="toggleLifeAuraPanel()" aria-expanded="${lifeAuraExpanded}" class="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/40 text-[10px] font-bold text-emerald-200 transition">
                ${lifeAuraExpanded ? '收合' : '展開詳情'}
                <i data-lucide="${lifeAuraExpanded ? 'chevron-up' : 'chevron-down'}" class="w-3 h-3"></i>
              </button>
            </div>
            ${bestLifeUI.activeLifeSets.length > 0 || (bestLifeUI.setCounts.set_s_iron || 0) >= 4 ? `
              <div class="flex items-center gap-1.5 flex-wrap">
                ${bestLifeUI.activeLifeSets.map(a => `
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-obsidian-950/85 border border-emerald-500/40 text-[10px] font-bold text-emerald-200">
                    <span class="px-1 rounded text-[9px] ${TIER_INFO[a.set.tier].badge}">${a.set.tier}</span>
                    <span>【${esc(a.set.name)}】${a.count}/4</span>
                  </span>
                `).join('')}
                ${(bestLifeUI.setCounts.set_s_iron || 0) >= 4 ? `
                  <span class="inline-flex items-center px-2 py-0.5 rounded-lg border text-[10px] font-extrabold ${bestLifeUI.ironFuryActive ? 'bg-rose-500/20 border-rose-400/55 text-rose-200' : 'bg-slate-900/80 border-slate-700 text-slate-300'}">${bestLifeUI.ironFuryActive ? '🔥 鋼鐵 ×1.6 生效' : `鋼鐵 4件 今日 ${todayLifeCntUI}/3`}</span>
                ` : ''}
              </div>
            ` : `
              <div class="text-[10px] text-emerald-200/70">持有任一生活套裝即可自動掛載主詞條／超限／星界詞條，湊齊 2／4 件後 5 套生活光環永久疊加、免佔戰鬥格。</div>
            `}
            ${lifeAuraExpanded ? `
              <div class="pt-2.5 border-t border-emerald-500/25 space-y-3">
                <div class="space-y-1.5">
                  <div class="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">自動掛載副槽（4 部位各取最強）</div>
                  <div class="grid grid-cols-2 gap-2">
                    ${Object.entries(EQUIP_SLOTS).map(([slot, info]) => {
                      const item = bestLifeUI.slots[slot];
                      if (!item) {
                        return `
                          <div class="rounded-xl p-2 bg-obsidian-950/60 border border-slate-800/80 text-[10px] text-slate-500">
                            <div class="flex items-center gap-1"><i data-lucide="${info.icon}" class="w-3 h-3 shrink-0"></i>${info.label}</div>
                            <div class="mt-1">尚未取得${info.label}生活裝</div>
                          </div>
                        `;
                      }
                      const tInfo = TIER_INFO[item.tier];
                      return `
                        <div class="rounded-xl p-2 bg-obsidian-950/85 border ${tInfo.cls} space-y-1">
                          <div class="flex items-center justify-between gap-1 text-[10px]">
                            <span class="flex items-center gap-1 text-slate-400 truncate"><i data-lucide="${info.icon}" class="w-3 h-3 shrink-0"></i>${info.label}</span>
                            <div class="flex items-center gap-1 shrink-0">
                              <span class="px-1 py-0.5 rounded text-[9px] font-bold ${tInfo.badge}">${item.tier} Lv.${item.lv}${(item.ovLv || 0) > 0 ? ` ★+${item.ovLv}` : ''}</span>
                              ${(typeof canAccessEquipForge === 'function' && canAccessEquipForge()) ? `<button type="button" onclick="openEquipForgeModal('${item.id}')" class="px-1.5 py-0.5 rounded bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/40 text-fuchsia-200 text-[9px] font-bold" title="超限重鑄">✦</button>` : ''}
                            </div>
                          </div>
                          <div class="font-bold text-[11px] text-white truncate">${esc(item.name)}</div>
                          <div class="flex flex-wrap">${formatItemStatsHtml(item, item.lv)}</div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
                <div class="space-y-1.5">
                  <div class="text-[10px] font-bold text-emerald-300 uppercase tracking-wider">5 套生活套裝收藏光環（永久疊加）</div>
                  <div class="space-y-1.5">
                    ${bestLifeUI.lifeSets.map(ls => {
                      const tInfo = TIER_INFO[ls.set.tier];
                      return `
                        <div class="p-2 rounded-lg bg-obsidian-950/85 border ${ls.pc2 ? 'border-emerald-500/45' : 'border-slate-800/80'} text-[11px] space-y-0.5">
                          <div class="flex items-center justify-between gap-1.5 flex-wrap">
                            <div class="flex items-center gap-1.5 font-bold ${ls.pc2 ? 'text-emerald-200' : 'text-slate-400'}">
                              <span class="px-1.5 py-0.5 rounded text-[9px] ${tInfo.badge}">${ls.set.tier}</span>
                              <span>【${esc(ls.set.name)}】</span>
                            </div>
                            <span class="text-[10px] font-mono ${ls.pc4 ? 'text-amber-300 font-bold' : (ls.pc2 ? 'text-emerald-300 font-bold' : 'text-slate-500')}">${ls.count}/4 件${ls.pc4 ? ' · 全啟動' : (ls.pc2 ? ' · 已啟動' : ' · 未啟動')}</span>
                          </div>
                          <div class="${ls.pc2 ? 'text-slate-200' : 'text-slate-500'}"><span class="px-1 rounded bg-slate-800/90 text-[9px] mr-1 ${ls.pc2 ? 'text-emerald-300' : 'text-slate-500'}">2件</span>${ls.pc2 ? colorizeStatText(ls.set.desc2) : esc(ls.set.desc2)}</div>
                          <div class="${ls.pc4 ? 'text-amber-200' : 'text-slate-500'}"><span class="px-1 rounded bg-slate-800/90 text-[9px] mr-1 ${ls.pc4 ? 'text-amber-300' : 'text-slate-500'}">4件</span>${ls.pc4 ? colorizeStatText(ls.set.desc4) : esc(ls.set.desc4)}</div>
                        </div>
                      `;
                    }).join('')}
                  </div>
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Active Named Combat Set Bonuses -->
          <div class="glass-card rounded-xl p-3 space-y-1.5 text-xs">
            <div class="flex items-center justify-between">
              <span class="text-slate-300 font-semibold">啟動中的戰鬥同名套裝特效</span>
              ${infoTipBtn('battle_gear')}
            </div>
            ${activeSets.length === 0
              ? `<div class="text-[11px] text-slate-500">尚未啟動戰鬥套裝效果</div>`
              : activeSets.map(a => {
                  const tInfo = TIER_INFO[a.set.tier];
                  return `
                    <div class="p-2 rounded-lg bg-obsidian-950/80 border ${tInfo.cls} text-[11px]">
                      <div class="flex items-center gap-1.5 font-bold text-white">
                        <span class="px-1.5 py-0.5 rounded text-[10px] ${tInfo.badge}">${a.set.tier}</span>
                        <span>【${esc(a.set.name)}】${a.count}/4 件</span>
                      </div>
                      <div class="text-slate-200 mt-1"><span class="text-slate-400">2件：</span>${colorizeStatText(a.set.desc2)}</div>
                      ${a.pc4 ? `<div class="text-slate-200 mt-0.5"><span class="text-slate-400">4件：</span>${colorizeStatText(a.set.desc4)}</div>` : `<div class="text-slate-500 mt-0.5">4件（未啟動）：${esc(a.set.desc4)}</div>`}
                    </div>
                  `;
                }).join('')}
          </div>

          <!-- 3-Role Combat Hybrid Equip Presets -->
          <div id="equip-presets-card" class="glass-card rounded-2xl p-3 border border-cyan-500/25 space-y-2">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex items-center gap-1.5 text-xs font-bold text-white">
                <i data-lucide="layers" class="w-3.5 h-3.5 text-cyan-300 shrink-0"></i>
                <span class="flex items-center">戰鬥流派預設組（一鍵切換）${infoTipBtn('equip_presets')}</span>
              </div>
              <span class="text-[10px] text-emerald-300/90">生活裝已獨立自動生效</span>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              ${EQUIP_PRESET_DEFS.map(def => {
                const resolved = getEquipPresetResolved(def.id);
                const isCustom = resolved.mode === 'custom';
                const isActive = getActiveEquipPresetId() === def.id;
                const brief = formatLoadoutSetBrief(resolved.loadout);
                return `
                  <div class="rounded-xl p-2 bg-obsidian-950/85 border ${isActive ? def.activeBorder : 'border-slate-800/90'} space-y-1.5">
                    <div class="flex items-center justify-between gap-1">
                      <span class="text-[11px] font-extrabold ${isActive ? 'text-white' : 'text-slate-200'} truncate">${def.emoji} ${def.short}</span>
                      <span class="px-1.5 py-0.5 rounded text-[9px] font-bold shrink-0 ${isCustom ? 'bg-amber-500/20 text-amber-200 border border-amber-400/40' : 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/30'}">${isCustom ? '自訂' : '自動'}</span>
                    </div>
                    <div class="text-[10px] text-slate-400 truncate" title="${esc(brief)}">${esc(brief)}</div>
                    <div class="flex items-center gap-1">
                      <button type="button" onclick="applyEquipPreset('${def.id}')" class="flex-1 py-1 rounded-lg text-[10px] font-extrabold transition ${isActive ? def.activeBtn : 'bg-slate-800 hover:bg-slate-700 text-slate-200'}">${isActive ? '✓ 使用中' : '切換'}</button>
                      <button type="button" onclick="saveCurrentToEquipPreset('${def.id}')" title="將目前穿戴的 4 件鎖定為「${def.short}」預設組" class="px-1.5 py-1 rounded-lg bg-slate-800 hover:bg-amber-500/25 border border-slate-700 hover:border-amber-400/50 text-[10px] font-bold text-slate-300 hover:text-amber-200 transition">存現穿</button>
                      ${isCustom ? `<button type="button" onclick="resetEquipPresetToAuto('${def.id}')" title="重置為自動最強配裝" class="px-1.5 py-1 rounded-lg bg-slate-800 hover:bg-cyan-500/25 border border-slate-700 hover:border-cyan-400/50 text-[10px] font-bold text-cyan-300 transition">↺</button>` : ''}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Equipped 4 Slots (Collapsible Switchers) -->
          ${(() => {
            const slotEntries = Object.entries(EQUIP_SLOTS);
            const isOpen = equipSlotsExpanded;
            const equippedCount = slotEntries.filter(([slot]) => !!getEquipItemObj(slot)).length;
            const equippedSummary = slotEntries.map(([slot, info]) => {
              const it = getEquipItemObj(slot);
              return it ? `${info.label} ${it.tier} Lv.${it.lv}` : `${info.label} 未裝`;
            }).join(' · ');
            return `
              <div class="glass-card rounded-2xl p-3 border border-slate-800/80">
                <button type="button" onclick="toggleEquipSlotsPanel()" aria-expanded="${isOpen}" class="w-full flex items-center justify-between gap-2 text-left cursor-pointer group">
                  <div class="min-w-0">
                    <div class="flex items-center gap-1.5 text-xs font-bold text-slate-200 group-hover:text-white transition">
                      <i data-lucide="sliders-horizontal" class="w-3.5 h-3.5 text-indigo-300 shrink-0"></i>
                      <span>單件裝備更換</span>
                      <span class="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-mono text-slate-300">${equippedCount}/4</span>
                    </div>
                    <div class="text-[10px] text-slate-400 mt-0.5 truncate">${equippedSummary}</div>
                  </div>
                  <span class="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-800/90 border border-slate-700/70 text-[10px] font-semibold text-slate-300 group-hover:border-indigo-400/60 group-hover:text-white transition">
                    ${isOpen ? '收合' : '展開'}
                    <i data-lucide="${isOpen ? 'chevron-up' : 'chevron-down'}" class="w-3 h-3"></i>
                  </span>
                </button>
                ${isOpen ? `
                  <div class="grid grid-cols-2 gap-2 mt-2.5 pt-2.5 border-t border-slate-800/70">
                    ${slotEntries.map(([slot, info]) => {
                      const item = getEquipItemObj(slot);
                      const tInfo = item ? TIER_INFO[item.tier] : null;
                      const ownedSlotCount = EQUIPMENT_CATALOG.filter(e => e.slot === slot && getEquipSetCategory(e.setId) !== 'life' && (g.ownedEquip[e.id] || 0) > 0).length;
                      return `
                        <button type="button" onclick="openEquipSlotModal('${slot}')" class="glass-card rounded-xl p-2.5 border ${tInfo ? tInfo.cls : 'border-slate-800'} text-left w-full hover:border-indigo-400/70 hover:bg-slate-800/50 active:scale-[0.98] transition cursor-pointer">
                          <div class="flex items-center justify-between gap-1 text-[10px] text-slate-400">
                            <span class="flex items-center gap-1 min-w-0 truncate"><i data-lucide="${info.icon}" class="w-3 h-3 shrink-0"></i>${info.label}</span>
                            <span class="flex items-center gap-1 shrink-0">
                              ${tInfo ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-bold ${tInfo.badge}">${item.tier} Lv.${item.lv}${(item.ovLv || 0) > 0 ? ` ★+${item.ovLv}` : ''}</span>` : ''}
                              <span class="text-indigo-300 text-[10px] leading-none" title="點擊切換${info.label}">⇄</span>
                            </span>
                          </div>
                          <div class="font-bold text-xs text-white mt-1 truncate">${item ? esc(item.name) : '未裝備'}</div>
                          <div class="mt-1 flex flex-wrap">${item ? formatItemStatsHtml(item, item.lv) : `<span class="text-[10px] text-slate-500">${ownedSlotCount > 0 ? `點擊選擇（${ownedSlotCount} 件）` : '開箱解鎖造型'}</span>`}</div>
                        </button>
                      `;
                    }).join('')}
                  </div>
                ` : ''}
              </div>
            `;
          })()}

          <!-- Set-Based Armory (Only shows sets with at least 1 owned piece) -->
          <div class="glass-card rounded-2xl p-3.5 space-y-2.5">
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <div class="flex gap-1 flex-wrap">
                ${['ALL', 'B', 'A', 'S', 'SR', 'SSR'].map(t => `
                  <button onclick="setEquipTierFilter('${t}')" class="px-2 py-1 rounded-lg text-[11px] font-bold ${equipTierFilter === t ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-white'}">${t === 'ALL' ? '全部已取得' : t + '級'}</button>
                `).join('')}
              </div>
              <div class="flex items-center gap-1.5 flex-wrap">
                <button id="btn-equip-forge" onclick="openEquipForgeModal()" title="${(typeof canAccessEquipForge === 'function' && canAccessEquipForge()) ? '裝備星界超限與詞條重鑄' : '最高關卡達第 1,000 關解鎖'}" class="px-2.5 py-1 rounded-lg text-[11px] font-bold ${(typeof canAccessEquipForge === 'function' && canAccessEquipForge()) ? 'bg-fuchsia-500/20 border border-fuchsia-400/45 text-fuchsia-200 hover:bg-fuchsia-500/30' : 'lq-locked bg-slate-800/80 border border-slate-700 text-slate-400'} transition">✦ 超限重鑄${(g.abyssDust || 0) > 0 ? ` (${fmtNum(g.abyssDust)})` : ''}</button>
                <button id="btn-open-equip-codex" onclick="openEquipCodexModal()" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/25 transition">圖鑑加成 ${getEquipCodexBonusSummary().totalLv}/1000</button>
                <button id="btn-best-equip" onclick="openBestEquipModal()" class="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500/20 border border-amber-400/45 text-amber-200 hover:bg-amber-500/30 transition">一鍵最強</button>
                <button onclick="switchTab('codex'); setCodexSubtab('equip')" class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/25">圖鑑 (${totalOwnedCount}/100)</button>
              </div>
            </div>

            <div class="flex gap-1 flex-wrap pt-0.5">
              ${EQUIP_CATEGORIES.map(c => `
                <button type="button" onclick="setEquipCatFilter('${c.id}')" class="px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${equipCatFilter === c.id ? c.cls : 'bg-slate-800/80 border-slate-700/70 text-slate-400 hover:text-white'}">${c.label}</button>
              `).join('')}
            </div>

            <div class="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
              ${ownedSets.length === 0
                ? `<div class="text-center py-6 text-xs text-slate-500">目前篩選條件尚未取得任何套裝部位，可切換篩選或開啟裝備寶箱解鎖！</div>`
                : ownedSets.map(set => {
                    const tInfo = TIER_INFO[set.tier];
                    const items = EQUIPMENT_CATALOG.filter(e => e.setId === set.id);
                    const ownedItems = items.filter(e => (g.ownedEquip[e.id] || 0) > 0);
                    const eqCount = items.filter(e => g.equipped[e.slot] === e.id).length;
                    const isLifeSet = getEquipSetCategory(set.id) === 'life';
                    const activeCount = isLifeSet ? ownedItems.length : eqCount;
                    const isOpen = expandedSetIds[set.id] !== undefined ? expandedSetIds[set.id] : (isLifeSet ? equipCatFilter === 'life' : eqCount > 0);
                    const catObj = EQUIP_CATEGORY_MAP[getEquipSetCategory(set.id)] || EQUIP_CATEGORIES[1];
                    const cardBorder = isLifeSet
                      ? (ownedItems.length >= 2 ? 'border-emerald-500/55 bg-emerald-950/10' : 'border-emerald-500/25')
                      : (eqCount >= 2 ? tInfo.cls : 'border-slate-800');
                    return `
                      <div class="rounded-xl bg-obsidian-950/85 border ${cardBorder} overflow-hidden">
                        <div class="p-3 flex items-start justify-between gap-2 cursor-pointer" onclick="toggleSetCard('${set.id}')">
                          <div class="min-w-0 flex-1">
                            <div class="flex items-center gap-1.5 flex-wrap">
                              <span class="px-1.5 py-0.5 rounded text-[10px] font-bold ${tInfo.badge}">${set.tier}</span>
                              <span class="px-1.5 py-0.5 rounded text-[10px] font-bold border ${catObj.badge}">${catObj.short}</span>
                              <span class="text-xs font-extrabold text-white">【${esc(set.name)}】</span>
                              <span class="text-[10px] text-slate-400">${esc(set.role)}</span>
                              <span class="text-[10px] text-cyan-300 font-semibold">${ownedItems.length}/4 已取得</span>
                              ${!isLifeSet && eqCount > 0 ? `<span class="text-[10px] text-emerald-300 font-bold">· 穿戴 ${eqCount}</span>` : ''}
                            </div>
                            <div class="mt-1.5 space-y-1 text-[11px] leading-snug">
                              <div class="${activeCount >= 2 ? (isLifeSet ? 'text-emerald-300 font-semibold' : 'text-cyan-300 font-semibold') : 'text-slate-400'}">
                                <span class="inline-block px-1 py-0.5 rounded bg-slate-800/90 text-slate-300 text-[10px] mr-1">2件</span><span class="${activeCount >= 2 ? 'text-slate-200' : 'text-slate-400'}">${colorizeStatText(set.desc2)}</span>
                              </div>
                              <div class="${activeCount >= 4 ? 'text-amber-300 font-semibold' : 'text-slate-400'}">
                                <span class="inline-block px-1 py-0.5 rounded bg-slate-800/90 text-slate-300 text-[10px] mr-1">4件</span>${esc(set.desc4)}
                              </div>
                            </div>
                          </div>
                          <div class="flex items-center gap-1.5 shrink-0 pt-0.5">
                            ${isLifeSet
                              ? `<span class="px-2 py-1 rounded-lg text-[10px] font-bold border ${ownedItems.length >= 2 ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300/90'}">${ownedItems.length >= 2 ? '🌿 自動生效中' : `🌿 副槽持有 ${ownedItems.length}/4`}</span>`
                              : `<button onclick="event.stopPropagation(); equipNamedSet('${set.id}')" class="px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-[10px] font-bold text-white">一鍵穿套</button>`}
                            <i data-lucide="${isOpen ? 'chevron-up' : 'chevron-down'}" class="w-4 h-4 text-slate-400"></i>
                          </div>
                        </div>
                        ${isOpen ? `
                          <div class="px-2.5 pb-2.5 pt-1.5 border-t border-slate-800/80 space-y-1.5">
                            ${items.map(e => {
                              const lv = g.ownedEquip[e.id] || 0;
                              const isEq = g.equipped[e.slot] === e.id;
                              const isLifeMounted = isLifeSet && bestLifeUI.mountedIds.includes(e.id);
                              const sInfo = EQUIP_SLOTS[e.slot];
                              if (lv === 0) {
                                return `
                                  <div class="p-2 rounded-lg bg-obsidian-900/60 border border-slate-800/70 flex items-center justify-between gap-2 opacity-60">
                                    <div class="min-w-0">
                                      <div class="flex items-center gap-1.5">
                                        <i data-lucide="lock" class="w-3 h-3 text-slate-500 shrink-0"></i>
                                        <span class="text-xs font-bold text-slate-400">???（${sInfo.label}尚未取得）</span>
                                      </div>
                                      <div class="text-[10px] text-slate-500 mt-0.5">${getTierUnlockText(e.tier)}</div>
                                    </div>
                                    <span class="text-[10px] text-slate-500 shrink-0">未解鎖</span>
                                  </div>
                                `;
                              }
                              const ovLv = getEquipOverlimitLv(e.id);
                              return `
                                <div class="p-2 rounded-lg bg-obsidian-900/90 flex items-center justify-between gap-2">
                                  <div class="min-w-0">
                                    <div class="flex items-center gap-1.5">
                                      <i data-lucide="${sInfo.icon}" class="w-3 h-3 text-slate-400 shrink-0"></i>
                                      <span class="text-xs font-bold text-white truncate">${esc(e.name)}</span>
                                      <span class="text-[10px] ${ovLv > 0 ? 'text-fuchsia-300' : (lv === 10 ? 'text-amber-300' : 'text-indigo-300')} font-bold">Lv.${lv}${ovLv > 0 ? ` ★+${ovLv}` : (lv === 10 ? ' MAX' : '/10')}</span>
                                    </div>
                                    <div class="mt-0.5 flex flex-wrap">${formatItemStatsHtml(e, lv)}</div>
                                  </div>
                                  <div class="flex items-center gap-1 shrink-0">
                                    ${(typeof canAccessEquipForge === 'function' && canAccessEquipForge()) ? `<button onclick="openEquipForgeModal('${e.id}')" class="px-2 py-1 rounded-lg text-[10px] font-bold bg-fuchsia-500/15 hover:bg-fuchsia-500/30 border border-fuchsia-400/40 text-fuchsia-200" title="星界超限與詞條重鑄">✦</button>` : ''}
                                    ${isLifeSet
                                      ? `<span class="px-2 py-1 rounded-lg text-[10px] font-bold border ${isLifeMounted ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200' : 'bg-teal-500/15 border-teal-400/35 text-teal-200'}">${isLifeMounted ? '🌿 副槽啟用中' : '🌿 收藏光環'}</span>`
                                      : `<button onclick="equipOwnedItem('${e.id}')" class="px-2.5 py-1 rounded-lg text-[10px] font-bold ${isEq ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 hover:bg-indigo-600 text-white'}">${isEq ? '穿戴中' : '換裝'}</button>`}
                                  </div>
                                </div>
                              `;
                            }).join('')}
                          </div>
                        ` : ''}
                      </div>
                    `;
                  }).join('')}
            </div>
          </div>
        `;
      } else if (battleDrawerTab === 'artifacts') {
        if (g.prestiges < 1) {
          const pct = Math.min(100, Math.round((g.maxStage / 100) * 100));
          box.innerHTML = `
            <div class="glass-card rounded-2xl p-6 text-center space-y-3 border-purple-500/30">
              <i data-lucide="lock" class="w-10 h-10 text-purple-400 mx-auto"></i>
              <h4 class="text-base font-bold text-white">遠古聖物殿堂（${ARTIFACT_CATALOG.length} 件獨特強化）</h4>
              <p class="text-xs text-slate-400 leading-relaxed">推進至 <strong class="text-amber-300">第 100 關</strong> 並完成你的第一次【輪迴轉生】後正式解鎖！聖物不分稀有度，保證只抽未擁有的新聖物，抽到後直接自由點升級。</p>
              <div class="max-w-xs mx-auto">
                <div class="flex justify-between text-xs text-slate-400 mb-1"><span>解鎖進度</span><span>${g.maxStage} / 100 關</span></div>
                <div class="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden"><div class="h-full bg-purple-500 rounded-full" style="width:${pct}%"></div></div>
              </div>
              ${g.stage >= 100 ? `<button onclick="openPrestigeConfirm()" class="px-5 py-2.5 rounded-xl bg-amber-500 text-obsidian-950 font-extrabold text-sm">立即轉生解鎖聖物 (+${calcPrestigeRelics()} 聖物點)</button>` : ''}
            </div>
          `;
        } else {
          const ownedCnt = getOwnedArtifactCount();
          const totalArtCnt = ARTIFACT_CATALOG.length;
          const allUnowned = ARTIFACT_CATALOG.filter(a => !(g.artifacts[a.id] > 0));
          const availUnowned = getAvailableUnownedArtifacts();
          const poolWaiting = allUnowned.length > 0 && availUnowned.length === 0;
          const nextArtStage = poolWaiting ? Math.min(...allUnowned.map(a => a.unlockStage || 3000)) : 0;
          const discCost = getDiscoverArtifactCost();
          const ocUnlocked = (g.maxStage || 1) >= ARTIFACT_OVERDRIVE_UNLOCK_STAGE;
          const totalOcLv = getTotalArtifactOverdriveLv();
          const ocTeamMult = getArtifactOverdriveTeamMult();
          box.innerHTML = `
            <div class="glass-card rounded-2xl p-4 border-purple-500/40 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <h4 class="font-bold text-white text-sm flex items-center">探索新聖物 (${ownedCnt} / ${totalArtCnt})${infoTipBtn('battle_artifacts')}</h4>
                <button onclick="discoverNewArtifact()" class="px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 ${!poolWaiting && ownedCnt < totalArtCnt && g.relics >= discCost ? 'bg-violet-600 hover:bg-violet-500 text-white' : 'bg-slate-800 text-slate-500'}">
                  ${ownedCnt >= totalArtCnt ? '已全收集' : (poolWaiting ? `${nextArtStage.toLocaleString()}關解鎖下一波` : `抽取新聖物 (${fmtNum(discCost)})`)}
                </button>
              </div>
              ${poolWaiting ? `<div class="text-[11px] text-amber-300/90 bg-amber-500/10 border border-amber-500/30 rounded-lg px-2.5 py-1.5">已收齊當前階段全部聖物！剩餘 ${allUnowned.length} 件將於突破第 ${nextArtStage.toLocaleString()} 關後開放抽取。</div>` : ''}
              <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs flex-wrap">
                <div class="text-slate-300">
                  <span class="font-bold ${ocUnlocked ? 'text-cyan-300' : 'text-slate-400'}">⚡ 聖物星界超頻</span>
                  <span class="text-[11px] text-slate-400 ml-1">${ocUnlocked ? `(${getAwakenedArtifactCount()}/30 覺醒 · 共鳴 ${fmtMultCompact(ocTeamMult)})` : '（第 5,000 關解鎖）'}</span>
                </div>
                <button id="btn-artifact-overdrive" onclick="openArtifactOverdriveModal()" class="px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition ${ocUnlocked ? 'bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-cyan-200' : 'lq-locked bg-slate-800/80 border border-slate-700 text-slate-400'}">
                  ${ocUnlocked ? `⚡ 超頻殿堂 (✦${fmtNum(g.abyssDust || 0)})` : '🔒 5,000關解鎖'}
                </button>
              </div>
              ${(() => {
                const singSum = typeof getSingularitySummary === 'function' ? getSingularitySummary() : { unlocked: false, cores: 0, totalCoreLv: 0 };
                return `
                  <div class="flex items-center justify-between gap-2 pt-2 border-t border-slate-800 text-xs flex-wrap">
                    <div class="text-slate-300">
                      <span class="font-bold ${singSum.unlocked ? 'text-amber-300' : 'text-slate-400'}">🌌 星界奇點殿堂</span>
                      <span class="text-[11px] text-slate-400 ml-1">${singSum.unlocked ? `(🪙${fmtNum(singSum.cores)} 核 · 總 ${singSum.totalCoreLv} 階)` : '（第 10,000 關解鎖）'}</span>
                    </div>
                    <button id="btn-artifact-singularity" onclick="openSingularityVaultModal()" class="px-3 py-1.5 rounded-lg text-[11px] font-extrabold transition ${singSum.unlocked ? 'bg-gradient-to-r from-amber-500/20 to-fuchsia-500/20 hover:from-amber-500/30 hover:to-fuchsia-500/30 border border-amber-400/50 text-amber-200' : 'lq-locked bg-slate-800/80 border border-slate-700 text-slate-400'}">
                      ${singSum.unlocked ? `🌌 奇點殿堂 (🪙${fmtNum(singSum.cores)})` : '🔒 10,000關解鎖'}
                    </button>
                  </div>
                `;
              })()}
              <div class="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                <span class="text-slate-400">已轉生 ${g.prestiges} 次 · 目前可轉生聖物點：+${fmtNum(calcPrestigeRelics())}</span>
                <button onclick="openPrestigeConfirm()" class="px-3 py-1.5 rounded-lg font-bold ${calcPrestigeRelics() > 0 ? 'bg-amber-500 text-obsidian-950' : 'bg-slate-800 text-slate-500'}">執行轉生</button>
              </div>
            </div>

            <div class="flex items-center justify-between">
              <span class="text-xs text-slate-400">聖物批量強化</span>
              <div class="inline-flex gap-1 bg-obsidian-900 p-0.5 rounded-lg border border-slate-800">
                ${[1, 10, 100, 'MAX'].map(m => `<button onclick="setArtBuyMult(${typeof m === 'string' ? `'${m}'` : m})" class="px-2.5 py-1 rounded text-[11px] font-bold ${artBuyMult === m ? 'bg-purple-500 text-white' : 'text-slate-400 hover:text-slate-200'}">${m === 'MAX' ? 'MAX' : `x${m}`}</button>`).join('')}
              </div>
            </div>

            <div data-scroll-keep="artifacts-list" class="space-y-2 max-h-[440px] overflow-y-auto pr-1">
              ${(() => {
                const ownedArts = ARTIFACT_CATALOG.filter(a => (g.artifacts[a.id] || 0) > 0);
                if (ownedArts.length === 0) {
                  return `<div class="glass-card rounded-2xl p-6 text-center text-xs text-slate-400">點擊上方「抽取新聖物」解鎖你的第一件遠古聖物！</div>`;
                }
                const upgradableArts = ownedArts.filter(a => (g.artifacts[a.id] || 0) < getArtifactMaxLv(a));
                const maxedArts = ownedArts.filter(a => (g.artifacts[a.id] || 0) >= getArtifactMaxLv(a));
                const renderArtCard = (a, isMaxedCard = false) => {
                  const lv = g.artifacts[a.id];
                  const aMax = getArtifactMaxLv(a);
                  const isMax = lv >= aMax;
                  const aBulk = calcArtifactBulkCost(a, lv, artBuyMult, g.relics);
                  const ocLv = getArtifactOverdriveLv(a.id);
                  const ocMult = getArtifactOverdriveSingleMult(ocLv);
                  const awObj = (ocLv >= 5 && typeof ARTIFACT_OC5_AWAKENINGS !== 'undefined') ? ARTIFACT_OC5_AWAKENINGS[a.id] : null;
                  const ocCost = ocUnlocked && ocLv < 5 ? getArtifactOverdriveCost(a, ocLv) : null;
                  const canOc = !!(ocCost && (g.abyssDust || 0) >= ocCost.dust && g.relics >= ocCost.relics);
                  return `
                    <div class="glass-card rounded-xl p-3 flex items-center justify-between gap-2.5 ${isMaxedCard ? 'opacity-75' : ''} ${ocLv >= 5 ? 'border-amber-400/40' : ''}">
                      <div class="flex items-center gap-2.5 min-w-0">
                        <div class="w-9 h-9 rounded-lg ${ocLv >= 5 ? 'bg-amber-500/20 text-amber-300' : 'bg-purple-500/15 text-purple-300'} flex items-center justify-center shrink-0"><i data-lucide="${a.icon}" class="w-4 h-4"></i></div>
                        <div class="min-w-0">
                          <div class="flex items-center gap-1.5 flex-wrap">
                            <span class="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300">${a.cat}</span>
                            <span class="font-bold text-sm text-white truncate">${esc(a.name)}</span>
                            <span class="text-xs font-bold text-violet-300">Lv.${fmtNum(lv)}${a.maxLv > 0 ? ` / ${aMax}` : ''}</span>
                            ${ocLv >= 5 ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/25 border border-amber-400/45 text-amber-300 font-mono font-extrabold">✨ OC+5</span>` : (ocLv > 0 ? `<span class="text-[10px] px-1.5 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/45 text-cyan-200 font-mono font-extrabold">OC+${ocLv}</span>` : '')}
                          </div>
                          <div class="text-[11px] text-slate-400 mt-0.5">${colorizeStatText(a.desc)}</div>
                          <div class="text-[10px] text-emerald-300 font-semibold mt-0.5">${formatArtifactCurrentBonus(a, lv)}${ocLv > 0 ? ` <span class="text-cyan-300">(×${ocMult.toFixed(2)})</span>` : ''}${awObj ? ` <span class="text-amber-300">· 覺醒「${esc(awObj.name)}」</span>` : ''}</div>
                        </div>
                      </div>
                      <div class="flex flex-col items-end gap-1 shrink-0">
                        <button onclick="upgradeArtifact('${a.id}')" ${isMax ? 'disabled' : ''} class="px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 ${isMax ? 'bg-emerald-500/20 text-emerald-300' : g.relics >= aBulk.cost ? 'bg-purple-600 hover:bg-purple-500 text-white' : 'bg-slate-800 text-slate-500'}">
                          ${isMax ? (a.maxLv > 0 ? 'MAX' : '極限') : `+${aBulk.levels}<br><span class="text-violet-200">${fmtNum(aBulk.cost)}</span>`}
                        </button>
                        ${ocUnlocked ? `
                          <button onclick="upgradeArtifactOverdrive('${a.id}')" ${ocLv >= 5 ? 'disabled' : ''} title="${ocCost ? `需 ${fmtNum(ocCost.relics)} 聖物點 ＋ ✦${fmtNum(ocCost.dust)} 星塵` : (awObj ? `已覺醒：${awObj.name} — ${awObj.desc}` : '已達 OC+5 滿階')}" class="px-2 py-0.5 rounded-lg text-[10px] font-extrabold transition ${ocLv >= 5 ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40' : canOc ? 'bg-cyan-500/25 hover:bg-cyan-500/40 border border-cyan-400/50 text-cyan-200' : 'bg-slate-800 text-slate-400'}">
                            ${ocLv >= 5 ? '✨已覺醒' : `⚡OC+${ocLv + 1}`}
                          </button>
                        ` : ''}
                      </div>
                    </div>
                  `;
                };
                let html = upgradableArts.map(a => renderArtCard(a, false)).join('');
                if (maxedArts.length > 0) {
                  html += `
                    <button type="button" onclick="toggleMaxedArtifactsSection()" aria-expanded="${maxedArtifactsExpanded}" class="w-full mt-2 px-3 py-1.5 rounded-lg bg-slate-900/75 border border-slate-800/90 hover:border-slate-700 text-[11px] font-semibold text-slate-400 hover:text-slate-200 flex items-center justify-between transition">
                      <span>已滿等聖物 (${maxedArts.length})</span>
                      <span>${maxedArtifactsExpanded ? '收合 ▾' : '展開 ▸'}</span>
                    </button>
                  `;
                  if (maxedArtifactsExpanded) {
                    html += maxedArts.map(a => renderArtCard(a, true)).join('');
                  }
                }
                return html;
              })()}
            </div>
          `;
        }
      } else if (battleDrawerTab === 'skills') {
        const sp = getAvailableSkillPoints();
        const branches = ['自律覺醒流', '武士疾風流', '軍團統帥流', '深淵掠奪流'];
        if (!SKILL_BRANCH_META[selectedSkillBranch]) selectedSkillBranch = g.prestiges >= 1 ? '武士疾風流' : '自律覺醒流';
        if (g.prestiges < 1 && SKILL_BRANCH_META[selectedSkillBranch].currency === 'sp' && sp.apTotal > 0 && !box.dataset.branchPicked) {
          selectedSkillBranch = '自律覺醒流';
        }
        const meta = SKILL_BRANCH_META[selectedSkillBranch];
        const isCombatLocked = meta.currency === 'sp' && g.prestiges < 1;
        const brSpent = getBranchSpentPoints(selectedSkillBranch);
        const nodes = SKILL_TREE_CATALOG.filter(s => s.branch === selectedSkillBranch);
        const t1 = nodes.filter(n => n.tier === 1);
        const t2 = nodes.filter(n => n.tier === 2);
        const t3 = nodes.filter(n => n.tier === 3);
        const t4 = nodes.filter(n => n.tier === 4);

        const renderChip = (sk, wide = false) => {
          const lv = g.skillsTree[sk.id] || 0;
          const isMax = sk.maxLv > 0 && lv >= sk.maxLv;
          const reqPts = SKILL_TIER_REQ[sk.tier] || 0;
          const tierUnlocked = !isCombatLocked && brSpent >= reqPts;
          const cost = getSkillUpgradeCost(sk, lv);
          const avail = sk.currency === 'ap' ? sp.apFree : sp.free;
          const canBuy = tierUnlocked && !isMax && avail >= cost;
          const curVal = getSkillNodeVal(sk, lv, false);
          const curVal2 = getSkillNodeVal(sk, lv, true);
          const nxtVal = getSkillNodeVal(sk, lv + 1, false);
          const nxtVal2 = getSkillNodeVal(sk, lv + 1, true);
          const effectText = lv > 0 ? sk.fmt(curVal, curVal2, lv) : `Lv.1：${sk.fmt(nxtVal, nxtVal2, 1)}`;
          const unit = sk.currency === 'ap' ? 'AP' : 'SP';
          const borderCol = lv > 0 ? meta.color : (tierUnlocked ? 'rgba(100,116,139,0.55)' : 'rgba(51,65,85,0.45)');
          const boxGlow = lv > 0 ? `0 0 14px ${meta.glow}` : 'none';
          const maxAff = sk.isOverflow ? Math.floor(avail / Math.max(1, cost)) : 0;
          const topActionHtml = (sk.isOverflow && tierUnlocked)
            ? `<span class="text-[9.5px] font-mono text-slate-400 shrink-0">${cost} ${unit}/級</span>`
            : `<button onclick="upgradeSkillNode('${sk.id}')" ${!tierUnlocked || isMax ? 'disabled' : ''} class="px-2 py-1 rounded-lg text-[10px] font-extrabold shrink-0 transition ${isMax ? 'bg-emerald-500/20 text-emerald-300' : canBuy ? 'text-obsidian-950 hover:brightness-110' : 'bg-slate-800 text-slate-500'}" style="${canBuy ? `background:${meta.color}` : ''}">
                  ${isMax ? 'MAX' : !tierUnlocked ? `需${reqPts}點` : `${cost} ${unit}`}
                </button>`;
          const overflowBtnsHtml = (sk.isOverflow && tierUnlocked)
            ? `<div class="grid grid-cols-3 gap-1.5 mt-2">
                <button onclick="upgradeSkillNode('${sk.id}', 1)" ${avail >= cost ? '' : 'disabled'} class="py-1 px-1 rounded-lg text-[10px] font-extrabold transition ${avail >= cost ? 'text-obsidian-950 hover:brightness-110' : 'bg-slate-800 text-slate-500'}" style="${avail >= cost ? `background:${meta.color}` : ''}">+1 · ${cost}${unit}</button>
                <button onclick="upgradeSkillNode('${sk.id}', 10)" ${avail >= cost * 10 ? '' : 'disabled'} class="py-1 px-1 rounded-lg text-[10px] font-extrabold transition ${avail >= cost * 10 ? 'text-obsidian-950 hover:brightness-110' : 'bg-slate-800 text-slate-500'}" style="${avail >= cost * 10 ? `background:${meta.color}` : ''}">+10 · ${fmtNum(cost * 10)}${unit}</button>
                <button onclick="upgradeSkillNode('${sk.id}', 'MAX')" ${maxAff > 0 ? '' : 'disabled'} class="py-1 px-1 rounded-lg text-[10px] font-extrabold transition truncate ${maxAff > 0 ? 'bg-gradient-to-r from-amber-400 to-fuchsia-400 text-obsidian-950 hover:brightness-110' : 'bg-slate-800 text-slate-500'}">MAX${maxAff > 0 ? ` (+${fmtNum(maxAff)})` : ''}</button>
              </div>`
            : '';
          return `
            <div class="pcb-chip pcb-pin-left pcb-pin-right rounded-xl p-2.5 bg-obsidian-950/92 border ${wide ? 'max-w-[300px] mx-auto w-full' : ''} ${!tierUnlocked ? 'opacity-60' : ''}" style="border-color:${borderCol}; box-shadow:${boxGlow}">
              <div class="flex items-start justify-between gap-1.5">
                <div class="min-w-0">
                  <div class="flex items-center gap-1 flex-wrap">
                    ${sk.isOverflow ? `<span class="text-[9px] px-1.5 py-0.5 rounded font-extrabold bg-fuchsia-500/30 text-fuchsia-200 border border-fuchsia-400/50">∞ 溢出</span>` : sk.isKeystone ? `<span class="text-[9px] px-1.5 py-0.5 rounded font-extrabold text-obsidian-950" style="background:${meta.color}">終極</span>` : `<span class="text-[9px] px-1 py-0.5 rounded bg-slate-800 text-slate-300 font-mono">T${sk.tier}</span>`}
                    <span class="text-xs font-extrabold text-white truncate">${esc(sk.name)}</span>
                  </div>
                  <div class="text-[10px] font-mono mt-0.5" style="color:${lv > 0 ? meta.color : '#94A3B8'}">Lv.${fmtNum(lv)} / ${sk.maxLv > 0 ? sk.maxLv : '∞'}</div>
                </div>
                ${topActionHtml}
              </div>
              <div class="text-[10px] text-slate-300 mt-1.5 leading-snug">${colorizeStatText(effectText)}</div>
              ${overflowBtnsHtml}
              ${sk.milestones ? `
                <div class="mt-1.5 pt-1.5 border-t border-slate-800/80 space-y-0.5">
                  ${sk.milestones.map(msItem => {
                    const hit = lv >= msItem.lv;
                    return `<div class="text-[9.5px] flex items-center gap-1 ${hit ? 'font-bold' : 'text-slate-500'}" style="${hit ? `color:${meta.color}` : ''}">${hit ? '✦' : '🔒'} Lv.${msItem.lv}：${esc(msItem.text)}</div>`;
                  }).join('')}
                </div>
              ` : ''}
            </div>
          `;
        };

        const traceBus = (fromTier, toTier, shape) => {
          const req = SKILL_TIER_REQ[toTier];
          const active = !isCombatLocked && brSpent >= req;
          const stroke = active ? meta.color : '#334155';
          const dash = active ? '' : 'stroke-dasharray="4 4"';
          const filter = active ? `drop-shadow(0 0 4px ${meta.color})` : 'none';
          let paths = '';
          if (shape === '2to2') {
            paths = `
              <path d="M 75 0 L 75 13 L 150 13 L 150 28 M 225 0 L 225 13 L 150 13" fill="none" stroke="${stroke}" stroke-width="2" ${dash}/>
              <path d="M 150 13 L 150 21 L 75 21 L 75 34 M 150 21 L 225 21 L 225 34" fill="none" stroke="${stroke}" stroke-width="2" ${dash}/>
              <circle cx="75" cy="0" r="3" fill="${stroke}"/><circle cx="225" cy="0" r="3" fill="${stroke}"/>
              <circle cx="150" cy="17" r="3.5" fill="${active ? '#FFFFFF' : '#475569'}" stroke="${stroke}" stroke-width="1.5"/>
              <circle cx="75" cy="34" r="3" fill="${stroke}"/><circle cx="225" cy="34" r="3" fill="${stroke}"/>
            `;
          } else if (shape === '2to1') {
            paths = `
              <path d="M 75 0 L 75 16 L 150 22 L 150 34 M 225 0 L 225 16 L 150 22" fill="none" stroke="${stroke}" stroke-width="2" ${dash}/>
              <circle cx="75" cy="0" r="3" fill="${stroke}"/><circle cx="225" cy="0" r="3" fill="${stroke}"/>
              <circle cx="150" cy="22" r="3.5" fill="${active ? '#FFFFFF' : '#475569'}" stroke="${stroke}" stroke-width="1.5"/>
              <circle cx="150" cy="34" r="3" fill="${stroke}"/>
            `;
          } else {
            paths = `
              <path d="M 150 0 L 150 34" fill="none" stroke="${stroke}" stroke-width="2.5" ${dash}/>
              <circle cx="150" cy="0" r="3" fill="${stroke}"/>
              <circle cx="150" cy="17" r="4" fill="${active ? '#FFFFFF' : '#475569'}" stroke="${stroke}" stroke-width="1.5"/>
              <circle cx="150" cy="34" r="3.5" fill="${stroke}"/>
            `;
          }
          return `
            <div class="relative h-9 flex items-center justify-center my-0.5">
              <svg viewBox="0 0 300 34" class="w-full h-full overflow-visible" style="filter:${filter}">${paths}</svg>
              <span class="absolute px-2 py-0.5 rounded-full text-[9px] font-bold border ${active ? 'bg-obsidian-950 text-white' : 'bg-obsidian-950/95 text-slate-400 border-slate-700'}" style="${active ? `border-color:${meta.color}; color:${meta.color}` : ''}">
                T${toTier} ${active ? '電路已導通' : `需投入 ${req} 點 (${brSpent}/${req})`}
              </span>
            </div>
          `;
        };

        box.innerHTML = `
          <!-- Dual-Currency Transparent Header -->
          <div class="grid grid-cols-2 gap-2">
            <div class="glass-card rounded-xl p-2.5 border-cyan-500/30 space-y-1">
              <div class="flex items-center justify-between gap-1">
                <span class="text-[11px] font-bold text-indigo-300">天賦點 (SP)</span>
                <button onclick="resetSkillTree('sp')" class="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300">重置</button>
              </div>
              <div class="text-base font-extrabold text-white font-mono truncate">${fmtNum(sp.free)} <span class="text-[11px] text-slate-400 font-normal">/ ${fmtNum(sp.total)}</span></div>
              <div class="text-[10px] text-slate-400 flex items-center">取得方式${infoTipBtn('battle_sp')}</div>
            </div>
            <div class="glass-card rounded-xl p-2.5 border-emerald-500/35 space-y-1">
              <div class="flex items-center justify-between gap-1">
                <span class="text-[11px] font-bold text-emerald-300">自律專屬點 (AP)</span>
                <button onclick="resetSkillTree('ap')" class="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300">重置</button>
              </div>
              <div class="text-base font-extrabold text-white font-mono truncate">${fmtNum(sp.apFree)} <span class="text-[11px] text-slate-400 font-normal">/ ${fmtNum(sp.apTotal)}</span></div>
              <div class="text-[10px] text-slate-400 flex items-center">取得方式${infoTipBtn('battle_ap')}</div>
            </div>
          </div>

          <!-- 4 Color-Coded Circuit Branch Selector -->
          <div class="grid grid-cols-4 gap-1.5">
            ${branches.map(br => {
              const bm = SKILL_BRANCH_META[br];
              const act = selectedSkillBranch === br;
              const locked = bm.currency === 'sp' && g.prestiges < 1;
              const pts = getBranchSpentPoints(br);
              return `
                <button onclick="selectSkillBranch('${br}')" class="py-1.5 px-1 rounded-xl border text-center transition ${act ? 'bg-obsidian-950 font-extrabold' : 'bg-obsidian-900/70 border-slate-800 text-slate-400 hover:text-slate-200'}" style="${act ? `border-color:${bm.color}; color:${bm.color}; box-shadow:0 0 10px ${bm.glow}` : ''}">
                  <div class="text-[11px] leading-tight truncate">${locked ? '🔒' : ''}${bm.short}</div>
                  <div class="text-[9px] font-mono opacity-80 mt-0.5">${pts} ${bm.currency.toUpperCase()}</div>
                </button>
              `;
            }).join('')}
          </div>

          <!-- 3 Dual-Branch Resonance Synergies -->
          ${(() => {
            const syn = getSkillSynergyStatus();
            const pills = [
              { ok: syn.samLegion,  name: '人機合一', req: `武${syn.sam}/35 · 軍${syn.leg}/35`, desc: '暴擊縮英雄大招CD', col: '#A855F7' },
              { ok: syn.samLooter,  name: '一閃收割', req: `武${syn.sam}/18 · 掠${syn.loot}/18`, desc: '超殺小怪金幣+50%', col: '#FBBF24' },
              { ok: syn.legionLife, name: '真實超載', req: `軍${syn.leg}/35 · 律${syn.life}/20`, desc: '沒開Buff也吃35%', col: '#34D399' }
            ];
            return `
              <div class="grid grid-cols-3 gap-1.5">
                ${pills.map(p => `
                  <div onclick="openSkillGlossaryModal()" class="cursor-pointer rounded-lg px-2 py-1.5 border text-center transition hover:brightness-110 ${p.ok ? 'bg-obsidian-950' : 'bg-obsidian-900/50 border-slate-800 opacity-75'}" style="${p.ok ? `border-color:${p.col}; box-shadow:0 0 8px ${p.col}44` : ''}" title="點擊查看完整說明">
                    <div class="text-[10px] font-extrabold truncate" style="color:${p.ok ? p.col : '#94A3B8'}">${p.ok ? '⚡' : '🔒'}${p.name}</div>
                    <div class="text-[8.5px] text-slate-400 font-mono truncate">${p.req}</div>
                    <div class="text-[8.5px] text-slate-300 truncate">${p.desc}</div>
                  </div>
                `).join('')}
              </div>
            `;
          })()}

          <!-- Cyberpunk Circuit Board (PCB) Pyramid -->
          <div data-scroll-keep="skills-pcb" class="pcb-board rounded-2xl p-3 border space-y-1 max-h-[430px] overflow-y-auto" style="border-color:${meta.color}55; background-color:#060A15">
            <div class="flex items-center justify-between gap-2 pb-2 mb-1 border-b border-slate-800/80">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${meta.color}; box-shadow:0 0 8px ${meta.color}"></span>
                <span class="text-xs font-extrabold whitespace-nowrap shrink-0" style="color:${meta.color}">${selectedSkillBranch}</span>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button onclick="openSkillGlossaryModal()" class="px-1.5 py-0.5 rounded-full bg-slate-800/90 hover:bg-slate-700 border border-slate-600/70 text-[9.5px] font-bold text-slate-200">? 名詞說明</button>
                <span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-900 border border-slate-700 shrink-0" style="color:${meta.color}">已投入 ${brSpent} ${meta.currency.toUpperCase()}</span>
              </div>
            </div>

            ${isCombatLocked ? `
              <div class="p-2.5 mb-2 rounded-xl bg-amber-500/10 border border-amber-500/35 text-[11px] text-amber-200 text-center">
                🔒 戰鬥三大流派將於【第 100 關首次轉生】後解鎖並贈送 3 SP（可先切換至最左側翠綠色「自律覺醒」立即使用 AP！）
              </div>
            ` : ''}

            <!-- Row 1: Tier 1 (2 Chips) -->
            <div class="grid grid-cols-2 gap-2.5">
              ${t1.map(n => renderChip(n)).join('')}
            </div>

            ${traceBus(1, 2, '2to2')}

            <!-- Row 2: Tier 2 (2 Chips) -->
            <div class="grid grid-cols-2 gap-2.5">
              ${t2.map(n => renderChip(n)).join('')}
            </div>

            ${traceBus(2, 3, '2to1')}

            <!-- Row 3: Tier 3 (1 Mastery Chip) -->
            <div>
              ${t3.map(n => renderChip(n, true)).join('')}
            </div>

            ${traceBus(3, 4, '1to1')}

            <!-- Row 4: Tier 4 (Keystone / Overflow Chips) -->
            <div class="space-y-2">
              ${t4.map(n => renderChip(n, true)).join('')}
            </div>
          </div>
        `;
      } else if (battleDrawerTab === 'bounty') {
        const lb = getLifeBuffSummary();
        const hb = getHealthStreakBuffs();
        const st = state.player.stats || {};
        const streakDays = getTotalStreakDays();
        const streakMult = getStreakDamageMult();
        const activeSets = getActiveNamedSets();
        const sp = getAvailableSkillPoints();
        const artCount = getOwnedArtifactCount();
        const fmtRemain = (sec) => {
          const m = Math.floor(sec / 60), s = sec % 60;
          return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        };



        const streakRows = [
          { icon: '💧', label: '飲水連勝', days: hb.waterDays, val: `武士攻擊速度 +${(hb.apsBonus * 100).toFixed(1)}%`, col: 'text-cyan-300', act: "switchTab('health'); setHealthSubtab('water_diet')" },
          { icon: '🍱', label: '飲食連勝', days: hb.dietDays, val: `金幣掉落 ${fmtBonusLabel(hb.dietGoldBonus)}`, col: 'text-amber-300', act: "switchTab('health'); setHealthSubtab('water_diet')" },
          { icon: '🔥', label: '運動連勝', days: hb.workoutDays, val: `全隊傷害 ${fmtBonusLabel(hb.dmgBonus)}`, col: 'text-rose-300', act: "switchTab('health'); setHealthSubtab('workout')" },
          { icon: '📖', label: '日記連勝', days: hb.journalDays, val: `暴擊傷害 ${fmtBonusLabel(hb.journalCritDmg)}`, col: 'text-orange-300', act: "switchTab('review')" }
        ];

        box.innerHTML = `
          <!-- 1. Instant Timed Life Buffs (Overload / Fury / Gold Rush) -->
          <div class="glass-card rounded-2xl p-3.5 space-y-2">
            <div class="flex items-center justify-between">
              <div class="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5"><i data-lucide="zap" class="w-4 h-4 ${lb.anyBoostActive || lb.goldRushActive ? 'text-amber-300' : 'text-slate-500'}"></i>即時自律爆發祝福</div>
              <span class="text-[10px] font-mono ${lb.anyBoostActive ? 'text-rose-300 font-bold' : 'text-slate-500'}">${lb.anyBoostActive ? `總傷 ${fmtMultCompact(lb.dmgMult)}` : '未啟動'}</span>
            </div>
            <div class="grid grid-cols-3 gap-1.5 text-center">
              <div class="p-2 rounded-xl bg-obsidian-950/85 border ${lb.overloadActive ? 'border-rose-400/55' : 'border-slate-800'}">
                <div class="text-[10px] font-bold text-rose-300">自律超載 ${lb.overloadActive ? fmtMultCompact(lb.overloadMult) : ''}</div>
                <div class="font-mono text-xs font-extrabold mt-0.5 ${lb.overloadActive ? 'text-white' : 'text-slate-500'}">${lb.overloadActive ? fmtRemain(lb.overloadSec) : '未啟動'}</div>
              </div>
              <div class="p-2 rounded-xl bg-obsidian-950/85 border ${lb.furyActive ? 'border-orange-400/65' : 'border-slate-800'}">
                <div class="text-[10px] font-bold text-orange-300">狂暴 ${lb.furyActive ? fmtMultCompact(lb.furyMult) : ''}</div>
                <div class="font-mono text-xs font-extrabold mt-0.5 ${lb.furyActive ? 'text-amber-200' : 'text-slate-500'}">${lb.furyActive ? fmtRemain(lb.furySec) : '未啟動'}</div>
              </div>
              <div class="p-2 rounded-xl bg-obsidian-950/85 border ${lb.goldRushActive ? 'border-amber-400/65' : 'border-slate-800'}">
                <div class="text-[10px] font-bold text-amber-300">黃金狂潮 ${lb.goldRushActive ? fmtMultCompact(lb.goldRushMult) : ''}</div>
                <div class="font-mono text-xs font-extrabold mt-0.5 ${lb.goldRushActive ? 'text-amber-200' : 'text-slate-500'}">${lb.goldRushActive ? fmtRemain(lb.goldRushSec) : '未啟動'}</div>
              </div>
            </div>
          </div>

          <!-- 1.5 Discipline Rank Compounding Card -->
          ${renderDisciplineRankCardHtml(true)}

          <!-- 2. Four-Pillar Uncapped Streak Buffs -->
          <div class="glass-card rounded-2xl p-3.5 space-y-2">
            <div class="flex items-center justify-between">
              <h4 class="font-bold text-white text-xs sm:text-sm flex items-center gap-1.5"><i data-lucide="flame" class="w-4 h-4 text-cyan-400"></i>四大自律連勝 BUFF${hb.domainMult > 1 ? '<span class="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold ml-1">領域×1.5</span>' : ''}</h4>
              <button onclick="openStreakDetailModal()" class="text-[10px] font-mono ${hb.quadActive ? 'text-emerald-300 font-bold' : (hb.quadWeeks > 0 ? 'text-rose-300 font-bold' : 'text-slate-300')}">${hb.quadActive ? '⚡ ' : (hb.quadWeeks > 0 ? '⏸ ' : '')}總同步 ${hb.totalSyncedDays} 天</button>
            </div>
            <div onclick="openStreakDetailModal()" class="cursor-pointer">${renderQuadResonancePanelHtml(hb, true)}</div>
            <div class="grid grid-cols-2 gap-1.5">
              ${streakRows.map(r => `
                <button onclick="${r.act}" class="p-2 rounded-xl bg-obsidian-950/80 hover:bg-slate-800/80 border border-slate-800 hover:border-cyan-500/40 text-left transition">
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="text-slate-200 font-semibold">${r.icon} ${r.label}</span>
                    <span class="font-mono text-slate-400">${r.days}天</span>
                  </div>
                  <div class="text-xs font-extrabold font-mono mt-1 ${r.days > 0 ? r.col : 'text-slate-500'}">${r.val}</div>
                </button>
              `).join('')}
            </div>
            ${(() => {
              const dp = typeof getDailyLifeDustPackStatus === 'function' ? getDailyLifeDustPackStatus() : null;
              if (!dp) return '';
              return `
                <div class="p-2.5 rounded-xl bg-obsidian-950/85 border ${!dp.unlocked ? 'border-slate-800' : (dp.claimed ? 'border-emerald-500/35' : (dp.allDone ? 'border-fuchsia-400/60' : 'border-slate-700/80'))} flex items-center justify-between gap-2 flex-wrap">
                  <div class="min-w-0">
                    <div class="text-[11px] font-bold text-fuchsia-200 flex items-center gap-1.5">
                      <span>✦ 四大自律滿貫星塵禮包</span>
                      <span class="text-[10px] font-mono ${dp.allDone ? 'text-emerald-300' : 'text-slate-400'}">(${dp.doneCount}/4)</span>
                    </div>
                    <div class="text-[10px] text-slate-400 mt-0.5">${!dp.unlocked ? '第 1,000 關解鎖（每日完成飲水達標＋飲食＋運動＋日記可領取）' : (dp.claimed ? `今日已領取 ✦ +${dp.dustAmt} 虛空星塵` : `今日四項全達標即可領取 ✦ +${dp.dustAmt} 虛空星塵${dp.usedWorkoutRest ? '（已啟用運動休息保護）' : ''}`)}</div>
                  </div>
                  <button onclick="claimDailyLifeDustPack(false); renderBattleDrawer()" class="px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold shrink-0 transition ${!dp.unlocked ? 'lq-locked bg-slate-800/80 border border-slate-700 text-slate-400' : (dp.claimed ? 'bg-emerald-500/20 text-emerald-300' : (dp.allDone ? 'bg-fuchsia-500 hover:bg-fuchsia-400 text-white' : 'bg-slate-800 text-slate-400'))}">
                    ${!dp.unlocked ? '🔒 1,000關解鎖' : (dp.claimed ? '✓ 今日已領' : (dp.allDone ? `領取 ✦${dp.dustAmt}` : `還差 ${4 - dp.doneCount} 項`))}
                  </button>
                </div>
              `;
            })()}
          </div>

          <!-- 4. Gear Sets, Skill Tree & Artifacts Summary -->
          <div class="glass-card rounded-2xl p-3.5 space-y-2">
            <h4 class="font-bold text-white text-xs sm:text-sm flex items-center gap-1.5"><i data-lucide="shield" class="w-4 h-4 text-purple-400"></i>裝備、天賦與聖物加成</h4>
            <div class="grid grid-cols-2 gap-1.5">
              <button onclick="setBattleDrawer('skills')" class="p-2 rounded-xl bg-obsidian-950/80 hover:bg-slate-800/80 border border-slate-800 text-left">
                <div class="text-[10px] text-slate-400">電路板天賦樹</div>
                <div class="text-xs font-bold font-mono text-indigo-300 mt-0.5 truncate">SP ${fmtNum(sp.spent)}/${fmtNum(sp.total)} · AP ${fmtNum(sp.apSpent)}/${fmtNum(sp.apTotal)}</div>
              </button>
              <button onclick="setBattleDrawer('artifacts')" class="p-2 rounded-xl bg-obsidian-950/80 hover:bg-slate-800/80 border border-slate-800 text-left">
                <div class="text-[10px] text-slate-400">遠古聖物收藏</div>
                <div class="text-xs font-bold font-mono text-purple-300 mt-0.5">${artCount} / ${ARTIFACT_CATALOG.length} 件</div>
              </button>
            </div>
            ${activeSets.length > 0 ? `
              <div class="space-y-1 pt-0.5">
                ${activeSets.map(a => `
                  <button onclick="setBattleDrawer('equip')" class="w-full px-2.5 py-1.5 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-between text-[11px] hover:border-purple-400/60">
                    <span class="font-bold text-purple-200">【${esc(a.set.name)}】${a.count}件</span>
                    <span class="text-slate-300 truncate ml-2">${esc(a.count >= 4 ? a.set.desc4 : a.set.desc2)}</span>
                  </button>
                `).join('')}
              </div>
            ` : `<button onclick="setBattleDrawer('equip')" class="w-full py-1.5 rounded-lg bg-obsidian-950/70 border border-slate-800 text-[11px] text-slate-500 hover:text-slate-300">尚未啟動戰鬥套裝特效（點此檢視裝備）</button>`}
            ${(() => {
              const bl = getBestOwnedLifeEquipSummary();
              if (bl.mountedCount <= 0) return '';
              return `
                <button onclick="setBattleDrawer('equip')" class="w-full px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-between text-[11px] hover:border-emerald-300/70 transition">
                  <span class="font-bold text-emerald-200">🌿 生活副槽自動生效中（${bl.mountedCount}/4 格）</span>
                  <span class="text-emerald-300 font-mono shrink-0 ml-2">光環 ${bl.activeLifeSets.length}/5 套 →</span>
                </button>
              `;
            })()}
          </div>
        `;
      }
      box.querySelectorAll('[data-scroll-keep]').forEach(el => {
        const key = el.dataset.scrollKeep;
        if (savedScrolls[key] !== undefined) el.scrollTop = savedScrolls[key];
      });
      if (window.lucide) lucide.createIcons();
    }

    function upgradeSamurai() {
      const sTargetLv = buyMult === 'MS' ? getMilestoneTargetForBulk(getSamuraiCost, state.game.samuraiLv, SAMURAI_MILESTONES, state.game.gold, Infinity, null, true, sumSamuraiCostRange) : getNextMilestoneLv(state.game.samuraiLv, SAMURAI_MILESTONES, true);
      const bulk = calcBulkCost(getSamuraiCost, state.game.samuraiLv, buyMult, state.game.gold, Infinity, null, sTargetLv, sumSamuraiCostRange);
      if (state.game.gold < bulk.cost) { showToast(buyMult === 'MS' && bulk.targetLv ? `金幣不足以直達 Lv.${bulk.targetLv}（需 ${fmtNum(bulk.cost)} G）` : '金幣不足！', 'danger'); return; }
      state.game.gold -= bulk.cost;
      state.game.samuraiLv += bulk.levels;
      invalidatePerfCaches();
      playSfx('levelup');
      saveState(); updateHUD(); renderBattleDrawer(); updateBattleHudLive(true);
    }

    function upgradeHero(heroId) {
      const h = HERO_CATALOG.find(x => x.id === heroId);
      if (!h) return;
      const lv = state.game.heroes[heroId] || 0;
      if (lv >= HERO_MAX_LV) { showToast(`【${h.name}】已達星界巔峰 ★${HERO_MAX_ASC}（Lv.${HERO_MAX_LV}）！`, 'info'); return; }
      const hSumFn = (a, b, dd) => sumHeroCostRange(h, a, b, dd);
      const hTargetLv = buyMult === 'MS' ? getMilestoneTargetForBulk((l, d) => getHeroCost(h, l, d), lv, HERO_MILESTONES[heroId] || [], state.game.gold, HERO_MAX_LV, null, false, hSumFn) : getNextMilestoneLv(lv, HERO_MILESTONES[heroId] || [], false);
      const bulk = calcBulkCost((l, d) => getHeroCost(h, l, d), lv, buyMult, state.game.gold, HERO_MAX_LV, null, hTargetLv, hSumFn);
      if (state.game.gold < bulk.cost) { showToast(buyMult === 'MS' && bulk.targetLv ? `金幣不足以直達 Lv.${bulk.targetLv}（需 ${fmtNum(bulk.cost)} G）` : '金幣不足！', 'danger'); return; }
      state.game.gold -= bulk.cost;
      const res = applyHeroLvAndSyncAscension(heroId, lv + bulk.levels);
      if (lv === 0) {
        showToast(`已招募新英雄：${h.name}！`, 'gold');
        playSfx('levelup');
      } else if (res.newAsc > res.oldAsc || res.reachedPinnacle) {
        triggerHeroBreakthroughFx([{ hero: h, oldAsc: res.oldAsc, newAsc: res.newAsc, reachedPinnacle: res.reachedPinnacle }]);
        if (res.reachedPinnacle) {
          showToast(`👑 星界巔峰！【${h.name}】已達 Lv.${HERO_MAX_LV}（巔峰 ★${HERO_MAX_ASC}）！`, 'gold');
        } else if (res.oldAsc === 0 && res.newAsc >= 1) {
          showToast(`★ 首次星界覺醒！【${h.name}】突破 ★${res.newAsc}（Lv.${res.newLv}），全隊共鳴同步提升！`, 'gold');
        } else {
          showToast(`★ 星界突破！【${h.name}】進階 ★${res.newAsc}（Lv.${res.newLv}）！`, 'gold');
        }
      } else {
        playSfx('levelup');
      }
      invalidatePerfCaches();
      saveState();
      if (res.newLv >= 1000 && typeof markOnboardingFlag === 'function') markOnboardingFlag('seenHeroBreakthrough');
      updateHUD(); renderBattleDrawer(); updateBattleHudLive(true);
    }

    function ascendHero(heroId) {
      const h = HERO_CATALOG.find(x => x.id === heroId);
      if (!h) return;
      showToast(`【${h.name}】已改為無縫星界連續突破（直通 Lv.${HERO_MAX_LV} 巔峰 ★${HERO_MAX_ASC}，不重置等級）`, 'info');
    }

    function openPrestigeConfirm() {
      const gain = calcPrestigeRelics();
      if (gain <= 0) { showToast('需推進至第 100 關才能轉生！', 'info'); return; }
      const spGain = calcPrestigeSp(state.game.stage, state.game.prestiges);
      const dustGain = typeof calcPrestigeDust === 'function' ? calcPrestigeDust(state.game.stage) : 0;
      const goldMatched = typeof isEquipPresetMatched === 'function' ? isEquipPresetMatched('gold') : true;
      let goldHintHtml = '';
      if (goldMatched) {
        goldHintHtml = `<div class="mb-3 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/35 text-[11px] font-bold text-emerald-300">✓ 已穿戴【💰 金錢】套裝</div>`;
      } else {
        const goldResolved = typeof getEquipPresetResolved === 'function' ? getEquipPresetResolved('gold') : null;
        const goldGain = goldResolved && typeof calcPrestigeRelicsWithLoadout === 'function' ? calcPrestigeRelicsWithLoadout(goldResolved.loadout) : gain;
        const previewTxt = goldGain > gain
          ? `切換後預估：<strong class="text-amber-200 font-mono">+${fmtNum(gain)} → +${fmtNum(goldGain)} 聖物點</strong>`
          : `可先切換金錢預設組再確認轉生`;
        goldHintHtml = `
          <div class="mb-3 px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-400/45 flex items-center justify-between gap-2 flex-wrap">
            <span class="text-[11px] text-amber-100">${previewTxt}</span>
            <button type="button" onclick="applyEquipPreset('gold', { silent: true }); openPrestigeConfirm();" class="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-obsidian-950 text-[11px] font-extrabold shrink-0 transition">💰 一鍵切金錢套</button>
          </div>
        `;
      }
      let singHintHtml = '';
      if (typeof getSingularitySummary === 'function' && typeof previewSingularityLadderSmelt === 'function') {
        const singSum = getSingularitySummary();
        if (singSum.unlocked && !singSum.ladderDone) {
          const sPlan = previewSingularityLadderSmelt(state.game.gold, Infinity);
          if (sPlan.tiers > 0) {
            if (singSum.autoSmeltOnPrestige) {
              singHintHtml += `<div class="mb-3 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-400/35 text-[11px] font-bold text-emerald-300">✓ 輪迴自動鑄金：轉生將同步免費提煉 +${fmtNum(sPlan.totalCores)} 🪙 星金核（${sPlan.tiers} 階）</div>`;
            } else {
              singHintHtml += `
                <div class="mb-3 px-3 py-2 rounded-xl bg-fuchsia-500/10 border border-fuchsia-400/45 flex items-center justify-between gap-2 flex-wrap">
                  <span class="text-[11px] text-fuchsia-100">轉生前尚可鑄造 <strong class="text-amber-200 font-mono">${sPlan.tiers} 階</strong>（🪙+${fmtNum(sPlan.totalCores)} 星金核）</span>
                  <button type="button" onclick="openSingularityVaultModal('core')" class="px-2.5 py-1 rounded-lg bg-fuchsia-500 hover:bg-fuchsia-400 text-white text-[11px] font-extrabold shrink-0 transition">🌌 先前往奇點鑄造</button>
                </div>
              `;
            }
          }
        }
        if (singSum.unlocked && state.game.stage >= SINGULARITY_UNLOCK_STAGE && singSum.overmeltRem > 0 && typeof previewSingularityOvermelt === 'function') {
          const omAll = previewSingularityOvermelt(true);
          if (omAll.canMelt) {
            singHintHtml += `
              <div class="mb-3 px-3 py-2 rounded-xl bg-rose-500/12 border border-rose-400/45 flex items-center justify-between gap-2 flex-wrap">
                <span class="text-[11px] text-rose-100">本輪尚有 <strong class="text-amber-200 font-mono">${singSum.overmeltRem}/${singSum.overmeltLimit}</strong> 次奇點超熔未用（可立即提煉 🪙+${fmtNum(omAll.totalCores)} 星金核）</span>
                <button type="button" onclick="openSingularityVaultModal('core')" class="px-2.5 py-1 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-[11px] font-extrabold shrink-0 transition">🔥 先前往超熔</button>
              </div>
            `;
          } else {
            singHintHtml += `<div class="mb-3 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/70 text-[10.5px] text-slate-300">提示：本輪尚餘 ${singSum.overmeltRem} 次奇點超熔（達金幣門檻與星塵即可提煉，轉生將重置次數）</div>`;
          }
        }
      }
      openModal(`
        <h3 class="text-lg font-bold text-white mb-2">確認執行輪迴轉生？</h3>
        <p class="text-xs text-slate-300 leading-relaxed mb-3">
          將從第 1 關重新出發，並立即獲得 <strong class="text-violet-300">+${fmtNum(gain)} 聖物點</strong>、<strong class="text-indigo-300">+${fmtNum(spGain)} 天賦點 (SP)</strong>${dustGain > 0 ? ` 與 <strong class="text-amber-300">✦ +${fmtNum(dustGain)} 虛空星塵</strong>` : ''}！<br>
          你的所有<strong>裝備造型、聖物、天賦、稱號與生活管理資料</strong>都會完整保留。
        </p>
        ${goldHintHtml}
        ${singHintHtml}
        <div class="flex gap-2">
          <button onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">再推幾關</button>
          <button onclick="executePrestige()" class="flex-1 py-2.5 rounded-xl bg-amber-500 text-obsidian-950 font-bold text-sm">立即轉生</button>
        </div>
      `);
    }

    function openNewBonusModal() {
      openModal(`
        <h3 class="text-lg font-bold text-white mb-3">新增高價值日常懸賞</h3>
        <form onsubmit="createBonusGoal(event)" class="space-y-3">
          <input id="nb-title" type="text" required placeholder="例：下班後慢跑 5 公里 / 晚間零滑手機" class="w-full px-3.5 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white" />
          <select id="nb-tier" class="w-full px-3 py-2.5 rounded-xl bg-obsidian-950 border border-slate-700 text-sm text-white">
            <option value="rare">稀有懸賞（1 寶箱 + 大額金幣）</option>
            <option value="epic">史詩懸賞（1 寶箱 + 超額金幣與聖物）</option>
          </select>
          <div class="flex gap-2 pt-2"><button type="button" onclick="closeModal()" class="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-sm">取消</button><button type="submit" class="flex-1 py-2.5 rounded-xl bg-amber-500 text-obsidian-950 font-bold text-sm">建立懸賞</button></div>
        </form>
      `);
    }
    function createBonusGoal(e) {
      e.preventDefault();
      const title = document.getElementById('nb-title').value.trim();
      if (!title) return;
      state.bonusGoals.unshift({ id: uid('bg'), title, tier: document.getElementById('nb-tier').value, logs: {} });
      saveState(); closeModal(); renderCurrentView();
    }
    function completeBonusGoal(id) {
      const today = getTodayStr();
      const bg = state.bonusGoals.find(x => x.id === id);
      if (!bg || bg.logs[today]) return;
      bg.logs[today] = true;
      state.game.bonusCompletedTotal = (state.game.bonusCompletedTotal || 0) + 1;
      const isEpic = bg.tier === 'epic';
      const bagGold = Math.round(calcIdleGoldPerMin() * 20);
      state.game.gold += bagGold;
      addLifeBuff({ furyMins: 45, furyMult: 1.8 });

      let extraChests = 0;
      const allDone = state.bonusGoals.length > 0 && state.bonusGoals.every(x => !!x.logs[today]);
      if (allDone && !state.dailyAllBountyChestClaimed[today]) {
        state.dailyAllBountyChestClaimed[today] = true;
        extraChests = 1;
        state.game.apEarned = (state.game.apEarned || 0) + 1;
      }
      grantLifeReward({
        gold: 0, mana: 25, chests: extraChests, relics: isEpic ? 8 : 4, stat: 'dis', statGain: 2,
        reason: extraChests > 0 ? `今日全懸賞達標！獲得 1 寶箱＋1 自律點(AP)＋${fmtNum(bagGold)} G` : `完成懸賞：${bg.title}（+${fmtNum(bagGold)} G · 45分傷×1.8）`
      });
      renderCurrentView();
    }
    function deleteBonusGoal(id) { state.bonusGoals = state.bonusGoals.filter(b => b.id !== id); saveState(); renderCurrentView(); }

    // --- DAILY GRAND SLAM CHARGE (0% -> 100%) ---
    function calcDailySlamPct() {
      const today = getTodayStr();
      let pts = 0;
      pts += Math.min(40, state.habits.filter(h => h.logs && h.logs[today]).length * 15);
      const wGoal = state.settings.waterGoal || 2000;
      const wNow = state.waterLogs[today] || 0;
      if (wNow >= wGoal) pts += 20;
      else if (wNow >= wGoal * 0.5) pts += 10;
      if (state.meals.some(m => m.date === today)) pts += 15;
      if (state.workouts.some(w => w.date === today)) pts += 20;
      if (state.transactions.some(t => t.date === today)) pts += 15;
      if (state.journals.some(j => j.date === today)) pts += 15;
      return Math.min(100, pts);
    }

    let _isAutoClaiming = false;

    function checkAutoClaimRewards() {
      if (_isAutoClaiming) return;
      _isAutoClaiming = true;
      try {
        const today = getTodayStr();
        processAutoRecurringTransactions();

        // Auto-claim eligible past months' budget-kept rewards
        const curMKey = getMonthStr(today);
        const budget = state.settings.monthlyBudget || 25000;
        const pastMonthSet = new Set((state.transactions || []).map(t => (t.date || '').slice(0, 7)).filter(m => m && m < curMKey));
        Object.keys(state.noSpendDates || {}).forEach(ds => {
          if (state.noSpendDates[ds] && ds && ds.length >= 7) {
            const mk = ds.slice(0, 7);
            if (mk < curMKey) pastMonthSet.add(mk);
          }
        });
        [...pastMonthSet].forEach(mKey => {
          if (state.budgetRewardClaimed && state.budgetRewardClaimed[mKey]) return;
          const mTx = (state.transactions || []).filter(t => t.date && t.date.startsWith(mKey));
          const daySet = new Set(mTx.map(t => t.date));
          Object.keys(state.noSpendDates || {}).forEach(ds => {
            if (state.noSpendDates[ds] && ds && ds.startsWith(mKey)) daySet.add(ds);
          });
          const days = daySet.size;
          const exp = mTx.filter(t => t.type === 'expense').reduce((a, b) => a + Number(b.amount || 0), 0);
          if (days >= 15 && exp <= budget) {
            claimMonthlyBudgetReward(mKey, true);
          }
        });

        // Auto-claim daily AP tiers: 50% (+1 AP) + 100% (+1 AP more, total +2 AP/day)
        if (!state.dailyHalfClearedApClaimed) state.dailyHalfClearedApClaimed = {};
        if (!state.dailyAllClearedApClaimed) state.dailyAllClearedApClaimed = {};
        const dqSum = getDailyQuestProgressSummary();
        if (!state.dailyHalfClearedApClaimed[today] && dqSum.halfDone) {
          state.dailyHalfClearedApClaimed[today] = true;
          state.game.apEarned = (state.game.apEarned || 0) + 1;
          state.activityLog.unshift({
            id: uid('act'),
            date: today,
            time: new Date().toTimeString().slice(0, 5),
            reason: `📋 今日每日任務達成一半 ${dqSum.done}/${dqSum.total}（+1 AP）`,
            gold: 0, chests: 0, relics: 0
          });
          if (state.activityLog.length > 80) state.activityLog.pop();
          saveState();
          updateHUD();
          showToast(`📋 每日任務完成一半（${dqSum.done}/${dqSum.total}）！自動發放 +1 自律專屬點 (AP)！`, 'gold');
        }
        if (!state.dailyAllClearedApClaimed[today] && dqSum.allDone) {
          state.dailyAllClearedApClaimed[today] = true;
          state.game.apEarned = (state.game.apEarned || 0) + 1;
          addLifeBuff({ furyMins: 60, furyMult: 5.0, goldRushMins: 60, resetSkills: true });
          const _lbAll = getLifeBuffSummary();
          grantDisciplineExp(25, 'daily_all', 1);
          state.activityLog.unshift({
            id: uid('act'),
            date: today,
            time: new Date().toTimeString().slice(0, 5),
            reason: `📋 今日每日任務全數達成（+1 AP、合計 +2 AP · 60分狂暴${fmtMultCompact(_lbAll.furyMult)}＆黃金${fmtMultCompact(_lbAll.goldRushMult)}）`,
            gold: 0, chests: 0, relics: 0
          });
          if (state.activityLog.length > 80) state.activityLog.pop();
          saveState();
          updateHUD();
          if (state.settings.confettiEnabled && typeof confetti === 'function') {
            try { confetti({ particleCount: 70, spread: 70, origin: { y: 0.45 } }); } catch (_) {}
          }
          showToast(`📋 今日每日任務全數完成！+1 AP（合計 +2 AP）· 60分狂暴${fmtMultCompact(_lbAll.furyMult)}＆黃金${fmtMultCompact(_lbAll.goldRushMult)}＋滿魔零CD！`, 'gold');
        }
        if (typeof getDailyLifeDustPackStatus === 'function') {
          const dustSt = getDailyLifeDustPackStatus();
          if (dustSt.unlocked && dustSt.allDone && !dustSt.claimed) {
            claimDailyLifeDustPack(true);
          }
        }
      } finally {
        _isAutoClaiming = false;
      }
    }

    function claimDailySlam(tier, isAuto = false) {
      const today = getTodayStr();
      const pct = calcDailySlamPct();
      const pre = {
        30: '15分金幣袋・滿魔零冷卻',
        60: '30分金幣袋・30分傷×2・+1 AP',
        100: '1 裝備寶箱・45分金幣・+1 AP・雙倍祝福'
      };
      if (!state.dailySlamClaimed) state.dailySlamClaimed = {};
      if (!state.dailySlamClaimed[today]) state.dailySlamClaimed[today] = {};
      if (state.dailySlamClaimed[today][tier]) {
        if (!isAuto) showToast(`今日 ${tier}% 節點獎勵已自動發放完畢 ✓`, 'info');
        return;
      }
      if (pct < tier) {
        if (!isAuto) showToast(`充能達 ${tier}% 將自動發放：${pre[tier]}`, 'info');
        return;
      }
      state.dailySlamClaimed[today][tier] = true;

      const gpm = calcIdleGoldPerMin();
      if (tier === 30) {
        const gBag = Math.round(gpm * 15);
        state.game.gold += gBag;
        state.game.mana = getMaxMana();
        ['iaido', 'overclock', 'hacker'].forEach(k => { state.game.activeSkills[k].cdUntil = 0; });
        saveState(); updateHUD();
        if (!isAuto) renderCurrentView();
        if (state.settings.confettiEnabled && typeof confetti === 'function') { try { confetti({ particleCount: 35, spread: 55, origin: { y: 0.35 } }); } catch (_) {} }
        showToast(`🎉 自動領取 30% 起步補給：+${fmtNum(gBag)} G、魔力全滿且主動技零冷卻！`, 'gold');
      } else if (tier === 60) {
        const gBag = Math.round(gpm * 30);
        state.game.gold += gBag;
        state.game.apEarned = (state.game.apEarned || 0) + 1;
        addLifeBuff({ furyMins: 30, furyMult: 2.0 });
        saveState(); updateHUD();
        if (!isAuto) renderCurrentView();
        if (state.settings.confettiEnabled && typeof confetti === 'function') { try { confetti({ particleCount: 55, spread: 65, origin: { y: 0.35 } }); } catch (_) {} }
        showToast(`🎉 自動領取 60% 精銳戰備：+${fmtNum(gBag)} G ＋ 1 自律點(AP) ＋ 30 分傷 ×2！`, 'gold');
      } else if (tier === 100) {
        const gBag = Math.round(gpm * 45);
        state.game.gold += gBag;
        state.game.chests = (state.game.chests || 0) + 1;
        state.game.apEarned = (state.game.apEarned || 0) + 1;
        addLifeBuff({ furyMins: 60, furyMult: 2.0, goldRushMins: 60 });
        let rGain = 0;
        if (state.game.prestiges >= 1) { rGain = Math.max(10, Math.round(calcPrestigeRelics() * 0.15)); state.game.relics += rGain; }
        saveState(); updateHUD();
        if (!isAuto) renderCurrentView();
        if (state.settings.confettiEnabled && typeof confetti === 'function') { try { confetti({ particleCount: 95, spread: 75, origin: { y: 0.55 } }); } catch (_) {} }
        openModal(`
          <div class="text-center py-2 space-y-3">
            <p class="text-xs uppercase tracking-widest text-amber-400 font-bold">TODAY'S GRAND SLAM · 100%</p>
            <h3 class="text-xl font-extrabold text-white">今日自律大滿貫！獎勵已自動發放</h3>
            <p class="text-sm text-slate-300">已獲得 <strong class="text-orange-400">1 個裝備寶箱</strong>、<strong class="text-amber-300">+${fmtNum(gBag)} G</strong>、<strong class="text-emerald-300">+1 自律點(AP)</strong>${rGain > 0 ? `、<strong class="text-violet-300">+${rGain} 聖物點</strong>` : ''}，以及 <strong>60 分鐘雙倍傷害＋雙倍金幣祝福</strong>！</p>
            <button onclick="closeModal()" class="mt-2 px-6 py-2 rounded-xl bg-amber-500 text-obsidian-950 font-bold text-sm">太棒了！</button>
          </div>
        `);
      }
    }

    function getUnclaimedDailyRewards() {
      const today = getTodayStr();
      const items = [];

      // 1. Daily Habits (48H Cooling Zone intentionally excluded from Overview)
      const totalHabits = (state.habits || []).length;
      const doneHabits = (state.habits || []).filter(h => h.logs && h.logs[today]).length;
      if (totalHabits > 0 && doneHabits < 1) {
        items.push({
          id: 'habits',
          icon: '✅',
          badge: '習慣與目標',
          badgeCls: 'bg-teal-500/20 text-teal-300 border-teal-500/30',
          title: '完成今日任 1 項習慣打卡',
          sub: `目前進度 ${doneHabits} / ${totalHabits} 項（完成任 1 項即過關）`,
          reward: '自動發放：每項金幣 ＋ 魔力',
          tab: 'habits',
          subtab: 'habits'
        });
      }

      // 3. Water Goal
      const waterGoal = state.settings.waterGoal || 2000;
      const waterPassTarget = Math.ceil(waterGoal * 0.7);
      const waterNow = state.waterLogs[today] || 0;
      if (waterNow < waterPassTarget) {
        items.push({
          id: 'water',
          icon: '💧',
          badge: '健康管理',
          badgeCls: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
          title: `今日飲水達 70%（還差 ${waterPassTarget - waterNow} ml）`,
          sub: `目前 ${waterNow} / ${waterGoal} ml（喝滿 70% = ${waterPassTarget} ml 即過關）`,
          reward: '自動發放：金幣 ＋ 魔力 ＋ 飲水連勝攻速 Buff',
          tab: 'health',
          subtab: 'water_diet'
        });
      }

      // 4. Diet Log
      const hasMealToday = (state.meals || []).some(m => m.date === today);
      if (!hasMealToday) {
        items.push({
          id: 'diet',
          icon: '🍱',
          badge: '健康管理',
          badgeCls: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
          title: '記錄今日飲食餐點',
          sub: '今日尚未記錄任何餐點或常用餐點快選',
          reward: '自動發放：金幣 ＋ 魔力 ＋ 飲食連勝金幣 Buff',
          tab: 'health',
          subtab: 'water_diet'
        });
      }

      // 5. Weight Log
      const hasWeightToday = (state.weights || []).some(w => w.date === today);
      if (!hasWeightToday) {
        items.push({
          id: 'weight',
          icon: '⚖️',
          badge: '健康管理',
          badgeCls: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
          title: '記錄今日體重',
          sub: '每日記錄一次體重追蹤變化趨勢',
          reward: '自動發放：金幣 ＋ 魔力',
          tab: 'health',
          subtab: 'water_diet'
        });
      }

      // 6. Workout Log
      const hasWorkoutToday = (state.workouts || []).some(w => w.date === today);
      if (!hasWorkoutToday) {
        items.push({
          id: 'workout',
          icon: '🔥',
          badge: '健康管理',
          badgeCls: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
          title: '完成今日運動訓練',
          sub: '加入自訂課表或任一運動紀錄',
          reward: '自動發放：金幣 ＋ 魔力 ＋ 運動連勝全傷害 Buff',
          tab: 'health',
          subtab: 'workout'
        });
      }

      // 7. Short-Term Goals Daily Progress
      const activeGoals = (state.shortGoals || []).filter(g => !g.completed);
      const doneGoalsToday = activeGoals.filter(g => !!(g.dailyRewarded && g.dailyRewarded[today])).length;
      if (activeGoals.length > 0 && doneGoalsToday < 1) {
        items.push({
          id: 'short_goals',
          icon: '🎯',
          badge: '習慣與目標',
          badgeCls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
          title: '推進任 1 項短期小目標',
          sub: `進行中 ${activeGoals.length} 項（推進任 1 項即過關）`,
          reward: '自動發放：每項每日一次金幣 ＋ 魔力',
          tab: 'habits',
          subtab: 'goals'
        });
      }

      // 8. Finance Log
      const hasTxToday = (state.transactions || []).some(t => t.date === today) || !!(state.noSpendDates && state.noSpendDates[today]);
      if (!hasTxToday) {
        items.push({
          id: 'finance',
          icon: '💰',
          badge: '收支記帳',
          badgeCls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
          title: '今日記帳',
          sub: '記下一筆收支以領取獎勵並延續記帳連勝',
          reward: '自動發放：金幣 ＋ 魔力 ＋ 維持記帳連勝',
          tab: 'finance',
          subtab: 'record'
        });
      }

      // 9. Daily Journal
      const hasJournalToday = (state.journals || []).some(j => j.date === today);
      if (!hasJournalToday) {
        items.push({
          id: 'journal',
          icon: '📖',
          badge: '日記',
          badgeCls: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
          title: '撰寫今日日記',
          sub: '記錄今日心得、五年願景或三件感恩小事',
          reward: '自動發放：金幣 ＋ 魔力 ＋ 日記連勝暴傷 Buff',
          tab: 'review',
          subtab: null
        });
      }

      return items;
    }

    function getDailyQuestProgressSummary() {
      const total = 6
        + ((state.habits || []).length > 0 ? 1 : 0)
        + ((state.shortGoals || []).filter(g => !g.completed).length > 0 ? 1 : 0);
      const remaining = getUnclaimedDailyRewards().length;
      const done = Math.max(0, total - remaining);
      const halfTarget = Math.ceil(total / 2);
      return { total, remaining, done, halfTarget, halfDone: done >= halfTarget, allDone: remaining === 0 };
    }

    function goToRewardTarget(tab, subtab) {
      closeModal();
      if (tab === 'habits' && subtab) currentHabitsSubtab = subtab;
      if (tab === 'health' && subtab) currentHealthSubtab = subtab;
      if (tab === 'finance' && subtab) currentFinanceSubtab = subtab;
      switchTab(tab);
    }


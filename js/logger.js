// js/logger.js — Туршилтын лог (runs.csv)
"use strict";

// =====================================================================
// SessionLogger — runs.csv (браузерт хадгална)
// =====================================================================
const Logger = {
  pid: store.get("morin_participant_id", ""), current: null,
  newParticipant() { this.pid = Math.random().toString(16).slice(2, 8).toUpperCase(); store.set("morin_participant_id", this.pid); },
  beginRun(adaptive) { this.current = { participantId: this.pid, condition: adaptive ? "A_DDA" : "B_STATIC", map: Shop.mapId, startedAtUtc: new Date().toISOString(), windows: [] }; },
  logWindow(w) { if (this.current) this.current.windows.push(w); },
  endRun(dur, score, coins, dist, finalD) {
    const r = this.current; if (!r) return; this.current = null;
    const ws = r.windows, avg = f => ws.length ? ws.reduce((a, w) => a + f(w), 0) / ws.length : 0;
    const rw = ws.filter(w => w.reactionSamples > 0);
    const avgR = rw.length ? rw.reduce((a, w) => a + w.avgReaction, 0) / rw.length : 0;
    const lost = ws.reduce((a, w) => a + w.livesLost, 0);
    const line = [r.participantId, r.condition, r.startedAtUtc, "browser", dur.toFixed(2), score, coins, dist.toFixed(1),
      finalD.toFixed(3), ws.length, avg(w => w.skillK).toFixed(3), avgR.toFixed(3), lost, r.map, r.mode || "normal", r.qbonus || ""].join(",");
    this.lastKey = r.participantId + "|" + r.startedAtUtc;
    store.set("morin_runs_csv", store.get("morin_runs_csv", "") + line + "\n");
    // Firebase холбогдсон бол бүх оролцогчийн үр дүн нэг дор цуглана
    if (Account.backend === "firebase") {
      FirebaseBackend.addRun({ participantId: r.participantId, nickname: Account.profile ? Account.profile.nickname : null,
        condition: r.condition, map: r.map, startedAtUtc: r.startedAtUtc, durationSeconds: +dur.toFixed(2), score, coins,
        distance: +dist.toFixed(1), finalDifficulty: +finalD.toFixed(3), avgSkill: +avg(w => w.skillK).toFixed(3),
        avgReaction: +avgR.toFixed(3), livesLost: lost, mode: r.mode || "normal", quizBonus: r.qbonus || "", windows: ws });
    }
  },
  // Тоглолтын дараах асуулгын хариулт (1–5): сүүлийн тоглолттой холбоно
  rate(ans) {
    if (!this.lastKey) return;
    let m = {}; try { m = JSON.parse(store.get("morin_ratings", "{}")); } catch (e) {}
    m[this.lastKey] = { d: ans.d || "", f: ans.f || "" }; store.set("morin_ratings", JSON.stringify(m));
    if (Account.backend === "firebase") FirebaseBackend.addRating(this.lastKey, +ans.d || 0, +ans.f || 0);
  },
  csv() {
    let m = {}; try { m = JSON.parse(store.get("morin_ratings", "{}")); } catch (e) {}
    const body = store.get("morin_runs_csv", "").split("\n").filter(Boolean).map(l => {
      const v = l.split(","); while (v.length < 16) v.push(v.length === 14 ? "normal" : "");
      const r = m[v[0] + "|" + v[2]] || {}; return v.concat([r.d || "", r.f || ""]).join(",");
    }).join("\n");
    return "participant,condition,started_utc,device,duration_s,score,coins,distance_m,final_difficulty,windows,avg_skill,avg_reaction_s,lives_lost,map,mode,quiz_bonus,rating_difficulty,rating_fun\n" + body + (body ? "\n" : "");
  }
};
if (!Logger.pid) Logger.newParticipant();

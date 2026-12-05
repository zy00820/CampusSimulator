// 校园生活模拟器 - 游戏引擎
// BlueOS 存储 API 异步回调式封装
// 全部静态 import，禁止 require（编译期不认）

import storage from '@blueos.storage.storage';
import { GAME_CONFIG, PERIOD_SCENES, SCENES, RANDOM_EVENTS, ENDINGS, STATS } from './gameData.js';

// ====== 存储层封装 ======
// success 返回可能是字符串，也可能是 {value: '...'}，两种都认
function readStorage(key) {
  return new Promise(function(resolve) {
    try {
      storage.get({
        key: key,
        success: function(result) {
          var val;
          if (typeof result === 'string') {
            val = result;
          } else if (result && typeof result === 'object') {
            val = result.value;
          }
          if (!val) { resolve(null); return; }
          try {
            resolve(JSON.parse(val));
          } catch (e) {
            resolve(null);
          }
        },
        fail: function(err) {
          resolve(null);
        }
      });
    } catch (e) {
      resolve(null);
    }
  });
}

function writeStorage(key, value) {
  return new Promise(function(resolve) {
    try {
      storage.set({
        key: key,
        value: JSON.stringify(value),
        success: function() { resolve(true); },
        fail: function() { resolve(false); }
      });
    } catch (e) { resolve(false); }
  });
}

function deleteStorage(key) {
  return new Promise(function(resolve) {
    try {
      storage.del({
        key: key,
        success: function() { resolve(true); },
        fail: function() { resolve(false); }
      });
    } catch (e) { resolve(false); }
  });
}

// ====== 游戏引擎 ======

export default {
  // 异步获取游戏数据
  getData() {
    var self = this;
    return readStorage(GAME_CONFIG.STORAGE_KEY).then(function(data) {
      return data || self.createNewData();
    });
  },

  // 创建新游戏数据
  createNewData() {
    return {
      day: 1,
      period: 1,
      energy: 80,
      mood: 70,
      money: 100,
      study: 50,
      health: 60,
      social: 40,
      events: [],
      currentScene: null,
      gameOver: false,
      ending: null,
      pendingEvent: null,
      log: ['🎮 新的大学生活开始了！']
    };
  },

  // 异步保存数据
  saveData(data) {
    return writeStorage(GAME_CONFIG.STORAGE_KEY, data);
  },

  // 异步重置游戏
  resetGame() {
    var self = this;
    return deleteStorage(GAME_CONFIG.STORAGE_KEY).then(function() {
      return self.createNewData();
    });
  },

  // 获取时段名称
  getPeriodName(period) {
    var names = { 1: '早上', 2: '中午', 3: '下午', 4: '晚上' };
    return names[period] || '';
  },

  // 获取可用场景
  getAvailableScenes(period) {
    var sceneIds = PERIOD_SCENES[period] || [];
    return sceneIds.map(function(id) { return SCENES[id]; }).filter(Boolean);
  },

  // 执行动作
  doAction(data, action) {
    var result = Object.assign({}, data);
    var logMsg = '✅ ' + action.text;

    if (action.energy !== undefined) result.energy = this.clamp(result.energy + action.energy, 0, 100);
    if (action.mood !== undefined) result.mood = this.clamp(result.mood + action.mood, 0, 100);
    if (action.health !== undefined) result.health = this.clamp(result.health + action.health, 0, 100);
    if (action.study !== undefined) result.study = this.clamp(result.study + action.study, 0, 100);
    if (action.social !== undefined) result.social = this.clamp(result.social + action.social, 0, 100);
    if (action.money !== undefined) result.money = Math.max(0, result.money + action.money);

    var effects = [];
    if (action.energy !== undefined) effects.push((action.energy > 0 ? '+' : '') + action.energy + '体力');
    if (action.mood !== undefined) effects.push((action.mood > 0 ? '+' : '') + action.mood + '心情');
    if (action.health !== undefined) effects.push((action.health > 0 ? '+' : '') + action.health + '健康');
    if (action.study !== undefined) effects.push((action.study > 0 ? '+' : '') + action.study + '学业');
    if (action.social !== undefined) effects.push((action.social > 0 ? '+' : '') + action.social + '社交');
    if (action.money !== undefined) effects.push((action.money > 0 ? '+' : '') + action.money + '元');
    if (effects.length > 0) logMsg += ' (' + effects.join(', ') + ')';

    result.log = (result.log || []).concat([logMsg]).slice(-20);

    var ending = this.checkEnding(result);
    if (ending) { result.gameOver = true; result.ending = ending; }
    return result;
  },

  // 推进时间
  advanceTime(data) {
    var result = Object.assign({}, data);
    result.period += 1;
    result.pendingEvent = null;

    if (result.period > GAME_CONFIG.MAX_PERIOD) {
      result.period = 1;
      result.day += 1;
      result.log = (result.log || []).concat(['📅 第 ' + result.day + ' 天开始了！']).slice(-20);
      result.energy = this.clamp(result.energy - 5, 0, 100);
      result.mood = this.clamp(result.mood - 2, 0, 100);
    }

    if (Math.random() < 0.3) {
      result.pendingEvent = RANDOM_EVENTS[Math.floor(Math.random() * RANDOM_EVENTS.length)];
    }

    var ending = this.checkEnding(result);
    if (ending) { result.gameOver = true; result.ending = ending; }

    if (!result.gameOver && result.day > GAME_CONFIG.MAX_DAYS) {
      result.gameOver = true;
      result.ending = this.getEndingByCondition(result);
    }
    return result;
  },

  // 处理事件选择
  handleEventChoice(data, choice) {
    var result = Object.assign({}, data);
    if (choice.effect) {
      if (choice.effect.energy) result.energy = this.clamp(result.energy + choice.effect.energy, 0, 100);
      if (choice.effect.mood) result.mood = this.clamp(result.mood + choice.effect.mood, 0, 100);
      if (choice.effect.health) result.health = this.clamp(result.health + choice.effect.health, 0, 100);
      if (choice.effect.study) result.study = this.clamp(result.study + choice.effect.study, 0, 100);
      if (choice.effect.social) result.social = this.clamp(result.social + choice.effect.social, 0, 100);
      if (choice.effect.money) result.money = Math.max(0, result.money + choice.effect.money);
    }
    result.log = (result.log || []).concat(['🎲 ' + choice.text + ': ' + choice.result]).slice(-20);
    result.pendingEvent = null;
    var ending = this.checkEnding(result);
    if (ending) { result.gameOver = true; result.ending = ending; }
    return result;
  },

  // 坏结局检测
  checkEnding(data) {
    if (data.study <= 10) return ENDINGS.find(function(e) { return e.id === 'ending_dropout'; });
    if (data.money <= 0) return ENDINGS.find(function(e) { return e.id === 'ending_poverty'; });
    if (data.health <= 15) return ENDINGS.find(function(e) { return e.id === 'ending_sick'; });
    if (data.mood <= 15) return ENDINGS.find(function(e) { return e.id === 'ending_depressed'; });
    return null;
  },

  // 条件结局
  getEndingByCondition(data) {
    for (var i = 0; i < ENDINGS.length; i++) {
      var ending = ENDINGS[i];
      if (ending.condition && Object.keys(ending.condition).length > 0) {
        var match = true;
        var condKeys = Object.keys(ending.condition);
        for (var j = 0; j < condKeys.length; j++) {
          if ((data[condKeys[j]] || 0) < ending.condition[condKeys[j]]) { match = false; break; }
        }
        if (match) return ending;
      }
    }
    return ENDINGS.find(function(e) { return e.id === 'ending_graduate'; });
  },

  clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  },

  getStatColor(value, max) {
    var pct = value / max;
    if (pct > 0.6) return '#2ecc71';
    if (pct > 0.3) return '#f39c12';
    return '#e74c3c';
  }
};

// 校园生活模拟器 - 游戏引擎
// BlueOS 存储 API 异步回调式封装
// 全部静态 import，禁止 require（编译期不认）

import storage from '@blueos.storage.storage';
import { GAME_CONFIG, PERIOD_SCENES, SCENES, RANDOM_EVENTS, ENDINGS, STATS, COURSES, EXAMS, ACHIEVEMENTS } from './gameData.js';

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

// 动作 id -> 计数分类（旧存档动作无需改数据，这里统一归类）
var TAG_IDS = {
  eat: ['eat_normal', 'eat_good', 'social_breakfast', 'eat_lunch_1', 'eat_lunch_2', 'eat_noodle'],
  exercise: ['exercise', 'play_basketball', 'play_football', 'run', 'walk'],
  night: ['study_night'],
  buy: ['buy_coffee', 'buy_energy', 'buy_stationery', 'buy_giftbox', 'buy_gear', 'buy_snack'],
  work: ['job_flyer', 'job_tea', 'job_tutor', 'job_errand']
};

function tagOf(action) {
  if (action.tag) return action.tag;
  var keys = Object.keys(TAG_IDS);
  for (var k = 0; k < keys.length; k++) {
    if (TAG_IDS[keys[k]].indexOf(action.id) >= 0) return keys[k];
  }
  return null;
}

var COUNTER_BY_TAG = {
  eat: 'eatCount',
  exercise: 'exerciseCount',
  night: 'nightCount',
  buy: 'buyCount',
  work: 'workCount',
  class: 'classCount',
  skip: 'skipCount'
};

function gradeOf(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  if (score >= 60) return 'D';
  return 'F';
}

function examAvgOf(exams) {
  if (!exams || exams.length === 0) return 0;
  var sum = 0;
  for (var i = 0; i < exams.length; i++) { sum += exams[i].score || 0; }
  return Math.round(sum / exams.length);
}

function findEnding(id) {
  for (var i = 0; i < ENDINGS.length; i++) {
    if (ENDINGS[i].id === id) return ENDINGS[i];
  }
  return null;
}

// ====== 游戏引擎 ======

export default {
  // 异步获取游戏数据（旧存档自动补齐新字段）
  getData() {
    var self = this;
    return readStorage(GAME_CONFIG.STORAGE_KEY).then(function(data) {
      return data ? self.normalize(data) : self.createNewData(1);
    });
  },

  normalize(data) {
    var d = Object.assign({}, data);
    d.run = d.run || 1;
    var counters = ['classCount', 'skipCount', 'eatCount', 'buyCount', 'workCount', 'exerciseCount', 'nightCount'];
    for (var i = 0; i < counters.length; i++) {
      if (d[counters[i]] === undefined) d[counters[i]] = 0;
    }
    if (!d.exams) d.exams = [];
    if (d.examAvg === undefined) d.examAvg = examAvgOf(d.exams);
    if (d.lowMoney === undefined) d.lowMoney = false;
    return d;
  },

  // 创建新游戏数据；run 为周目数，二周目起有初始资金继承
  createNewData(run) {
    var r = run || 1;
    var bonus = Math.min(450, (r - 1) * 150);
    return {
      day: 1,
      period: 1,
      energy: 80,
      mood: 70,
      money: 100 + bonus,
      study: 50,
      health: 60,
      social: 40,
      events: [],
      currentScene: null,
      gameOver: false,
      ending: null,
      pendingEvent: null,
      run: r,
      classCount: 0,
      skipCount: 0,
      eatCount: 0,
      buyCount: 0,
      workCount: 0,
      exerciseCount: 0,
      nightCount: 0,
      exams: [],
      examAvg: 0,
      lowMoney: false,
      log: ['🎮 新的大学生活开始了！' + (r > 1 ? '（第 ' + r + ' 周目，继承 ' + bonus + ' 元）' : '')]
    };
  },

  createMeta() {
    return { unlocked: {}, endings: {}, runs: 1, bestExam: 0 };
  },

  // 异步保存数据
  saveData(data) {
    return writeStorage(GAME_CONFIG.STORAGE_KEY, data);
  },

  // 异步重置游戏
  resetGame() {
    var self = this;
    return deleteStorage(GAME_CONFIG.STORAGE_KEY).then(function() {
      return self.createNewData(1);
    });
  },

  // 开新一局：completed 为 true 时周目 +1 并继承资金
  startNewRun(completed) {
    var self = this;
    return readStorage(GAME_CONFIG.META_KEY).then(function(meta) {
      var m = meta || self.createMeta();
      if (!m.unlocked) m.unlocked = {};
      if (!m.endings) m.endings = {};
      if (completed) m.runs = (m.runs || 1) + 1;
      if (!m.runs) m.runs = 1;
      var data = self.createNewData(m.runs);
      return writeStorage(GAME_CONFIG.META_KEY, m).then(function() {
        return self.saveData(data).then(function() { return data; });
      });
    });
  },

  // 获取时段名称
  getPeriodName(period) {
    var names = { 1: '早上', 2: '中午', 3: '下午', 4: '晚上' };
    return names[period] || '';
  },

  getPeriodShort(period) {
    var names = { 1: '①', 2: '②', 3: '③', 4: '④' };
    return names[period] || '';
  },

  // 获取可用场景
  getAvailableScenes(period) {
    var sceneIds = PERIOD_SCENES[period] || [];
    return sceneIds.map(function(id) { return SCENES[id]; }).filter(Boolean);
  },

  // 每日课表：第1、3节固定有课，双数天中午加一节（2-3 节课）
  getSchedule(day) {
    var periods = [1, 3];
    if (day % 2 === 0) periods.push(2);
    periods.sort();
    var list = [];
    for (var i = 0; i < periods.length; i++) {
      var p = periods[i];
      var course = COURSES[(day * 3 + p * 2) % COURSES.length];
      list.push({ period: p, course: course });
    }
    return list;
  },

  getCourseForPeriod(day, period) {
    var list = this.getSchedule(day);
    for (var i = 0; i < list.length; i++) {
      if (list[i].period === period) return list[i].course;
    }
    return null;
  },

  // 当前时段是否是上课时段，返回伪场景供首页直接选择
  getClassScene(day, period) {
    var course = this.getCourseForPeriod(day, period);
    if (!course) return null;
    var gain = 5 + Math.floor(course.diff / 2);
    return {
      id: 'class_now',
      name: '上课 · ' + course.name,
      desc: '第 ' + period + ' 节 · ' + course.room + ' · 老师正在点名',
      icon: course.icon,
      bgImg: '/assets/images/scene_class_m.jpg',
      classNow: true,
      actions: [
        { id: 'attend', text: '认真听讲 学业+' + gain, energy: -12, study: gain, mood: -2, tag: 'class' },
        { id: 'attend_phone', text: '低头玩手机', energy: -4, study: 1, mood: 6, tag: 'class' },
        { id: 'attend_skip', text: '翘课溜走', energy: 6, study: -8, mood: 5, tag: 'skip' }
      ]
    };
  },

  getExamForPeriod(day, period) {
    for (var i = 0; i < EXAMS.length; i++) {
      if (EXAMS[i].day === day && EXAMS[i].period === period) return EXAMS[i];
    }
    return null;
  },

  getExamScene(exam) {
    return {
      id: 'exam_now',
      name: exam.name,
      desc: '考试时间到！平时学得怎么样，就看这一场了。',
      icon: exam.icon,
      bgImg: '/assets/images/scene_class_n.jpg',
      exam: true,
      actions: [{ id: 'take_exam', text: '📝 开始答题' }]
    };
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

    // 行为计数（成就用）
    var tag = tagOf(action);
    var counterKey = COUNTER_BY_TAG[tag];
    if (counterKey) result[counterKey] = (result[counterKey] || 0) + 1;
    if (result.money <= 5) result.lowMoney = true;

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

  // 考试结算
  doExam(data, exam) {
    var result = Object.assign({}, data);
    var classes = result.classCount || 0;
    var base = (result.study || 0) * 0.6 + Math.min(25, classes);
    var score = this.clamp(Math.round(base + Math.floor(Math.random() * 21) - 10), 0, 100);
    var grade = gradeOf(score);
    result.exams = (result.exams || []).concat([{ id: exam.id, name: exam.name, score: score, grade: grade }]);
    result.examAvg = examAvgOf(result.exams);
    if (score >= 60) {
      result.mood = this.clamp(result.mood + 10, 0, 100);
      result.study = this.clamp(result.study + 3, 0, 100);
    } else {
      result.mood = this.clamp(result.mood - 12, 0, 100);
    }
    result.log = (result.log || []).concat(['📝 ' + exam.name + '：' + score + ' 分（' + grade + '）']).slice(-20);
    result.pendingEvent = null;
    return result;
  },

  // 漏掉的考试按缺考 0 分处理
  recordMissedExams(data) {
    var result = Object.assign({}, data);
    var exams = result.exams || [];
    var changed = false;
    for (var i = 0; i < EXAMS.length; i++) {
      var e = EXAMS[i];
      if (e.day >= result.day) continue;
      var taken = false;
      for (var j = 0; j < exams.length; j++) {
        if (exams[j].id === e.id) taken = true;
      }
      if (!taken) {
        exams = exams.concat([{ id: e.id, name: e.name, score: 0, grade: 'F' }]);
        result.log = (result.log || []).concat(['❌ ' + e.name + '缺考，记 0 分']).slice(-20);
        changed = true;
      }
    }
    if (changed) {
      result.exams = exams;
      result.examAvg = examAvgOf(exams);
    }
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

    result = this.recordMissedExams(result);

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
    if (result.money <= 5) result.lowMoney = true;
    result.log = (result.log || []).concat(['🎲 ' + choice.text + ': ' + choice.result]).slice(-20);
    result.pendingEvent = null;
    var ending = this.checkEnding(result);
    if (ending) { result.gameOver = true; result.ending = ending; }
    return result;
  },

  // 坏结局检测
  checkEnding(data) {
    if (data.study <= 10) return findEnding('ending_dropout');
    if (data.money <= 0) return findEnding('ending_poverty');
    if (data.health <= 15) return findEnding('ending_sick');
    if (data.mood <= 15) return findEnding('ending_depressed');
    return null;
  },

  // 条件结局
  getEndingByCondition(data) {
    // 两场考试都考完且平均分过低 -> 挂科
    if (data.exams && data.exams.length >= EXAMS.length && (data.examAvg || 0) < 40) {
      return findEnding('ending_fail');
    }
    for (var i = 0; i < ENDINGS.length; i++) {
      var ending = ENDINGS[i];
      if (ending.id === 'ending_fail') continue;
      if (ending.condition && Object.keys(ending.condition).length > 0) {
        var match = true;
        var condKeys = Object.keys(ending.condition);
        for (var j = 0; j < condKeys.length; j++) {
          if ((data[condKeys[j]] || 0) < ending.condition[condKeys[j]]) { match = false; break; }
        }
        if (match) return ending;
      }
    }
    return findEnding('ending_graduate');
  },

  // ====== 成就 / 图鉴 ======
  getMeta() {
    var self = this;
    return readStorage(GAME_CONFIG.META_KEY).then(function(meta) {
      return meta || self.createMeta();
    });
  },

  hasExam(data, examId, minScore) {
    var exams = data.exams || [];
    for (var i = 0; i < exams.length; i++) {
      if (exams[i].id === examId && (exams[i].score || 0) >= minScore) return true;
    }
    return false;
  },

  evalAchievement(id, data, meta) {
    switch (id) {
      case 'first_step': return true;
      case 'attend10': return (data.classCount || 0) >= 10;
      case 'skip5': return (data.skipCount || 0) >= 5;
      case 'work5': return (data.workCount || 0) >= 5;
      case 'eat10': return (data.eatCount || 0) >= 10;
      case 'buy10': return (data.buyCount || 0) >= 10;
      case 'sport5': return (data.exerciseCount || 0) >= 5;
      case 'night5': return (data.nightCount || 0) >= 5;
      case 'study90': return (data.study || 0) >= 90;
      case 'money1000': return (data.money || 0) >= 1000;
      case 'health95': return (data.health || 0) >= 95;
      case 'social90': return (data.social || 0) >= 90;
      case 'mood95': return (data.mood || 0) >= 95;
      case 'midterm60': return this.hasExam(data, 'midterm', 60);
      case 'exam85': return (data.examAvg || 0) >= 85;
      case 'exampass': return this.hasExam(data, 'midterm', 60) && this.hasExam(data, 'final', 60);
      case 'poor': return !!data.lowMoney;
      case 'good_ending': return !!(data.ending && ['ending_scholar', 'ending_ceo', 'ending_athlete', 'ending_popular', 'ending_happy', 'ending_top'].indexOf(data.ending.id) >= 0);
      case 'all_ending': return Object.keys(meta.endings || {}).length >= ENDINGS.length;
      case 'run2': return (data.run || 1) >= 2;
      default: return false;
    }
  },

  // 汇总成就与结局图鉴，返回本次新解锁的成就
  syncMeta(data) {
    var self = this;
    return readStorage(GAME_CONFIG.META_KEY).then(function(meta) {
      var m = meta || self.createMeta();
      if (!m.unlocked) m.unlocked = {};
      if (!m.endings) m.endings = {};
      var newOnes = [];
      if (data.ending && data.ending.id) m.endings[data.ending.id] = true;
      if ((data.examAvg || 0) > (m.bestExam || 0)) m.bestExam = data.examAvg;
      for (var i = 0; i < ACHIEVEMENTS.length; i++) {
        var a = ACHIEVEMENTS[i];
        if (m.unlocked[a.id]) continue;
        if (self.evalAchievement(a.id, data, m)) {
          m.unlocked[a.id] = true;
          newOnes.push(a);
        }
      }
      return writeStorage(GAME_CONFIG.META_KEY, m).then(function() { return newOnes; });
    });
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

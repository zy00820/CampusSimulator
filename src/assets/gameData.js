// 校园生活模拟器 - 游戏数据配置
// 所有资源内嵌，避免网络请求

export const SCENES = {
  morning: {
    id: 'morning',
    name: '清晨宿舍',
    desc: '阳光透过窗帘，新的一天开始了。',
    bg: '#2d3436',
    bgImg: '/assets/images/scene_dorm_m.jpg',
    icon: '🌅',
    actions: [
      { id: 'wake_up', text: '起床洗漱', energy: -5, mood: 5, nextPeriod: true },
      { id: 'sleep_in', text: '再睡会儿', energy: 10, mood: -10, late: true },
      { id: 'exercise', text: '晨跑锻炼', energy: -15, health: 15, mood: 5 },
      { id: 'study_morning', text: '早起背单词', energy: -10, study: 15 }
    ]
  },
  canteen_breakfast: {
    id: 'canteen_breakfast',
    name: '食堂·早餐',
    desc: '食堂飘来包子油条的香味。',
    bg: '#e17055',
    bgImg: '/assets/images/scene_canteen_m.jpg',
    icon: '🥟',
    actions: [
      { id: 'eat_normal', text: '吃常规早餐', money: -10, energy: 20, health: 5 },
      { id: 'eat_good', text: '吃营养早餐', money: -20, energy: 30, health: 15 },
      { id: 'skip_breakfast', text: '不吃了', mood: -5, energy: -15, health: -5 },
      { id: 'social_breakfast', text: '和同学一起吃', money: -15, energy: 15, social: 15, mood: 10 }
    ]
  },
  classroom: {
    id: 'classroom',
    name: '教室',
    desc: '老师在讲台上讲课，同学们认真听讲。',    bgImg: '/assets/images/scene_class_m.jpg',
    icon: '📚',
    actions: [
      { id: 'listen_careful', text: '认真听讲', energy: -10, study: 20, mood: 5 },
      { id: 'listen_sleep', text: '边听边睡', energy: 10, study: -5, mood: 5 },
      { id: 'chat_class', text: '和同学聊天', social: 10, mood: 15, study: -10 },
      { id: 'skip_class', text: '逃课上网', money: -20, mood: 20, study: -25 }
    ]
  },
  library: {
    id: 'library',
    name: '图书馆',
    desc: '安静的图书馆是学习的好地方。',    bgImg: '/assets/images/scene_library_m.jpg',
    icon: '📖',
    actions: [
      { id: 'read_books', text: '认真读书', energy: -15, study: 25, mood: 5 },
      { id: 'group_study', text: '小组讨论', energy: -10, study: 15, social: 10 },
      { id: 'sleep_library', text: '小憩一会', energy: 15, mood: 5, study: -5 },
      { id: 'help_study', text: '帮同学答疑', energy: -10, study: 10, social: 20 }
    ]
  },
  playground: {
    id: 'playground',
    name: '操场',
    desc: '同学们在操场上运动。',    bgImg: '/assets/images/scene_playground_d.jpg',
    icon: '⚽',
    actions: [
      { id: 'play_basketball', text: '打篮球', energy: -25, health: 20, mood: 15, social: 10 },
      { id: 'play_football', text: '踢足球', energy: -30, health: 25, mood: 15, social: 15 },
      { id: 'run', text: '慢跑', energy: -20, health: 15, mood: 5 },
      { id: 'walk', text: '散步看风景', energy: -5, health: 5, mood: 10 }
    ]
  },
  canteen_lunch: {
    id: 'canteen_lunch',
    name: '食堂·午餐',
    desc: '午餐时间，食堂人声鼎沸。',    bgImg: '/assets/images/scene_canteen_n.jpg',
    icon: '🍚',
    actions: [
      { id: 'eat_lunch_1', text: '一荤两素', money: -15, energy: 25, health: 10 },
      { id: 'eat_lunch_2', text: '吃火锅', money: -50, energy: 35, mood: 20, social: 15 },
      { id: 'eat_noodle', text: '吃碗面条', money: -8, energy: 15, health: 5 },
      { id: 'skip_lunch', text: '减肥不吃', money: 0, energy: -20, health: -15, mood: -10 }
    ]
  },
  shop: {
    id: 'shop',
    name: '小卖部',
    desc: '校门口的小卖部，琳琅满目。',    bgImg: '/assets/images/scene_store.jpg',
    icon: '🏪',
    actions: [
      { id: 'buy_snack', text: '买零食', money: -15, mood: 10, energy: 5, health: -5 },
      { id: 'buy_drink', text: '买饮料', money: -10, mood: 5, energy: 10 },
      { id: 'buy_book', text: '买参考书', money: -30, study: 15 },
      { id: 'buy_gift', text: '买小礼物', money: -25, social: 15, mood: 10 }
    ]
  },
  dorm_night: {
    id: 'dorm_night',
    name: '夜晚宿舍',
    desc: '夜深了，室友们都在各自忙。',    bgImg: '/assets/images/scene_dorm_n.jpg',
    icon: '🌙',
    actions: [
      { id: 'sleep_early', text: '早睡养神', energy: 35, health: 10, mood: 5 },
      { id: 'chat_night', text: '卧谈会', energy: -5, social: 20, mood: 25 },
      { id: 'study_night', text: '熬夜复习', energy: -25, study: 30, health: -15, mood: -10 },
      { id: 'game_night', text: '打游戏', energy: -20, mood: 20, study: -15 }
    ]
  }
};

// 时间段可用场景
export const PERIOD_SCENES = {
  1: ['morning', 'canteen_breakfast', 'classroom', 'library'],  // 早上
  2: ['canteen_lunch', 'playground', 'shop'],                     // 中午
  3: ['classroom', 'library', 'playground', 'shop'],              // 下午
  4: ['dorm_night', 'library', 'canteen_lunch']                   // 晚上(食堂用晚餐)
};

// 随机事件库
export const RANDOM_EVENTS = [
  {
    id: 'ev_quiz',
    title: '突击小测',
    desc: '老师突然宣布今天有小测！',
    choices: [
      { text: '硬着头皮考', effect: { study: -5, mood: -10 }, result: '考完发现不会的好多...' },
      { text: '抄同桌的', effect: { study: -15, mood: 5 }, result: '幸好没被发现，但心里不踏实。' },
      { text: '请假走人', effect: { mood: -5, study: -10 }, result: '躲过一劫，但是缺了课。' }
    ]
  },
  {
    id: 'ev_gift',
    title: '生日惊喜',
    desc: '今天是你生日！室友给你准备了惊喜！',
    choices: [
      { text: '感动落泪', effect: { mood: 30, social: 15 }, result: '室友们太好了！' },
      { text: '请大家吃饭', effect: { money: -80, mood: 25, social: 20 }, result: '钱花了但很开心！' },
      { text: '低调过生日', effect: { mood: 10 }, result: '简单也是一种幸福。' }
    ]
  },
  {
    id: 'ev_rain',
    title: '突然下雨',
    desc: '天空突然下起倾盆大雨！',
    choices: [
      { text: '淋雨狂奔', effect: { health: -15, mood: -10 }, result: '浑身湿透，可能要感冒...' },
      { text: '躲雨等雨停', effect: { energy: -5, mood: -5 }, result: '等了半小时，雨终于小了。' },
      { text: '借伞回宿舍', effect: { social: 5, mood: 5 }, result: '舍友真好，给你送来了伞。' }
    ]
  },
  {
    id: 'ev_love',
    title: '心动时刻',
    desc: '你喜欢的那个ta主动找你说话了！',
    choices: [
      { text: '紧张回应', effect: { mood: 25, energy: -5 }, result: '心跳加速，差点说不出话...' },
      { text: '约ta吃饭', effect: { money: -60, mood: 30, social: 25 }, result: '成功约到！感觉要恋爱了！' },
      { text: '高冷装逼', effect: { mood: -15, social: -10 }, result: '后悔没好好回应...' }
    ]
  },
  {
    id: 'ev_bullshit',
    title: '校园八卦',
    desc: '听到一个惊天大八卦！',
    choices: [
      { text: '疯狂吃瓜', effect: { mood: 15, study: -10 }, result: '八卦真香，但耽误了学习。' },
      { text: '理性看待', effect: { mood: 5 }, result: '看看就好，不必当真。' },
      { text: '传播给朋友', effect: { social: 15, mood: 10 }, result: '朋友觉得你消息灵通！' }
    ]
  },
  {
    id: 'ev_scholarship',
    title: '奖学金来了',
    desc: '你获得了一笔奖学金！',
    choices: [
      { text: '全部存起来', effect: { money: 500, mood: 20 }, result: '积少成多，理财有道！' },
      { text: '请客庆祝', effect: { money: -150, mood: 30, social: 25 }, result: '兄弟们高呼万岁！' },
      { text: '买新装备', effect: { money: 300, mood: 15 }, result: '给自己买了新耳机！' }
    ]
  },
  {
    id: 'ev_sick',
    title: '身体不适',
    desc: '感觉有点发烧...',
    choices: [
      { text: '去医务室', effect: { money: -30, health: 10, energy: 15 }, result: '医生说没大碍，注意休息。' },
      { text: '硬扛着上课', effect: { health: -20, energy: -20, study: -5 }, result: '差点晕倒在教室...' },
      { text: '请假休息', effect: { energy: 30, health: 5, mood: -5 }, result: '好好睡了一觉，好多了。' }
    ]
  },
  {
    id: 'ev_part_time',
    title: '兼职机会',
    desc: '有个兼职日结100元，要不要去？',
    choices: [
      { text: '立刻去做', effect: { money: 100, energy: -25, study: -15 }, result: '虽然累但赚到了钱！' },
      { text: '先看看学习', effect: { mood: 5 }, result: '学业优先，以后再说。' },
      { text: '找朋友一起', effect: { money: 50, energy: -15, social: 15 }, result: '一起干活有说有笑！' }
    ]
  },
  {
    id: 'ev_broken_heart',
    title: '失恋了...',
    desc: '喜欢了很久的人说只是好朋友...',
    choices: [
      { text: '借酒消愁', effect: { money: -50, mood: -30, health: -10 }, result: '借酒消愁愁更愁...' },
      { text: '哭一场就好', effect: { mood: -10, mood_recover: 15 }, result: '哭完舒服多了，振作起来！' },
      { text: '化悲痛为力量', effect: { study: 20, mood: -5 }, result: '学习使我快乐！' }
    ]
  },
  {
    id: 'ev_festival',
    title: '节日活动',
    desc: '学校举办联欢晚会！',
    choices: [
      { text: '盛装出席', effect: { mood: 25, social: 20, energy: -15 }, result: '玩得很开心，认识了新朋友！' },
      { text: '上台表演', effect: { mood: 35, social: 30, energy: -25 }, result: '掌声雷动！成了校园明星！' },
      { text: '在家刷手机', effect: { mood: -10 }, result: '错过了精彩活动...' }
    ]
  }
];

// 结局判定
export const ENDINGS = [
  {
    id: 'ending_scholar',
    title: '学霸之路',
    condition: { study: 80 },
    icon: '🎓',
    desc: '你的努力得到了回报！保研名校，前程似锦！',
    bg: '#0984e3'
  },
  {
    id: 'ending_ceo',
    title: '商业天才',
    condition: { money: 800 },
    icon: '💰',
    desc: '在校园就展现了商业天赋，成为创业新贵！',
    bg: '#00b894'
  },
  {
    id: 'ending_athlete',
    title: '运动健将',
    condition: { health: 85 },
    icon: '🏆',
    desc: '体魄过人，成为校队主力，走上职业之路！',
    bg: '#e17055'
  },
  {
    id: 'ending_popular',
    title: '校园明星',
    condition: { social: 80 },
    icon: '🌟',
    desc: '人缘极好，朋友遍天下，社交达人！',
    bg: '#fd79a8'
  },
  {
    id: 'ending_happy',
    title: '快乐日常',
    condition: { mood: 75 },
    icon: '😊',
    desc: '虽然不是最优秀的，但每天都很快乐！',
    bg: '#fdcb6e'
  },
  {
    id: 'ending_graduate',
    title: '普通毕业',
    condition: {},
    icon: '📄',
    desc: '平平淡淡但充实的四年，顺利毕业！',
    bg: '#636e72'
  },
  {
    id: 'ending_dropout',
    title: '退学警告',
    condition: { study: 10 },
    icon: '⚠️',
    desc: '再不努力就要被劝退了...',
    bg: '#d63031'
  },
  {
    id: 'ending_poverty',
    title: '穷困潦倒',
    condition: { money: 0 },
    icon: '😫',
    desc: '山穷水尽，连饭都吃不起了...',
    bg: '#2d3436'
  },
  {
    id: 'ending_sick',
    title: '身体垮了',
    condition: { health: 15 },
    icon: '🏥',
    desc: '长期不注意身体，只能休学养伤...',
    bg: '#d63031'
  },
  {
    id: 'ending_depressed',
    title: '抑郁休学',
    condition: { mood: 15 },
    icon: '💔',
    desc: '心理问题严重，需要好好调理...',
    bg: '#2d3436'
  }
];

// 游戏常量
export const GAME_CONFIG = {
  MAX_DAYS: 14,  // 游戏总天数
  MAX_PERIOD: 4, // 每天时段数
  STORAGE_KEY: 'campus_game_data'
};

// 统计数值
export const STATS = [
  { key: 'energy', name: '体力', icon: '⚡', max: 100, color: '#f39c12' },
  { key: 'mood', name: '心情', icon: '😊', max: 100, color: '#e74c3c' },
  { key: 'health', name: '健康', icon: '❤️', max: 100, color: '#e74c3c' },
  { key: 'study', name: '学业', icon: '📚', max: 100, color: '#3498db' },
  { key: 'social', name: '社交', icon: '👥', max: 100, color: '#9b59b6' },
  { key: 'money', name: '金钱', icon: '💰', max: 2000, color: '#f1c40f' }
];

// ===== 世界杯历史数据（1930-2022） =====
const WORLD_CUP_EDITIONS = [
  { year: 1930, host: '乌拉圭', champion: '乌拉圭', runnerUp: '阿根廷', score: '4-2', fourth: ['美国', '南斯拉夫'] },
  { year: 1934, host: '意大利', champion: '意大利', runnerUp: '捷克斯洛伐克', score: '2-1', fourth: ['德国', '奥地利'] },
  { year: 1938, host: '法国', champion: '意大利', runnerUp: '匈牙利', score: '4-2', fourth: ['巴西', '瑞典'] },
  { year: 1950, host: '巴西', champion: '乌拉圭', runnerUp: '巴西', score: '2-1', fourth: ['瑞典', '西班牙'] },
  { year: 1954, host: '瑞士', champion: '西德', runnerUp: '匈牙利', score: '3-2', fourth: ['奥地利', '乌拉圭'] },
  { year: 1958, host: '瑞典', champion: '巴西', runnerUp: '瑞典', score: '5-2', fourth: ['法国', '西德'] },
  { year: 1962, host: '智利', champion: '巴西', runnerUp: '捷克斯洛伐克', score: '3-1', fourth: ['智利', '南斯拉夫'] },
  { year: 1966, host: '英格兰', champion: '英格兰', runnerUp: '西德', score: '4-2', fourth: ['葡萄牙', '苏联'] },
  { year: 1970, host: '墨西哥', champion: '巴西', runnerUp: '意大利', score: '4-1', fourth: ['西德', '乌拉圭'] },
  { year: 1974, host: '西德', champion: '西德', runnerUp: '荷兰', score: '2-1', fourth: ['波兰', '巴西'] },
  { year: 1978, host: '阿根廷', champion: '阿根廷', runnerUp: '荷兰', score: '3-1', fourth: ['巴西', '意大利'] },
  { year: 1982, host: '西班牙', champion: '意大利', runnerUp: '西德', score: '3-1', fourth: ['波兰', '法国'] },
  { year: 1986, host: '墨西哥', champion: '阿根廷', runnerUp: '西德', score: '3-2', fourth: ['法国', '比利时'] },
  { year: 1990, host: '意大利', champion: '西德', runnerUp: '阿根廷', score: '1-0', fourth: ['意大利', '英格兰'] },
  { year: 1994, host: '美国', champion: '巴西', runnerUp: '意大利', score: '0-0(3-2)', fourth: ['瑞典', '保加利亚'] },
  { year: 1998, host: '法国', champion: '法国', runnerUp: '巴西', score: '3-0', fourth: ['荷兰', '克罗地亚'] },
  { year: 2002, host: '韩国/日本', champion: '巴西', runnerUp: '德国', score: '2-0', fourth: ['土耳其', '韩国'] },
  { year: 2006, host: '德国', champion: '意大利', runnerUp: '法国', score: '1-1(5-3)', fourth: ['德国', '葡萄牙'] },
  { year: 2010, host: '南非', champion: '西班牙', runnerUp: '荷兰', score: '1-0', fourth: ['德国', '乌拉圭'] },
  { year: 2014, host: '巴西', champion: '德国', runnerUp: '阿根廷', score: '1-0', fourth: ['荷兰', '巴西'] },
  { year: 2018, host: '俄罗斯', champion: '法国', runnerUp: '克罗地亚', score: '4-2', fourth: ['比利时', '英格兰'] },
  { year: 2022, host: '卡塔尔', champion: '阿根廷', runnerUp: '法国', score: '3-3(4-2)', fourth: ['克罗地亚', '摩洛哥'] }
];

// 标准化的球队名称映射
const TEAM_NAME_MAP = {
  '西德': '德国',
  '苏联': '俄罗斯',
  '捷克斯洛伐克': '捷克'
};

// 获取标准化球队名
function normalizeName(name) {
  return TEAM_NAME_MAP[name] || name;
}

// 构建历史统计数据
function buildHistoryData(upToYear) {
  const editions = upToYear
    ? WORLD_CUP_EDITIONS.filter(e => e.year <= upToYear)
    : WORLD_CUP_EDITIONS;

  const stats = {};

  function ensure(team) {
    const n = normalizeName(team);
    if (!stats[n]) {
      stats[n] = { name: n, champion: 0, runnerUp: 0, semiFinal: 0, appearances: 0, years: [] };
    }
    return stats[n];
  }

  editions.forEach((ed, idx) => {
    // 冠军
    const c = ensure(ed.champion);
    c.champion++;
    c.appearances++;
    c.years.push({ year: ed.year, result: '冠军' });

    // 亚军
    const r = ensure(ed.runnerUp);
    r.runnerUp++;
    r.appearances++;
    r.years.push({ year: ed.year, result: '亚军' });

    // 四强（第三第四）
    if (ed.fourth && Array.isArray(ed.fourth)) {
      ed.fourth.forEach(sfTeam => {
        const s = ensure(sfTeam);
        s.semiFinal++;
        s.appearances++;
        s.years.push({ year: ed.year, result: '四强' });
      });
    }

    // 主办国额外算一次参赛（即使不是四强，这里只统计进入四强的队伍）
    // 更精确的方式需要所有参赛国数据，但我们只记录进入四强的国家
  });

  return stats;
}

// 获取所有有数据的国家
function getAllTeams(stats) {
  return Object.keys(stats).sort();
}
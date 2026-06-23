// ===== 预测算法 =====

/**
 * 基于历史数据进行夺冠概率预测
 * 算法核心权重:
 * - 夺冠次数权重
 * - 近期表现加权（越近权重越高）
 * - 亚军/四强作为加分
 * - 总参赛次数作为稳定度指标
 */

function runPrediction(upToYear) {
  const rawStats = buildHistoryData(upToYear);
  const editions = upToYear
    ? WORLD_CUP_EDITIONS.filter(e => e.year <= upToYear)
    : WORLD_CUP_EDITIONS;
  const totalEditions = editions.length;

  // 计算每支球队的得分
  const scores = {};

  Object.keys(rawStats).forEach(name => {
    const team = rawStats[name];
    let score = 0;

    // 1. 基础夺冠分（60分基础，每多一次+20）
    const championPoints = team.champion * 80;

    // 2. 亚军分（每次30分）
    const runnerUpPoints = team.runnerUp * 30;

    // 3. 四强分（每次15分）
    const semiPoints = team.semiFinal * 15;

    // 4. 近期表现加权（近5届翻倍，近3届再翻倍）
    let recentBonus = 0;
    const recentYears = editions.slice(-5); // 近5届
    const hotYears = editions.slice(-3);     // 近3届

    team.years.forEach(entry => {
      const isRecent = recentYears.some(e => e.year === entry.year);
      const isHot = hotYears.some(e => e.year === entry.year);

      let multiplier = 1;
      if (isHot) multiplier = 3;
      else if (isRecent) multiplier = 2;

      if (entry.result === '冠军') recentBonus += 30 * multiplier;
      else if (entry.result === '亚军') recentBonus += 15 * multiplier;
      else if (entry.result === '四强') recentBonus += 8 * multiplier;
    });

    // 5. 参赛稳定性加分（进入四强的届数占比）
    const consistency = team.appearances / totalEditions;
    const consistencyPoints = consistency * 40;

    score = championPoints + runnerUpPoints + semiPoints + recentBonus + consistencyPoints;

    scores[name] = {
      name,
      score,
      stats: team,
      champion: team.champion,
      runnerUp: team.runnerUp,
      semiFinal: team.semiFinal,
      appearances: team.appearances,
      totalEditions
    };
  });

  // 转换为数组并排序
  let results = Object.values(scores).sort((a, b) => b.score - a.score);

  // 只保留得分 > 0 的队伍，且至少进入过四强
  results = results.filter(r => r.score > 0);

  // 用 softmax 将得分转换为概率
  const maxScore = results.length > 0 ? results[0].score : 1;
  // 使用温度参数让概率分布更合理
  const temperature = 0.6;
  const expScores = results.map(r => Math.exp((r.score / maxScore) / temperature));
  const sumExp = expScores.reduce((a, b) => a + b, 0);

  results.forEach((r, i) => {
    r.probability = (expScores[i] / sumExp) * 100;
  });

  // 再次按概率排序
  results.sort((a, b) => b.probability - a.probability);

  // 只显示概率 > 0.5% 的队伍
  results = results.filter(r => r.probability > 0.5);

  // 补齐概率到100%
  const totalProb = results.reduce((s, r) => s + r.probability, 0);
  if (totalProb > 0 && results.length > 0) {
    results.forEach(r => {
      r.probability = (r.probability / totalProb) * 100;
    });
  }

  return results.slice(0, 20); // 最多展示前20
}

function getTeamDetail(teamName, upToYear) {
  const editions = upToYear
    ? WORLD_CUP_EDITIONS.filter(e => e.year <= upToYear)
    : WORLD_CUP_EDITIONS;
  
  const teamHistory = [];
  editions.forEach(ed => {
    const n = normalizeName;
    const role = [];
    if (n(ed.champion) === teamName) role.push({ year: ed.year, result: '冠军' });
    if (n(ed.runnerUp) === teamName) role.push({ year: ed.year, result: '亚军' });
    if (ed.fourth && ed.fourth.some(f => n(f) === teamName)) role.push({ year: ed.year, result: '四强' });
    teamHistory.push(...role);
  });

  return teamHistory.sort((a, b) => b.year - a.year);
}
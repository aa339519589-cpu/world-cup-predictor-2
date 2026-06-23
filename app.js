// ===== 应用主逻辑 =====

(function() {
  const editionSelect = document.getElementById('edition-select');
  const predictBtn = document.getElementById('predict-btn');
  const rankingList = document.getElementById('ranking-list');
  const historyBody = document.getElementById('history-body');
  const asOfBadge = document.getElementById('as-of-badge');
  const detailSection = document.getElementById('detail-section');
  const teamDetail = document.getElementById('team-detail');

  let currentUpToYear = 2022;
  let currentResults = [];

  // 初始化下拉框
  function initSelect() {
    const years = WORLD_CUP_EDITIONS.map(e => e.year);
    years.forEach(year => {
      const opt = document.createElement('option');
      opt.value = year;
      opt.textContent = year;
      editionSelect.appendChild(opt);
    });
    editionSelect.value = '2022';
  }

  // 渲染历史表格
  function renderHistory() {
    const fragment = document.createDocumentFragment();
    WORLD_CUP_EDITIONS.forEach(ed => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${ed.year}</td>
        <td>${ed.host}</td>
        <td class="champion-text">${ed.champion}</td>
        <td>${ed.runnerUp}</td>
        <td>${ed.score}</td>
      `;
      fragment.appendChild(tr);
    });
    historyBody.appendChild(fragment);
  }

  // 渲染排名
  function renderRanking(results) {
    if (!results || results.length === 0) {
      rankingList.innerHTML = '<div class="placeholder">暂无预测数据</div>';
      return;
    }

    const fragment = document.createDocumentFragment();

    results.forEach((r, idx) => {
      const div = document.createElement('div');
      div.className = 'rank-item';
      div.dataset.team = r.name;

      const prob = r.probability.toFixed(1);
      const barWidth = Math.max(r.probability, 1);

      div.innerHTML = `
        <span class="rank-number">#${idx + 1}</span>
        <span class="team-name">${r.name}</span>
        <div class="probability-bar-container">
          <div class="probability-bar" style="width: ${barWidth}%"></div>
        </div>
        <span class="probability-text">${prob}%</span>
      `;

      div.addEventListener('click', () => showDetail(r.name));
      fragment.appendChild(div);
    });

    rankingList.innerHTML = '';
    rankingList.appendChild(fragment);
  }

  // 显示球队详情
  function showDetail(teamName) {
    const results = currentResults;
    const team = results.find(r => r.name === teamName);
    if (!team) return;

    const history = getTeamDetail(teamName, currentUpToYear);

    let historyHtml = '';
    if (history.length > 0) {
      historyHtml = '<div class="detail-history"><h3>历届成绩</h3><div class="detail-history-list">';
      history.forEach(h => {
        let cls = '';
        if (h.result === '冠军') cls = 'champion';
        else if (h.result === '亚军') cls = 'runner-up';
        else cls = 'semi';
        historyHtml += `<span class="history-chip ${cls}">${h.year} ${h.result}</span>`;
      });
      historyHtml += '</div></div>';
    }

    teamDetail.innerHTML = `
      <h2 style="margin-bottom:12px;">${team.name}</h2>
      <div class="team-detail-grid">
        <div class="detail-card">
          <div class="label">夺冠次数</div>
          <div class="value">${team.champion}</div>
          <div class="sub">次</div>
        </div>
        <div class="detail-card">
          <div class="label">亚军次数</div>
          <div class="value">${team.runnerUp}</div>
          <div class="sub">次</div>
        </div>
        <div class="detail-card">
          <div class="label">四强次数</div>
          <div class="value">${team.semiFinal}</div>
          <div class="sub">次</div>
        </div>
        <div class="detail-card">
          <div class="label">夺冠概率</div>
          <div class="value">${team.probability.toFixed(1)}%</div>
          <div class="sub">基于${team.totalEditions}届数据</div>
        </div>
      </div>
      ${historyHtml}
    `;

    detailSection.style.display = 'block';
    detailSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // 执行预测
  function doPrediction() {
    const upToYear = parseInt(editionSelect.value, 10);
    currentUpToYear = upToYear;

    const results = runPrediction(upToYear);
    currentResults = results;

    asOfBadge.textContent = `基于截至 ${upToYear} 年的数据`;
    renderRanking(results);

    // 隐藏旧的详情
    detailSection.style.display = 'none';
  }

  // 事件绑定
  predictBtn.addEventListener('click', doPrediction);
  editionSelect.addEventListener('change', doPrediction);

  // 启动
  initSelect();
  renderHistory();
  doPrediction();
})();
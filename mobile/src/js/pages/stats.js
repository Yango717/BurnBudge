// ===== 统计页 =====

let statsPeriod = 'month'; // month | week | day

App.onNavigate.stats = function() {
  if (typeof echarts === 'undefined') {
    document.getElementById('page-stats').innerHTML =
      '<p class="text-muted" style="text-align:center;padding:60px;">图表加载中...</p>';
    return;
  }
  renderStats();
};

function renderStats() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const day = now.getDate();

  let records;
  if (statsPeriod === 'month') {
    records = Store.getRecordsByMonth(year, month);
  } else if (statsPeriod === 'week') {
    records = Store.getRecordsByWeek(year, month, day);
  } else {
    records = Store.getRecordsByDay(year, month, day);
  }

  const config = Store.getConfig();
  const totalSpent = Store.getTotalSpent(null, records);

  // 分类汇总
  const catStats = config.categories.map(cat => {
    const spent = Store.getTotalSpent(cat.id, records);
    const percent = totalSpent > 0 ? Math.round((spent / totalSpent) * 100) : 0;
    const budgetPercent = Store.getBudgetPercent(cat.id, spent);
    return { ...cat, spent, percent, budgetPercent };
  }).sort((a, b) => b.spent - a.spent);

  const periodLabel = statsPeriod === 'month' ? '本月' : statsPeriod === 'week' ? '本周' : '今日';

  // 汇总表
  let tableRows = catStats.map(c => `
    <tr>
      <td>${c.icon} ${c.name}</td>
      <td>¥ ${c.spent.toLocaleString()}</td>
      <td>${c.percent}%</td>
      <td>¥ ${(c.budget || 0).toLocaleString()}</td>
      <td><span class="badge ${c.budgetPercent >= 70 ? 'badge-warn' : 'badge-normal'}">${c.budgetPercent >= 70 ? '⚠ ' : ''}${c.budgetPercent}%</span></td>
    </tr>
  `).join('');

  const page = document.getElementById('page-stats');
  page.innerHTML = `
    <div class="time-toggle">
      <span class="tag ${statsPeriod === 'month' ? 'tag-active' : 'tag-default'} period-btn" data-p="month">本月</span>
      <span class="tag ${statsPeriod === 'week' ? 'tag-active' : 'tag-default'} period-btn" data-p="week">本周</span>
      <span class="tag ${statsPeriod === 'day' ? 'tag-active' : 'tag-default'} period-btn" data-p="day">今日</span>
    </div>

    <div class="flex gap-16 mb-14">
      <div class="chart-box chart-half">
        <div style="font-weight:600;font-size:14px;color:#1a1a2e;margin-bottom:12px;">${periodLabel}分类占比</div>
        <div id="pie-chart" style="height:280px;"></div>
      </div>
      <div class="chart-box chart-half">
        <div style="font-weight:600;font-size:14px;color:#1a1a2e;margin-bottom:12px;">${periodLabel}每日消费趋势</div>
        <div id="line-chart" style="height:280px;"></div>
      </div>
    </div>

    <div class="card">
      <div style="font-weight:600;font-size:14px;color:#1a1a2e;margin-bottom:12px;">${periodLabel}分类汇总</div>
      <table class="table">
        <thead><tr><th>分类</th><th>金额</th><th>占比</th><th>预算</th><th>进度</th></tr></thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>`;

  // 时间切换
  document.querySelectorAll('.period-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      statsPeriod = this.dataset.p;
      renderStats();
    });
  });

  // 饼图
  renderPieChart(catStats, totalSpent);

  // 折线图
  renderLineChart(records);
}

function renderPieChart(catStats, totalSpent) {
  const chart = echarts.init(document.getElementById('pie-chart'));
  const data = catStats.filter(c => c.spent > 0).map(c => ({
    name: c.name,
    value: c.spent
  }));
  const colors = ['#2c7be5', '#e74c3c', '#f39c12', '#27ae60', '#8e44ad', '#1abc9c'];

  chart.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
    color: colors,
    series: [{
      type: 'pie',
      radius: ['50%', '75%'],
      center: ['50%', '55%'],
      itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
      data: data.length > 0 ? data : [{ name: '暂无数据', value: 1, itemStyle: { color: '#e8eef4' } }]
    }]
  });
}

function renderLineChart(records) {
  const chart = echarts.init(document.getElementById('line-chart'));

  // 按日期汇总
  const dailyMap = {};
  records.forEach(r => {
    const d = r.date.slice(0, 10);
    dailyMap[d] = (dailyMap[d] || 0) + r.amount;
  });

  const dates = Object.keys(dailyMap).sort();
  const values = dates.map(d => dailyMap[d]);

  chart.setOption({
    tooltip: { trigger: 'axis', formatter: p => `${p[0].axisValue}<br/>消费: ¥${p[0].value}` },
    grid: { left: 50, right: 16, top: 12, bottom: 24 },
    xAxis: {
      type: 'category',
      data: dates.length > 0 ? dates.map(d => d.slice(5)) : ['暂无'],
      axisLine: { lineStyle: { color: '#dce8f5' } },
      axisLabel: { color: '#5e7fa3', fontSize: 10 }
    },
    yAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#e8eef4' } },
      axisLabel: { color: '#5e7fa3', fontSize: 10 }
    },
    series: [{
      type: 'line',
      data: values.length > 0 ? values : [0],
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      lineStyle: { color: '#2c7be5', width: 2 },
      itemStyle: { color: '#2c7be5' },
      areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1,
        colorStops: [{ offset: 0, color: 'rgba(44,123,229,0.2)' }, { offset: 1, color: 'rgba(44,123,229,0)' }] } }
    }]
  });
}

// ===== 记录页 =====

App.onNavigate.records = function() {
  renderRecords();
};

function renderRecords(searchQuery, filterCatId) {
  const config = Store.getConfig();
  const records = searchQuery || filterCatId
    ? Store.searchRecords(searchQuery || '', filterCatId || '')
    : Store.getRecords();

  // 按时间降序排列
  const sorted = [...records].sort((a, b) => new Date(b.date) - new Date(a.date));

  // 按天分组
  const groups = {};
  sorted.forEach(r => {
    const d = new Date(r.date);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
    if (!groups[key]) groups[key] = [];
    groups[key].push(r);
  });

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth()+1).padStart(2,'0')}-${String(today.getDate()).padStart(2,'0')}`;
  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth()+1).padStart(2,'0')}-${String(yesterday.getDate()).padStart(2,'0')}`;

  function dayLabel(key) {
    if (key === todayKey) return '今天';
    if (key === yesterdayKey) return '昨天';
    const d = new Date(key);
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    return `${d.getMonth()+1}月${d.getDate()}日 · ${weekdays[d.getDay()]}`;
  }

  let cardsHTML = '';
  for (const [day, recs] of Object.entries(groups).sort((a, b) => b[0].localeCompare(a[0]))) {
    cardsHTML += `<div class="date-header">${dayLabel(day)}</div>`;
    recs.forEach(r => {
      const cat = Store.getCategoryById(r.categoryId);
      const icon = cat ? cat.icon : '📌';
      const name = cat ? cat.name : '未知';
      const d = new Date(r.date);
      const time = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
      cardsHTML += `
        <div class="record-card">
          <div class="flex-center gap-10">
            <div class="record-icon">${icon}</div>
            <div>
              <div style="font-weight:600;font-size:14px;color:#1a1a2e;">${escHtml(r.note || name)}</div>
              <div style="font-size:11px;color:#5e7fa3;">${name} · ${time}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-weight:700;font-size:16px;color:#1a1a2e;">-¥ ${r.amount.toFixed(2)}</span>
            <span style="color:#b0b8c1;cursor:pointer;font-size:16px;" class="delete-record" data-id="${r.id}" title="删除">×</span>
          </div>
        </div>`;
    });
  }

  if (!cardsHTML) {
    cardsHTML = '<p class="text-muted" style="text-align:center;padding:60px 0;">暂无消费记录</p>';
  }

  // 分类筛选标签
  let filterTags = `<span class="tag ${!filterCatId ? 'tag-active' : 'tag-default'} filter-tag" data-cat="">全部</span>`;
  config.categories.forEach(c => {
    filterTags += `<span class="tag ${filterCatId === c.id ? 'tag-active' : 'tag-default'} filter-tag" data-cat="${c.id}">${c.icon} ${c.name}</span>`;
  });

  const page = document.getElementById('page-records');
  page.innerHTML = `
    <div class="search-bar" style="background:white;padding:12px 16px;border-radius:10px;border:1px solid #dce8f5;">
      <input class="input mb-8" id="search-input" placeholder="🔍  搜索金额 / 备注 / 分类..." value="${escHtml(searchQuery || '')}">
      <div style="display:flex;gap:6px;flex-wrap:wrap;" id="filter-tags">
        ${filterTags}
      </div>
    </div>
    <div style="margin-top:12px;" id="records-list">
      ${cardsHTML}
    </div>`;

  // 搜索
  let searchTimer;
  document.getElementById('search-input').addEventListener('input', function() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      renderRecords(this.value, filterCatId);
    }, 300);
  });

  // 分类筛选
  document.querySelectorAll('.filter-tag').forEach(tag => {
    tag.addEventListener('click', function() {
      const cat = this.dataset.cat || '';
      renderRecords(document.getElementById('search-input').value, cat);
    });
  });

  // 删除
  document.querySelectorAll('.delete-record').forEach(btn => {
    btn.addEventListener('click', async function() {
      if (confirm('确定删除这条记录吗？')) {
        await Store.deleteRecord(this.dataset.id);
        renderRecords(
          document.getElementById('search-input')?.value,
          filterCatId
        );
        // 如果总览页在另一个标签也需要刷新
      }
    });
  });
}

function escHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

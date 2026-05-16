// ===== 总览页 =====

App.onNavigate.overview = function() {
  renderOverview();
};

function renderOverview() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const config = Store.getConfig();
  const monthRecords = Store.getRecordsByMonth(year, month);
  const totalSpent = Store.getTotalSpent(null, monthRecords);
  const totalBudget = config.totalBudget;
  const totalPercent = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;
  const remaining = totalBudget - totalSpent;
  const totalWarn = totalPercent >= 70;

  let catsHTML = '';
  config.categories.forEach(cat => {
    const spent = Store.getTotalSpent(cat.id, monthRecords);
    const percent = Store.getBudgetPercent(cat.id, spent);
    const warn = percent >= 70;
    const overBudget = percent >= 100;

    catsHTML += `
      <div class="budget-card${warn ? ' warn' : ''}">
        <div class="flex-between mb-8">
          <span style="font-weight:600;font-size:14px;color:#1a1a2e;">${cat.icon} ${cat.name}</span>
          <span style="font-weight:700;font-size:16px;color:${warn ? '#c0392b' : '#1a1a2e'};">¥ ${spent.toLocaleString()}</span>
        </div>
        <div class="progress-bar" style="height:8px;">
          <div class="progress-fill${warn ? ' warn' : ''}" style="width:${Math.min(percent, 100)}%;"></div>
        </div>
        <div class="flex-between mt-8">
          <span style="font-size:11px;${warn ? 'color:#c0392b;font-weight:600;' : 'color:#5e7fa3;'}">${overBudget ? '⚠ 已超预算！' : (warn ? '⚠ 接近上限' : `已用 ${percent}%`)}</span>
          <span style="font-size:11px;color:#5e7fa3;">预算 ¥ ${cat.budget.toLocaleString()}</span>
        </div>
      </div>`;
  });

  const page = document.getElementById('page-overview');
  page.innerHTML = `
    <div class="overview-layout">
      <div class="flex-2">
        <div class="card mb-12">
          <div class="flex-between mb-8">
            <span style="font-weight:600;font-size:14px;color:#1a1a2e;">${month}月总消费</span>
            <span style="font-size:13px;color:#5e7fa3;">预算 ¥ ${totalBudget.toLocaleString()}</span>
          </div>
          <div style="font-size:28px;font-weight:700;color:#2c7be5;margin-bottom:8px;">
            ¥ ${totalSpent.toLocaleString()}
          </div>
          <div class="progress-bar">
            <div class="progress-fill${totalWarn ? ' warn' : ''}" style="width:${Math.min(totalPercent, 100)}%;"></div>
          </div>
          <div style="font-size:11px;color:${totalWarn ? '#c0392b' : '#5e7fa3'};margin-top:4px;">
            ${totalWarn ? '⚠ ' : ''}剩余 ¥ ${remaining.toLocaleString()} · 已用 ${totalPercent}%
          </div>
        </div>
        <div class="grid-2">
          ${catsHTML}
        </div>
      </div>
      <div class="flex-1">
        ${buildQuickEntry()}
      </div>
    </div>`;

  bindQuickEntry();
}

// ===== 快捷记账面板 =====

function buildQuickEntry() {
  const config = Store.getConfig();
  let catBtns = config.categories.map(c =>
    `<span class="tag tag-default cat-btn" data-cat="${c.id}">${c.icon} ${c.name}</span>`
  ).join('');

  return `
    <div class="card quick-entry">
      <div style="font-weight:600;font-size:14px;color:#1a1a2e;margin-bottom:10px;">⚡ 快速记账</div>
      <input class="input mb-8" id="quick-amount" type="number" placeholder="金额" step="0.01" min="0">
      <div class="mb-10" style="display:flex;flex-wrap:wrap;gap:5px;" id="quick-cats">
        ${catBtns}
      </div>
      <input class="input mb-10" id="quick-note" placeholder="备注（可选）">
      <button class="btn btn-primary btn-block" id="quick-submit">确认录入</button>
      <div style="font-size:11px;color:#2c7be5;text-align:center;margin-top:8px;cursor:pointer;" id="toggle-full-form">
        展开完整表单 →
      </div>
      <div id="full-form" style="display:none;margin-top:10px;padding-top:10px;border-top:1px solid #dce8f5;">
        <div style="font-size:12px;color:#5e7fa3;margin-bottom:6px;">日期</div>
        <input class="input mb-8" id="full-date" type="date" value="${new Date().toISOString().slice(0,10)}">
        <div style="font-size:12px;color:#5e7fa3;margin-bottom:6px;">分类</div>
        <select class="input mb-8" id="full-category">
          ${config.categories.map(c => `<option value="${c.id}">${c.icon} ${c.name}</option>`).join('')}
        </select>
        <div style="font-size:12px;color:#5e7fa3;margin-bottom:6px;">金额</div>
        <input class="input mb-8" id="full-amount" type="number" placeholder="金额" step="0.01" min="0">
        <div style="font-size:12px;color:#5e7fa3;margin-bottom:6px;">备注</div>
        <input class="input mb-10" id="full-note" placeholder="备注（可选）">
        <button class="btn btn-primary btn-block" id="full-submit">保存</button>
      </div>
    </div>`;
}

function bindQuickEntry() {
  let selectedCat = Store.getCategories()[0]?.id || '';

  // 分类选择
  document.querySelectorAll('#quick-cats .cat-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('#quick-cats .cat-btn').forEach(b => {
        b.classList.remove('tag-active');
        b.classList.add('tag-default');
      });
      this.classList.remove('tag-default');
      this.classList.add('tag-active');
      selectedCat = this.dataset.cat;
    });
  });

  // 默认选中第一个
  const firstBtn = document.querySelector('#quick-cats .cat-btn');
  if (firstBtn) {
    firstBtn.classList.remove('tag-default');
    firstBtn.classList.add('tag-active');
    selectedCat = firstBtn.dataset.cat;
  }

  // 快捷提交
  document.getElementById('quick-submit').addEventListener('click', async () => {
    const amount = parseFloat(document.getElementById('quick-amount').value);
    if (!amount || amount <= 0) {
      alert('请输入有效的金额');
      return;
    }
    const note = document.getElementById('quick-note').value.trim();
    const record = {
      categoryId: selectedCat,
      amount: amount,
      note: note || (Store.getCategoryById(selectedCat)?.name || ''),
      date: new Date().toISOString()
    };
    await Store.addRecord(record);
    document.getElementById('quick-amount').value = '';
    document.getElementById('quick-note').value = '';
    renderOverview();
  });

  // 展开/收起完整表单
  document.getElementById('toggle-full-form').addEventListener('click', function() {
    const form = document.getElementById('full-form');
    if (form.style.display === 'none') {
      form.style.display = 'block';
      this.textContent = '收起完整表单 ↑';
    } else {
      form.style.display = 'none';
      this.textContent = '展开完整表单 →';
    }
  });

  // 完整表单提交
  document.getElementById('full-submit').addEventListener('click', async () => {
    const catId = document.getElementById('full-category').value;
    const amount = parseFloat(document.getElementById('full-amount').value);
    if (!amount || amount <= 0) {
      alert('请输入有效的金额');
      return;
    }
    const record = {
      categoryId: catId,
      amount: amount,
      note: document.getElementById('full-note').value.trim() || (Store.getCategoryById(catId)?.name || ''),
      date: document.getElementById('full-date').value
    };
    await Store.addRecord(record);
    document.getElementById('full-amount').value = '';
    document.getElementById('full-note').value = '';
    renderOverview();
  });
}

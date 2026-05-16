// ===== 设置页 =====

App.onNavigate.settings = function() {
  renderSettings();
};

function renderSettings() {
  const config = Store.getConfig();

  let catRows = config.categories.map(c => `
    <div class="category-row" data-cat="${c.id}">
      <span style="font-size:22px;">${c.icon}</span>
      <span style="flex:1;font-weight:600;font-size:13px;color:#1a1a2e;">${escHtml(c.name)}</span>
      <span style="font-size:12px;color:#5e7fa3;">预算 ¥</span>
      <input class="input input-sm cat-budget" data-cat="${c.id}" value="${c.budget}" type="number" min="0" step="100">
      <span style="font-size:12px;color:#5e7fa3;">/月</span>
      <span class="edit-cat" data-cat="${c.id}" style="color:#b0b8c1;font-size:18px;cursor:pointer;padding:0 4px;" title="编辑">⋯</span>
    </div>
  `).join('');

  const page = document.getElementById('page-settings');
  page.innerHTML = `
    <!-- 总预算 -->
    <div class="card mb-14">
      <div style="font-weight:600;font-size:14px;color:#1a1a2e;margin-bottom:4px;">💰 月度总预算</div>
      <div style="font-size:12px;color:#5e7fa3;margin-bottom:12px;">所有分类消费的合计上限</div>
      <div class="flex-center gap-8">
        <span style="font-size:18px;font-weight:700;color:#1a1a2e;">¥</span>
        <input class="input" id="total-budget" style="width:160px;font-size:16px;font-weight:600;" value="${config.totalBudget}" type="number" min="0" step="500">
        <span style="font-size:13px;color:#5e7fa3;">/月</span>
        <button class="btn btn-primary" id="save-total-budget" style="margin-left:8px;">保存</button>
      </div>
    </div>

    <!-- 分类管理 -->
    <div class="card mb-14">
      <div class="flex-between mb-12">
        <div>
          <div style="font-weight:600;font-size:14px;color:#1a1a2e;">📂 消费分类</div>
          <div style="font-size:12px;color:#5e7fa3;">管理分类和各自预算上限</div>
        </div>
        <button class="btn btn-primary" id="add-category-btn">+ 添加分类</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;" id="category-list">
        ${catRows}
      </div>
    </div>

    <!-- 添加分类弹窗 -->
    <div id="add-cat-dialog" style="display:none;position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.3);z-index:100;align-items:center;justify-content:center;">
      <div class="card" style="width:360px;">
        <div style="font-weight:600;font-size:14px;color:#1a1a2e;margin-bottom:12px;">添加分类</div>
        <div style="font-size:12px;color:#5e7fa3;margin-bottom:4px;">分类名称</div>
        <input class="input mb-8" id="new-cat-name" placeholder="例如：医疗">
        <div style="font-size:12px;color:#5e7fa3;margin-bottom:4px;">图标（Emoji）</div>
        <input class="input mb-8" id="new-cat-icon" placeholder="例如：💊" maxlength="2">
        <div style="font-size:12px;color:#5e7fa3;margin-bottom:4px;">月度预算</div>
        <input class="input mb-12" id="new-cat-budget" placeholder="0" type="number" min="0" step="100" value="0">
        <div style="display:flex;gap:8px;">
          <button class="btn btn-primary flex-1" id="confirm-add-cat">确认添加</button>
          <button class="btn flex-1" style="background:#f0f4f8;color:#1a1a2e;" id="cancel-add-cat">取消</button>
        </div>
      </div>
    </div>

    <!-- 编辑分类弹窗 -->
    <div id="edit-cat-dialog" style="display:none;position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.3);z-index:100;align-items:center;justify-content:center;">
      <div class="card" style="width:360px;">
        <div style="font-weight:600;font-size:14px;color:#1a1a2e;margin-bottom:12px;">编辑分类</div>
        <input type="hidden" id="edit-cat-id">
        <div style="font-size:12px;color:#5e7fa3;margin-bottom:4px;">分类名称</div>
        <input class="input mb-8" id="edit-cat-name">
        <div style="font-size:12px;color:#5e7fa3;margin-bottom:4px;">图标（Emoji）</div>
        <input class="input mb-8" id="edit-cat-icon" maxlength="2">
        <div style="font-size:12px;color:#5e7fa3;margin-bottom:4px;">月度预算</div>
        <input class="input mb-12" id="edit-cat-budget" type="number" min="0" step="100">
        <div style="display:flex;gap:8px;">
          <button class="btn btn-primary flex-1" id="confirm-edit-cat">保存</button>
          <button class="btn flex-1" id="delete-cat-btn" style="background:#fde8e8;color:#c0392b;">删除</button>
          <button class="btn flex-1" style="background:#f0f4f8;color:#1a1a2e;" id="cancel-edit-cat">取消</button>
        </div>
      </div>
    </div>

    <!-- 数据导出 -->
    <div class="card">
      <div style="font-weight:600;font-size:14px;color:#1a1a2e;margin-bottom:4px;">📥 数据导出</div>
      <div style="font-size:12px;color:#5e7fa3;margin-bottom:12px;">将记账记录导出为 Excel 文件</div>
      <button class="btn btn-success" id="export-btn">导出为 Excel</button>
    </div>`;

  bindSettingsEvents();
}

function bindSettingsEvents() {
  // 总预算保存
  document.getElementById('save-total-budget').addEventListener('click', async () => {
    const val = parseInt(document.getElementById('total-budget').value) || 0;
    await Store.updateTotalBudget(val);
    alert('总预算已更新');
  });

  // 分类预算修改
  document.querySelectorAll('.cat-budget').forEach(input => {
    input.addEventListener('change', async function() {
      const id = this.dataset.cat;
      const val = parseInt(this.value) || 0;
      await Store.updateCategory(id, { budget: val });
    });
  });

  // 添加分类
  document.getElementById('add-category-btn').addEventListener('click', () => {
    document.getElementById('add-cat-dialog').style.display = 'flex';
  });
  document.getElementById('cancel-add-cat').addEventListener('click', () => {
    document.getElementById('add-cat-dialog').style.display = 'none';
  });
  document.getElementById('confirm-add-cat').addEventListener('click', async () => {
    const name = document.getElementById('new-cat-name').value.trim();
    if (!name) { alert('请输入分类名称'); return; }
    const icon = document.getElementById('new-cat-icon').value.trim() || '📌';
    const budget = parseInt(document.getElementById('new-cat-budget').value) || 0;
    await Store.addCategory(name, icon, budget);
    document.getElementById('add-cat-dialog').style.display = 'none';
    renderSettings();
  });

  // 编辑分类
  document.querySelectorAll('.edit-cat').forEach(btn => {
    btn.addEventListener('click', function() {
      const id = this.dataset.cat;
      const cat = Store.getCategoryById(id);
      if (!cat) return;
      document.getElementById('edit-cat-id').value = id;
      document.getElementById('edit-cat-name').value = cat.name;
      document.getElementById('edit-cat-icon').value = cat.icon;
      document.getElementById('edit-cat-budget').value = cat.budget;
      document.getElementById('edit-cat-dialog').style.display = 'flex';
    });
  });
  document.getElementById('cancel-edit-cat').addEventListener('click', () => {
    document.getElementById('edit-cat-dialog').style.display = 'none';
  });
  document.getElementById('confirm-edit-cat').addEventListener('click', async () => {
    const id = document.getElementById('edit-cat-id').value;
    const name = document.getElementById('edit-cat-name').value.trim();
    const icon = document.getElementById('edit-cat-icon').value.trim() || '📌';
    const budget = parseInt(document.getElementById('edit-cat-budget').value) || 0;
    await Store.updateCategory(id, { name, icon, budget });
    document.getElementById('edit-cat-dialog').style.display = 'none';
    renderSettings();
  });
  document.getElementById('delete-cat-btn').addEventListener('click', async () => {
    const id = document.getElementById('edit-cat-id').value;
    const cat = Store.getCategoryById(id);
    if (!confirm(`确定删除分类"${cat.name}"？\n该分类下的消费记录也会被删除。`)) return;
    await Store.deleteCategory(id);
    document.getElementById('edit-cat-dialog').style.display = 'none';
    renderSettings();
  });

  // 导出
  document.getElementById('export-btn').addEventListener('click', () => {
    exportToExcel();
  });
}

function exportToExcel() {
  if (typeof XLSX === 'undefined') {
    alert('Excel 导出组件加载中，请稍后再试');
    return;
  }
  const records = Store.getRecords();
  const data = records.map(r => {
    const cat = Store.getCategoryById(r.categoryId);
    const d = new Date(r.date);
    return {
      '日期': `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,
      '分类': cat ? cat.name : '未知',
      '金额': r.amount,
      '备注': r.note || ''
    };
  });

  const ws = XLSX.utils.json_to_sheet(data);
  ws['!cols'] = [{ wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 30 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, '消费记录');
  const fileName = `消费记录_${new Date().toISOString().slice(0,10)}.xlsx`;

  // 在 Capacitor（手机）环境使用原生分享，否则使用浏览器下载
  if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Filesystem) {
    exportViaCapacitor(wb, fileName);
  } else {
    XLSX.writeFile(wb, fileName);
  }
}

async function exportViaCapacitor(wb, fileName) {
  const { Filesystem, Directory, Share } = window.Capacitor.Plugins;
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'base64' });
  await Filesystem.writeFile({
    path: fileName,
    data: wbout,
    directory: Directory.Cache
  });
  await Share.share({
    title: '消费记录',
    text: '消费记录导出',
    url: fileName,
    dialogTitle: '分享消费记录'
  });
}

function escHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

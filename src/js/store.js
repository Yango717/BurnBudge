// ===== 前端数据层 =====
// 封装 preload 暴露的 store API

const Store = {
  _config: null,
  _records: null,

  async init() {
    this._config = await window.store.getConfig();
    this._records = await window.store.getRecords();
  },

  // --- 配置 ---

  getConfig() {
    return this._config;
  },

  getCategories() {
    return this._config.categories;
  },

  getCategoryById(id) {
    return this._config.categories.find(c => c.id === id);
  },

  getTotalBudget() {
    return this._config.totalBudget;
  },

  async saveConfig() {
    await window.store.saveConfig(this._config);
  },

  async updateTotalBudget(amount) {
    this._config.totalBudget = amount;
    await this.saveConfig();
  },

  async addCategory(name, icon, budget) {
    const id = 'cat_' + Date.now().toString(36);
    this._config.categories.push({ id, name, icon, budget: budget || 0 });
    await this.saveConfig();
    return id;
  },

  async updateCategory(id, updates) {
    const cat = this._config.categories.find(c => c.id === id);
    if (cat) {
      Object.assign(cat, updates);
      await this.saveConfig();
    }
  },

  async deleteCategory(id) {
    this._config.categories = this._config.categories.filter(c => c.id !== id);
    this._records = this._records.filter(r => r.categoryId !== id);
    await this.saveConfig();
    await window.store.saveRecords(this._records);
  },

  // --- 消费记录 ---

  getRecords() {
    return this._records;
  },

  getRecordsByMonth(year, month) {
    return this._records.filter(r => {
      const d = new Date(r.date);
      return d.getFullYear() === year && d.getMonth() + 1 === month;
    });
  },

  getRecordsByWeek(year, month, day) {
    const date = new Date(year, month - 1, day);
    const dayOfWeek = date.getDay(); // 0=Sun (per user requirement)
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - dayOfWeek);
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    return this._records.filter(r => {
      const d = new Date(r.date);
      return d >= weekStart && d < weekEnd;
    });
  },

  getRecordsByDay(year, month, day) {
    return this._records.filter(r => {
      const d = new Date(r.date);
      return d.getFullYear() === year && d.getMonth() + 1 === month && d.getDate() === day;
    });
  },

  async addRecord(record) {
    const saved = await window.store.addRecord(record);
    this._records.push(saved);
    return saved;
  },

  async deleteRecord(id) {
    await window.store.deleteRecord(id);
    this._records = this._records.filter(r => r.id !== id);
  },

  async updateRecord(id, updates) {
    await window.store.updateRecord({ ...updates, id });
    const r = this._records.find(r => r.id === id);
    if (r) Object.assign(r, updates);
  },

  // --- 统计计算 ---

  getTotalSpent(categoryId, records) {
    const recs = records || this._records;
    const filtered = categoryId ? recs.filter(r => r.categoryId === categoryId) : recs;
    return filtered.reduce((sum, r) => sum + r.amount, 0);
  },

  getBudgetPercent(categoryId, spent) {
    const cat = this.getCategoryById(categoryId);
    if (!cat || !cat.budget) return 0;
    return Math.round((spent / cat.budget) * 100);
  },

  // --- 搜索 ---

  searchRecords(query, categoryId) {
    const q = query.toLowerCase();
    return this._records.filter(r => {
      const matchQuery = !q ||
        r.note.toLowerCase().includes(q) ||
        r.amount.toString().includes(q) ||
        (this.getCategoryById(r.categoryId)?.name || '').toLowerCase().includes(q);
      const matchCat = !categoryId || r.categoryId === categoryId;
      return matchQuery && matchCat;
    });
  }
};

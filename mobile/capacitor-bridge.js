// ===== Capacitor 数据桥接 =====
// 替换 Electron preload.js，使用 Capacitor Filesystem 实现相同的 window.store 接口

(function() {
  const { Filesystem } = window.Capacitor.Plugins;
  const DATA_DIR = 'DATA';

  async function readJSON(filename) {
    try {
      const result = await Filesystem.readFile({
        path: filename,
        directory: DATA_DIR
      });
      return JSON.parse(result.data);
    } catch (e) {
      // 文件不存在时返回默认值
      if (filename === 'config.json') {
        return getDefaultConfig();
      }
      return [];
    }
  }

  async function writeJSON(filename, data) {
    await Filesystem.writeFile({
      path: filename,
      data: JSON.stringify(data, null, 2),
      directory: DATA_DIR,
      recursive: true
    });
  }

  function getDefaultConfig() {
    return {
      totalBudget: 5000,
      categories: [
        { id: 'food', name: '饮食', icon: '🍜', budget: 1500 },
        { id: 'entertainment', name: '娱乐', icon: '🎮', budget: 1000 },
        { id: 'transport', name: '交通', icon: '🚌', budget: 500 },
        { id: 'subscription', name: '平台订阅', icon: '📋', budget: 300 },
        { id: 'shopping', name: '实物购买', icon: '📦', budget: 800 },
        { id: 'ai', name: 'AI平台充值', icon: '🤖', budget: 500 }
      ]
    };
  }

  // 实现与 Electron preload 完全相同的接口
  window.store = {
    getConfig: () => readJSON('config.json'),
    saveConfig: (config) => writeJSON('config.json', config),
    getRecords: () => readJSON('records.json'),
    addRecord: async (record) => {
      const records = await readJSON('records.json');
      record.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      record.createdAt = new Date().toISOString();
      records.push(record);
      await writeJSON('records.json', records);
      return record;
    },
    deleteRecord: async (id) => {
      let records = await readJSON('records.json');
      records = records.filter(r => r.id !== id);
      await writeJSON('records.json', records);
      return true;
    },
    updateRecord: async (updated) => {
      const records = await readJSON('records.json');
      const idx = records.findIndex(r => r.id === updated.id);
      if (idx !== -1) {
        records[idx] = { ...records[idx], ...updated };
        await writeJSON('records.json', records);
      }
      return true;
    },
    saveRecords: (records) => writeJSON('records.json', records)
  };

  // 标记桥接已就绪
  window.__capacitorBridgeReady = true;
})();

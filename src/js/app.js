// ===== 应用主入口 =====

const App = {
  currentPage: 'overview',

  async init() {
    await Store.init();
    this.bindNav();
    this.navigate('overview');
  },

  bindNav() {
    document.querySelectorAll('.nav-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        const page = tab.dataset.page;
        this.navigate(page);
      });
    });
  },

  navigate(page) {
    this.currentPage = page;

    document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

    const tab = document.querySelector(`.nav-tab[data-page="${page}"]`);
    if (tab) tab.classList.add('active');

    const pageEl = document.getElementById(`page-${page}`);
    if (pageEl) pageEl.classList.add('active');

    if (this.onNavigate[page]) this.onNavigate[page]();
  },

  onNavigate: {}
};

document.addEventListener('DOMContentLoaded', () => App.init());

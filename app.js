const navLinks = document.querySelectorAll('[data-page]');
const views = document.querySelectorAll('.page-view');
const crumb = document.getElementById('crumb-current');
const sidebar = document.getElementById('sidebar');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalTitle = document.getElementById('modal-title');
const modalCopy = document.getElementById('modal-copy');
const fileInput = document.getElementById('file-input');
const filePreview = document.getElementById('file-preview');
const continueImport = document.getElementById('continue-import');
const dropZone = document.getElementById('drop-zone');
const modalFields = document.getElementById('modal-fields');
const previewExport = document.getElementById('preview-export');
const modalFootnote = document.getElementById('modal-footnote');
const modal = modalBackdrop.querySelector('.modal');
const toast = document.getElementById('toast');
const openSavedBudgetButton = document.getElementById('open-saved-budget');
const settingsForm = document.getElementById('scheme-settings-form');
const settingsSaveStatus = document.getElementById('settings-save-status');
const settingsStorageKey = 'havenLedgerSchemeSettings';
let toastTimer;
let modalAction = 'import';
let selectedReport = '';
const defaultModalFootnote = modalFootnote.textContent;

const menuToggle = document.getElementById('menu-toggle');
function syncSidebarToggle() {
  const isMobile = window.matchMedia('(max-width: 850px)').matches;
  const isOpen = sidebar.classList.contains('open');
  const isCollapsed = document.body.classList.contains('sidebar-collapsed');
  if (isMobile) {
    menuToggle.textContent = isOpen ? '×' : '☰';
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    menuToggle.title = isOpen ? 'Close navigation' : 'Open navigation';
  } else {
    sidebar.classList.remove('open');
    menuToggle.textContent = isCollapsed ? '›' : '☰';
    menuToggle.setAttribute('aria-expanded', String(!isCollapsed));
    menuToggle.setAttribute('aria-label', isCollapsed ? 'Expand sidebar' : 'Collapse sidebar');
    menuToggle.title = isCollapsed ? 'Expand sidebar' : 'Collapse sidebar';
  }
}
menuToggle.addEventListener('click', () => {
  if (window.matchMedia('(max-width: 850px)').matches) sidebar.classList.toggle('open');
  else document.body.classList.toggle('sidebar-collapsed');
  syncSidebarToggle();
});
window.addEventListener('resize', syncSidebarToggle);
syncSidebarToggle();

document.getElementById('financial-pnl-year').addEventListener('change', event => {
  financialPnlYear = event.target.value;
  financialPnlMonth = 0;
  updateFinancialPnlPeriods();
});
document.getElementById('financial-pnl-view').addEventListener('change', event => {
  financialPnlView = event.target.value;
  renderFinancialProfitLoss();
});
document.getElementById('financial-pnl-fund').addEventListener('change', event => {
  financialPnlFund = event.target.value;
  renderFinancialProfitLoss();
});
document.getElementById('financial-pnl-month').addEventListener('change', renderFinancialProfitLoss);

const reportPreviews = {
  'Annual budget': {
    columns: ['Account', 'Administrative', 'Reserve', 'Total'],
    rows: [['Levy contributions', 'R 987,300', 'R 248,000', 'R 1,235,300'], ['Insurance', 'R 260,000', '—', 'R 260,000'], ['Repairs & maintenance', 'R 190,000', '—', 'R 190,000'], ['Roof waterproofing', '—', 'R 42,500', 'R 42,500']]
  },
  'Income & expenditure': {
    columns: ['Account', 'Budget', 'Actual', 'Variance'],
    rows: [['Levy contributions', 'R 987,300', 'R 927,000', 'R (60,300)'], ['Insurance', 'R 260,000', 'R 239,600', 'R 20,400'], ['Repairs & maintenance', 'R 190,000', 'R 161,320', 'R 28,680'], ['Utilities', 'R 224,000', 'R 208,940', 'R 15,060']]
  },
  '10-year reserve plan': {
    columns: ['Asset', 'Expected year', 'Estimated cost', 'Funded'],
    rows: [['Roof waterproofing', '2028', 'R 340,000', '68%'], ['Lift modernization', '2030', 'R 520,000', '42%'], ['Boundary wall & painting', '2027', 'R 185,000', '82%'], ['Generator replacement', '2033', 'R 415,000', '31%']]
  },
  'Trial balance': {
    columns: ['Code', 'Account', 'Debit', 'Credit'],
    rows: [['1000', 'Bank — administrative', 'R 412,500', '—'], ['1100', 'Bank — reserve', 'R 822,470', '—'], ['4000', 'Levy contributions', '—', 'R 927,000'], ['5100', 'Insurance', 'R 239,600', '—']]
  },
  'Transaction register': {
    columns: ['Date', 'Description', 'Fund', 'Amount'],
    rows: [['2026-09-14', 'Monthly levy receipts', 'Administrative', 'R 77,250'], ['2026-09-12', 'Insurance premium', 'Administrative', 'R (19,970)'], ['2026-09-09', 'Roof reserve contribution', 'Reserve', 'R 20,667'], ['2026-09-03', 'Garden maintenance', 'Administrative', 'R (8,450)']]
  },
  'Fund position': {
    columns: ['Fund', 'Opening', 'Movement', 'Closing'],
    rows: [['Administrative', 'R 354,200', 'R 58,300', 'R 412,500'], ['Reserve', 'R 781,803', 'R 40,667', 'R 822,470']]
  }
};

function openReportPreview(reportName) {
  const report = reportPreviews[reportName];
  if (!report) return;
  modalAction = 'view-report';
  selectedReport = reportName;
  modalTitle.textContent = reportName;
  modalCopy.textContent = 'Preview the report for the 2026 / 27 financial year.';
  dropZone.classList.add('hidden');
  filePreview.classList.add('hidden');
  modalFields.classList.remove('hidden');
  modalFields.innerHTML = `<div class="report-preview"><div class="report-preview-heading"><strong>${escapeHtml(reportName)}</strong><span>2026 / 27</span></div><div class="table-scroll"><table><thead><tr>${report.columns.map(column => `<th>${escapeHtml(column)}</th>`).join('')}</tr></thead><tbody>${report.rows.map(row => `<tr>${row.map(value => `<td>${escapeHtml(value)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p>Figures shown are sample data for layout review.</p></div>`;
  continueImport.disabled = false;
  continueImport.textContent = 'Close preview';
  previewExport.classList.remove('hidden');
  modalFootnote.textContent = 'Report previews will use scheme data once the backend is connected.';
  modal.classList.add('report-preview-modal');
  modalBackdrop.classList.add('open');
}

document.querySelectorAll('.report-card > button[data-action="export"]').forEach(button => {
  const reportName = button.closest('.report-card').querySelector('h3').textContent.trim();
  button.dataset.action = 'view-report';
  button.className = 'button button-secondary report-view-button';
  button.textContent = 'View report';
  button.setAttribute('aria-label', `View report: ${reportName}`);
});

const pageNames = {
  dashboard: 'Overview', units: 'Units', budgets: 'Budgets', transactions: 'Transactions',
  accounts: 'Chart of accounts', maintenance: 'Reserve planner',
  'profit-loss': 'Profit & Loss', reports: 'Reports & exports', imports: 'Data imports', settings: 'Scheme settings',
  'budget-workspace': 'Budget editor', 'budget-pnl': 'Proposed Profit & Loss'
};

const budgetTemplates = {
  admin: [
    { type: 'income', code: '4000', name: 'Levy contributions', prior: 927000, actual: 927000, proposed: 987300 },
    { type: 'income', code: '4100', name: 'Interest received', prior: 18000, actual: 21850, proposed: 22000 },
    { type: 'expense', code: '5100', name: 'Insurance', prior: 245000, actual: 239600, proposed: 260000 },
    { type: 'expense', code: '5200', name: 'Repairs & maintenance', prior: 180000, actual: 161320, proposed: 190000 },
    { type: 'expense', code: '5300', name: 'Cleaning & grounds', prior: 144000, actual: 139400, proposed: 151200 },
    { type: 'expense', code: '5400', name: 'Utilities', prior: 216000, actual: 208940, proposed: 224000 }
  ],
  reserve: [
    { type: 'income', code: '4200', name: 'Reserve fund contributions', prior: 232000, actual: 240000, proposed: 248000 },
    { type: 'income', code: '4210', name: 'Reserve fund interest', prior: 10000, actual: 12500, proposed: 12000 },
    { type: 'expense', code: '6200', name: 'Roof waterproofing', prior: 40000, actual: 0, proposed: 42500 },
    { type: 'expense', code: '6210', name: 'Lift modernization', prior: 60000, actual: 0, proposed: 65000 },
    { type: 'expense', code: '6220', name: 'Boundary wall & painting', prior: 58000, actual: 0, proposed: 61667 },
    { type: 'expense', code: '6230', name: 'Generator replacement', prior: 44000, actual: 0, proposed: 46111 }
  ]
};
const extraordinaryTemplates = {
  admin: [
    { name: 'Unplanned plumbing repairs', actual: 18450, impact: 0 },
    { name: 'Electrical fault repairs', actual: 27300, impact: 0 }
  ],
  reserve: [
    { name: 'Emergency gate motor replacement', actual: 12800, impact: 0 },
    { name: 'Lift controller repair', actual: 21500, impact: 0 }
  ]
};
let budgetWorkspace = { admin: [], reserve: [] };
let extraordinaryReview = { admin: [], reserve: [] };
let activeBudgetFund = 'admin';
let activeBudgetPageFund = 'admin';
let activeProfitLossFund = 'admin';
let financialPnlFund = 'admin';
let financialPnlView = 'monthly';
let financialPnlYear = '';
let financialPnlMonth = 0;
let financialPnlInitialized = false;
let financialPnlMonthCount = 12;
let selectedBudgetCategory = 'all';
let selectedBudgetPeriod = '2026 / 27';
const savedBudgetDraftKey = 'haven-ledger-budget-draft';
let savedBudgetDraft = loadSavedBudgetDraft();

function getPeriodBudgetLines(fund, period = selectedBudgetPeriod) {
  const offset = Number(period.slice(0, 4)) - 2026;
  return budgetTemplates[fund].map(line => {
    if (offset === 0) return { ...line };
    const factor = Math.pow(0.94, Math.abs(offset));
    if (offset < 0) {
      const proposed = line.prior * Math.pow(0.94, Math.abs(offset) - 1);
      const prior = proposed * 0.94;
      return { ...line, prior, actual: prior * (line.type === 'expense' ? 1.03 : 0.97), proposed };
    }
    const proposed = line.proposed * Math.pow(1.06, offset);
    return { ...line, prior: line.proposed, actual: line.proposed * (line.type === 'expense' ? 1.03 : 0.97), proposed };
  });
}

function periodBefore(period) {
  const periods = getFinancialYearInfo();
  if (periods?.current === period) return periods.prior;
  if (periods?.prior === period) return periods.twoPrior;
  const startYear = Number(period.slice(0, 4)) - 1;
  return `${startYear} / ${String(startYear + 1).slice(-2)}`;
}

function formatSignedCurrency(amount) {
  if (amount > 0) return `+ ${formatCurrency(amount)}`;
  if (amount < 0) return `− ${formatCurrency(Math.abs(amount))}`;
  return formatCurrency(0);
}

function netForPeriod(fund, period) {
  return getPeriodBudgetLines(fund, period).reduce((net, line) => net + (line.type === 'income' ? line.proposed : -line.proposed), 0);
}

function renderExistingBudgetPage() {
  const periodLines = getPeriodBudgetLines(activeBudgetPageFund);
  const title = activeBudgetPageFund === 'admin' ? 'Administrative' : 'Reserve';
  const previousPeriod = periodBefore(selectedBudgetPeriod);
  document.getElementById('budget-page-estimate-label').textContent = `${selectedBudgetPeriod} ESTIMATE`;
  document.getElementById('budget-page-fund-title').textContent = `${title} fund budget`;
  document.getElementById('budget-page-prior-heading').textContent = `${previousPeriod} BUDGET`;
  document.getElementById('budget-page-actual-heading').textContent = `${previousPeriod} ACTUAL`;
  document.getElementById('budget-page-proposed-heading').textContent = `${selectedBudgetPeriod} PROPOSED`;
  const status = document.getElementById('budget-page-status');
  const isCurrentPeriod = selectedBudgetPeriod === getFinancialYearInfo()?.current;
  status.textContent = isCurrentPeriod ? 'Draft in progress' : 'Approved';
  status.classList.toggle('draft', isCurrentPeriod);
  const categories = [
    { type: 'income', label: 'INCOME' },
    { type: 'expense', label: 'EXPENDITURE' }
  ].filter(category => selectedBudgetCategory === 'all' || category.type === selectedBudgetCategory);
  document.getElementById('budget-page-table-rows').innerHTML = categories.map(category => {
    const rows = periodLines.filter(line => line.type === category.type);
    return `<tr class="section-row"><td colspan="6">${category.label}</td></tr>${rows.map(line => {
      const change = line.prior ? ((line.proposed - line.prior) / line.prior) * 100 : 0;
      return `<tr><td><span class="account-code">${escapeHtml(line.code)}</span> ${escapeHtml(line.name)}</td><td>${formatCurrency(line.prior)}</td><td>${formatCurrency(line.actual)}</td><td><strong>${formatCurrency(line.proposed)}</strong></td><td><span class="${change >= 0 ? 'change-up' : 'change-down'}">${change >= 0 ? '+' : ''}${change.toFixed(1)}%</span></td><td>···</td></tr>`;
    }).join('')}`;
  }).join('');
  const income = periodLines.filter(line => line.type === 'income').reduce((sum, line) => sum + line.proposed, 0);
  const expenses = periodLines.filter(line => line.type === 'expense').reduce((sum, line) => sum + line.proposed, 0);
  const totalRow = `<tr class="total-row"><td>NET OPERATING SURPLUS</td><td></td><td></td><td>${formatCurrency(income - expenses)}</td><td></td><td></td></tr>`;
  if (selectedBudgetCategory === 'all') document.getElementById('budget-page-table-rows').insertAdjacentHTML('beforeend', totalRow);
  document.getElementById('budget-page-admin-total').textContent = formatCurrency(netForPeriod('admin', selectedBudgetPeriod));
  document.getElementById('budget-page-reserve-total').textContent = formatCurrency(netForPeriod('reserve', selectedBudgetPeriod));
  document.querySelectorAll('.tabs [data-tab]').forEach(tab => tab.classList.toggle('active', tab.dataset.tab === `${activeBudgetPageFund}-budget`));
}

function loadSavedBudgetDraft() {
  try {
    const saved = JSON.parse(localStorage.getItem(savedBudgetDraftKey));
    if (saved && saved.year && Array.isArray(saved.funds?.admin) && Array.isArray(saved.funds?.reserve)) return saved;
  } catch (error) {
    // Storage may be unavailable when this prototype is opened as a local file.
  }
  return null;
}

function refreshSavedBudgetButton() {
  openSavedBudgetButton.classList.toggle('hidden', !savedBudgetDraft);
}

function saveBudgetDraft() {
  const draft = {
    year: document.getElementById('budget-workspace-year').textContent,
    funds: JSON.parse(JSON.stringify(budgetWorkspace)),
    extraordinary: JSON.parse(JSON.stringify(extraordinaryReview)),
    activeFund: activeBudgetFund,
    savedAt: new Date().toISOString()
  };
  savedBudgetDraft = draft;
  refreshSavedBudgetButton();
  try {
    localStorage.setItem(savedBudgetDraftKey, JSON.stringify(draft));
    toastMessage('Budget draft saved. You can reopen it from the Budgets page.');
  } catch (error) {
    toastMessage('Draft updated for this browser session. Browser storage is unavailable.');
  }
}

function openSavedBudgetDraft() {
  if (!savedBudgetDraft) return;
  budgetWorkspace = JSON.parse(JSON.stringify(savedBudgetDraft.funds));
  extraordinaryReview = savedBudgetDraft.extraordinary ? JSON.parse(JSON.stringify(savedBudgetDraft.extraordinary)) : JSON.parse(JSON.stringify(extraordinaryTemplates));
  activeBudgetFund = savedBudgetDraft.activeFund === 'reserve' ? 'reserve' : 'admin';
  document.getElementById('budget-workspace-year').textContent = savedBudgetDraft.year;
  renderBudgetWorkspace();
  showPage('budget-workspace');
}

function formatCurrency(amount) {
  return `R ${Number(amount || 0).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function getBudgetTotals(fund) {
  return budgetWorkspace[fund].reduce((totals, line) => {
    totals[line.type] += Number(line.proposed) || 0;
    return totals;
  }, { income: 0, expense: 0 });
}

function updateBudgetWorkspaceTotals() {
  const admin = getBudgetTotals('admin');
  const reserve = getBudgetTotals('reserve');
  const active = getBudgetTotals(activeBudgetFund);
  document.getElementById('workspace-admin-total').textContent = formatCurrency(admin.income - admin.expense);
  document.getElementById('workspace-reserve-total').textContent = formatCurrency(reserve.income - reserve.expense);
  document.getElementById('workspace-income-total').textContent = formatCurrency(admin.income + reserve.income);
  document.getElementById('workspace-net-total').textContent = formatCurrency(admin.income + reserve.income - admin.expense - reserve.expense);
  document.getElementById('workspace-fund-total').textContent = formatCurrency(active.income - active.expense);
  document.getElementById('workspace-fund-total-label').textContent = `${activeBudgetFund === 'admin' ? 'Administrative' : 'Reserve'} fund net ${active.income - active.expense < 0 ? 'deficit' : 'surplus'}`;
  renderBudgetComparisons();
  renderUnitLevyImpact();
}

function renderBudgetWorkspace() {
  const rows = budgetWorkspace[activeBudgetFund];
  const body = document.getElementById('budget-editor-rows');
  const sections = [
    { type: 'income', label: 'INCOME' },
    { type: 'expense', label: 'EXPENDITURE' }
  ];
  body.innerHTML = sections.map(section => {
    const sectionRows = rows.map((line, index) => ({ line, index })).filter(item => item.line.type === section.type);
    if (!sectionRows.length) return '';
    return `<tr class="section-row"><td colspan="9">${section.label}</td></tr>${sectionRows.map(({ line, index }) => {
      const varianceClass = line.type === 'expense' ? (line.actual > line.prior ? 'variance-unfavourable' : 'variance-favourable') : (line.actual < line.prior ? 'variance-unfavourable' : 'variance-favourable');
      const increase = line.prior ? ((line.proposed / line.prior) - 1) * 100 : '';
      return `<tr><td class="account-code">${escapeHtml(line.code || '—')}</td><td><input class="budget-line-name" aria-label="Budget account name" data-budget-name="${index}" value="${escapeHtml(line.name)}"></td><td>${formatCurrency(line.prior)}</td><td>${formatCurrency(line.actual)}</td><td class="${varianceClass}">${formatSignedCurrency(line.actual - line.prior)}</td><td><div class="budget-percent-input"><input type="number" min="-100" step="0.1" aria-label="Increase percentage for ${escapeHtml(line.name)}" data-budget-increase="${index}" value="${increase === '' ? '' : increase.toFixed(1)}" ${line.prior ? '' : 'disabled placeholder="—"'}><span>%</span></div></td><td><div class="budget-amount-input"><span>R</span><input type="number" min="0" step="0.01" aria-label="Proposed annual budget for ${escapeHtml(line.name)}" data-budget-amount="${index}" value="${Number(line.proposed) || 0}"></div></td><td class="budget-monthly-estimate">${formatCurrency((Number(line.proposed) || 0) / 12)}</td><td><button class="row-action" data-budget-remove="${index}" aria-label="Remove ${escapeHtml(line.name)}">×</button></td></tr>`;
    }).join('')}`;
  }).join('');
  document.querySelectorAll('[data-budget-fund]').forEach(tab => tab.classList.toggle('active', tab.dataset.budgetFund === activeBudgetFund));
  const fundName = activeBudgetFund === 'admin' ? 'Administrative' : 'Reserve';
  document.getElementById('workspace-fund-title').textContent = `${fundName} fund budget`;
  document.getElementById('workspace-fund-eyebrow').textContent = `${fundName.toUpperCase()} FUND · DRAFT`;
  updateBudgetWorkspaceTotals();
  renderExtraordinaryReview();
}

function currentPeriodForBudget() {
  const startYear = Number(document.getElementById('budget-workspace-year').textContent.slice(0, 4));
  if (!startYear) return selectedBudgetPeriod;
  return `${startYear - 1} / ${String(startYear).slice(-2)}`;
}

function renderExtraordinaryReview() {
  const periodLabel = currentPeriodForBudget();
  document.getElementById('extraordinary-period-label').textContent = periodLabel;
  document.getElementById('extraordinary-review-content').innerHTML = ['admin', 'reserve'].map(fund => {
    const fundName = fund === 'admin' ? 'Administrative fund' : 'Reserve fund';
    const rows = extraordinaryReview[fund].map((item, index) => `<tr><td>${escapeHtml(item.name)}</td><td>${formatCurrency(item.actual)}</td><td><div class="budget-amount-input"><span>R</span><input type="number" min="0" step="0.01" aria-label="Next budget impact to consider for ${escapeHtml(item.name)}" data-extra-fund="${fund}" data-extra-index="${index}" value="${Number(item.impact) || 0}"></div></td></tr>`).join('');
    return `<div class="extraordinary-fund-review"><h3>${fundName}</h3><div class="table-scroll"><table><thead><tr><th>UNPLANNED ITEM</th><th>${escapeHtml(periodLabel)} ACTUAL</th><th>IMPACT TO CONSIDER NEXT YEAR</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
  }).join('');
}

function renderBudgetComparisons() {
  ['admin', 'reserve'].forEach(fund => {
    const lines = budgetWorkspace[fund];
    const chart = document.getElementById(`${fund}-budget-chart`);
    if (!chart) return;
    const maxValue = Math.max(1, ...lines.flatMap(line => [Number(line.actual) || 0, Number(line.proposed) || 0]));
    chart.innerHTML = lines.map(line => {
      const actualWidth = Math.max(0, Math.min(100, (Number(line.actual) / maxValue) * 100));
      const proposedWidth = Math.max(0, Math.min(100, (Number(line.proposed) / maxValue) * 100));
      return `<div class="budget-chart-row"><div class="budget-chart-label"><strong>${escapeHtml(line.name)}</strong><small>Actual ${formatCurrency(line.actual)} · Proposed ${formatCurrency(line.proposed)}</small></div><div class="budget-chart-bars"><div class="budget-chart-bar actual" style="width:${actualWidth}%" aria-label="Current actual ${formatCurrency(line.actual)}"></div><div class="budget-chart-bar proposed" style="width:${proposedWidth}%" aria-label="Proposed budget ${formatCurrency(line.proposed)}"></div></div></div>`;
    }).join('');
  });
}

function formatProfitLossAmount(type, amount) {
  const value = Math.abs(Number(amount) || 0) * (type === 'expense' ? -1 : 1);
  return value < 0 ? `− ${formatCurrency(Math.abs(value))}` : formatCurrency(value);
}

function formatProfitLossNet(amount) {
  return amount < 0 ? `− ${formatCurrency(Math.abs(amount))}` : formatCurrency(amount);
}

function renderBudgetProfitLoss() {
  const fundName = activeProfitLossFund === 'admin' ? 'Administrative' : 'Reserve';
  const lines = budgetWorkspace[activeProfitLossFund];
  const income = lines.filter(line => line.type === 'income');
  const expenses = lines.filter(line => line.type === 'expense');
  const totals = lines.reduce((result, line) => {
    const key = line.type;
    result[`${key}Actual`] += Number(line.actual) || 0;
    result[`${key}Proposed`] += Number(line.proposed) || 0;
    return result;
  }, { incomeActual: 0, incomeProposed: 0, expenseActual: 0, expenseProposed: 0 });
  const actualNet = totals.incomeActual - totals.expenseActual;
  const proposedNet = totals.incomeProposed - totals.expenseProposed;
  document.getElementById('pnl-current-period').textContent = currentPeriodForBudget();
  document.getElementById('pnl-budget-year').textContent = document.getElementById('budget-workspace-year').textContent;
  document.getElementById('pnl-fund-eyebrow').textContent = `${fundName.toUpperCase()} FUND`;
  document.getElementById('pnl-fund-title').textContent = `${fundName} fund`;
  document.getElementById('pnl-actual-net').textContent = formatProfitLossNet(actualNet);
  document.getElementById('pnl-proposed-net').textContent = formatProfitLossNet(proposedNet);
  document.getElementById('pnl-proposed-monthly').textContent = formatProfitLossNet(proposedNet / 12);
  document.querySelectorAll('[data-pnl-fund]').forEach(tab => tab.classList.toggle('active', tab.dataset.pnlFund === activeProfitLossFund));
  const renderLine = line => `<tr class="${line.type === 'income' ? 'pnl-income-row' : 'pnl-expense-row'}"><td>${escapeHtml(line.name)}</td><td>${formatProfitLossAmount(line.type, line.actual)}</td><td>${formatProfitLossAmount(line.type, line.actual / 12)}</td><td>${formatProfitLossAmount(line.type, line.proposed)}</td><td>${formatProfitLossAmount(line.type, line.proposed / 12)}</td></tr>`;
  const totalRow = (label, type, actual, proposed) => `<tr class="pnl-total-row ${type}"><td>${label}</td><td>${formatProfitLossAmount(type, actual)}</td><td>${formatProfitLossAmount(type, actual / 12)}</td><td>${formatProfitLossAmount(type, proposed)}</td><td>${formatProfitLossAmount(type, proposed / 12)}</td></tr>`;
  document.getElementById('pnl-rows').innerHTML = `<tr class="section-row"><td colspan="5">INCOME</td></tr>${income.map(renderLine).join('')}${totalRow('Total income', 'income', totals.incomeActual, totals.incomeProposed)}<tr class="section-row"><td colspan="5">EXPENDITURE</td></tr>${expenses.map(renderLine).join('')}${totalRow('Total expenses', 'expense', totals.expenseActual, totals.expenseProposed)}<tr class="total-row pnl-net-row"><td>NET SURPLUS / (DEFICIT)</td><td>${formatProfitLossNet(actualNet)}</td><td>${formatProfitLossNet(actualNet / 12)}</td><td>${formatProfitLossNet(proposedNet)}</td><td>${formatProfitLossNet(proposedNet / 12)}</td></tr>`;
}

function openBudgetProfitLoss() {
  activeProfitLossFund = activeBudgetFund;
  renderBudgetProfitLoss();
  showPage('budget-pnl');
}

function openBudgetWorkspace(year, copySource) {
  const useExisting = !copySource.toLowerCase().includes('blank');
  budgetWorkspace = Object.fromEntries(Object.keys(budgetTemplates).map(fund => [fund, getPeriodBudgetLines(fund).map(line => ({ ...line, prior: line.proposed, actual: line.proposed * (line.type === 'expense' ? 0.94 : 0.97), proposed: useExisting ? line.proposed : 0 }))]));
  extraordinaryReview = JSON.parse(JSON.stringify(extraordinaryTemplates));
  activeBudgetFund = 'admin';
  document.getElementById('budget-workspace-year').textContent = year || 'New financial year';
  renderBudgetWorkspace();
  showPage('budget-workspace');
}

function showPage(page) {
  if (!pageNames[page]) return;
  views.forEach(view => view.classList.toggle('active', view.id === `page-${page}`));
  navLinks.forEach(link => link.classList.toggle('active', link.dataset.page === page));
  crumb.textContent = pageNames[page];
  sidebar.classList.remove('open');
  syncSidebarToggle();
  if (page === 'units') renderUnitLevyImpact();
  if (page === 'profit-loss') {
    updateFinancialPnlPeriods();
    renderFinancialProfitLoss();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toastMessage(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function applyUnitFilters() {
  const unitTable = document.getElementById('unit-table-rows');
  if (!unitTable) return;
  const searchTerm = document.getElementById('unit-search').value.trim().toLowerCase();
  const unitType = document.getElementById('unit-type-filter').value.toLowerCase();
  const occupancy = document.getElementById('unit-occupancy-filter').value;
  const status = document.getElementById('unit-status-filter').value.toLowerCase();
  const minimumLevy = Number(document.getElementById('unit-levy-min').value) || 0;
  const maximumInput = document.getElementById('unit-levy-max').value;
  const maximumLevy = maximumInput === '' ? Infinity : Number(maximumInput);
  const rows = [...unitTable.querySelectorAll('tr:not(#unit-filter-empty)')];
  let visibleCount = 0;
  rows.forEach(row => {
    const cells = row.cells;
    const occupancyTag = cells[3].querySelector('.occupancy-tag');
    const occupancyValue = occupancyTag?.classList.contains('tenant-occupied') ? 'tenant' : 'owner';
    const statusValue = cells[10].textContent.trim().toLowerCase();
    const levyValue = Number(cells[8].textContent.replace(/[^0-9.]/g, '')) || 0;
    const matches = row.textContent.toLowerCase().includes(searchTerm)
      && (!unitType || cells[2].textContent.trim().toLowerCase() === unitType)
      && (!occupancy || occupancyValue === occupancy)
      && (!status || statusValue === status)
      && levyValue >= minimumLevy
      && levyValue <= maximumLevy;
    row.classList.toggle('hidden', !matches);
    if (matches) visibleCount += 1;
  });
  document.getElementById('unit-filter-empty').classList.toggle('hidden', visibleCount !== 0);
  document.getElementById('unit-list-count').textContent = `Showing ${visibleCount} of ${rows.length} sample units`;
  const activeCount = [searchTerm, unitType, occupancy, status, minimumLevy > 0, maximumInput !== ''].filter(Boolean).length;
  document.getElementById('unit-filter-count').textContent = activeCount ? `(${activeCount})` : '';
  document.getElementById('unit-filter-toggle').classList.toggle('active', activeCount > 0);
}

function parseUnitCurrency(value) {
  const numeric = String(value || '').replace(/[^\d,.-]/g, '');
  if (numeric.includes(',') && numeric.includes('.')) return Number(numeric.replace(/,/g, '')) || 0;
  if (numeric.includes(',')) return Number(numeric.replace(',', '.')) || 0;
  return Number(numeric) || 0;
}

function getLevyContributionBudget(fund) {
  const draftLines = budgetWorkspace[fund]?.length
    ? budgetWorkspace[fund]
    : savedBudgetDraft?.funds?.[fund]?.length
      ? savedBudgetDraft.funds[fund]
      : getPeriodBudgetLines(fund);
  const expectedCode = fund === 'admin' ? '4000' : '4200';
  return draftLines.find(line => line.type === 'income' && String(line.code) === expectedCode)
    || draftLines.find(line => line.type === 'income' && /levy|contribution/i.test(line.name))
    || { proposed: 0 };
}

function renderUnitLevyImpact() {
  const rowsTarget = document.getElementById('unit-levy-impact-rows');
  if (!rowsTarget) return;

  const unitRows = [...document.querySelectorAll('#unit-table-rows tr:not(#unit-filter-empty)')]
    .filter(row => row.cells.length > 10 && !row.cells[10].textContent.toLowerCase().includes('inactive'));
  const units = unitRows.map(row => ({
    code: row.cells[0].querySelector('strong')?.textContent.trim() || row.cells[0].textContent.trim(),
    quota: parseUnitCurrency(row.cells[4].textContent.replace('%', '')),
    currentAdmin: parseUnitCurrency(row.cells[6].textContent),
    currentReserve: parseUnitCurrency(row.cells[7].textContent)
  }));
  const totalQuota = units.reduce((sum, unit) => sum + unit.quota, 0);
  const currentAdmin = totalQuota ? units.reduce((sum, unit) => sum + unit.currentAdmin, 0) / (totalQuota / 100) : 0;
  const currentReserve = totalQuota ? units.reduce((sum, unit) => sum + unit.currentReserve, 0) / (totalQuota / 100) : 0;
  const proposedAdmin = (Number(getLevyContributionBudget('admin').proposed) || 0) / 12;
  const proposedReserve = (Number(getLevyContributionBudget('reserve').proposed) || 0) / 12;
  const currentTotal = currentAdmin + currentReserve;
  const proposedTotal = proposedAdmin + proposedReserve;
  const totalChange = proposedTotal - currentTotal;
  const totalChangePercent = currentTotal ? totalChange / currentTotal * 100 : 0;
  const changeClass = totalChange > 0 ? 'variance-unfavourable' : totalChange < 0 ? 'variance-favourable' : '';

  document.getElementById('unit-impact-admin-total').textContent = formatCurrency(proposedAdmin);
  document.getElementById('unit-impact-reserve-total').textContent = formatCurrency(proposedReserve);
  document.getElementById('unit-impact-proposed-total').textContent = formatCurrency(proposedTotal);
  const changeTarget = document.getElementById('unit-impact-total-change');
  changeTarget.textContent = `${formatSignedCurrency(totalChange)} (${totalChangePercent > 0 ? '+' : ''}${totalChangePercent.toFixed(1)}%)`;
  changeTarget.className = changeClass;
  document.getElementById('unit-impact-period').textContent = `${document.getElementById('budget-workspace-year').textContent} DRAFT BUDGET`;
  document.getElementById('unit-impact-basis').textContent = `Uses ${units.length} active unit rows with ${totalQuota.toFixed(4)}% recorded participation quota; current scheme levy is scaled to the recorded quota total.`;

  rowsTarget.innerHTML = units.map(unit => {
    const proposedAdminUnit = proposedAdmin * unit.quota / 100;
    const proposedReserveUnit = proposedReserve * unit.quota / 100;
    const currentUnitTotal = unit.currentAdmin + unit.currentReserve;
    const proposedUnitTotal = proposedAdminUnit + proposedReserveUnit;
    const unitChange = proposedUnitTotal - currentUnitTotal;
    const unitChangePercent = currentUnitTotal ? unitChange / currentUnitTotal * 100 : 0;
    const unitChangeClass = unitChange > 0 ? 'variance-unfavourable' : unitChange < 0 ? 'variance-favourable' : '';
    const percentLabel = `${unitChangePercent > 0 ? '+' : ''}${unitChangePercent.toFixed(1)}%`;
    return `<tr><td><strong>${escapeHtml(unit.code)}</strong></td><td>${unit.quota.toFixed(4)}%</td><td>${formatCurrency(unit.currentAdmin)}</td><td>${formatCurrency(proposedAdminUnit)}</td><td>${formatCurrency(unit.currentReserve)}</td><td>${formatCurrency(proposedReserveUnit)}</td><td>${formatCurrency(currentUnitTotal)}</td><td><strong>${formatCurrency(proposedUnitTotal)}</strong></td><td class="${unitChangeClass}">${formatSignedCurrency(unitChange)}</td><td class="${unitChangeClass}">${percentLabel}</td></tr>`;
  }).join('');
}

function resetUnitFilters() {
  document.getElementById('unit-search').value = '';
  document.getElementById('unit-type-filter').value = '';
  document.getElementById('unit-occupancy-filter').value = '';
  document.getElementById('unit-status-filter').value = '';
  document.getElementById('unit-levy-min').value = '';
  document.getElementById('unit-levy-max').value = '';
  applyUnitFilters();
}

function applyAccountFilters() {
  const body = document.getElementById('account-table-rows');
  if (!body) return;
  const search = document.getElementById('account-search').value.trim().toLowerCase();
  const type = document.getElementById('account-type-filter').value;
  const fund = document.getElementById('account-fund-filter').value;
  let section = null;
  let sectionHasVisibleRows = false;
  const sectionHeaders = [];
  let visibleCount = 0;
  [...body.querySelectorAll('tr:not(#account-filter-empty)')].forEach(row => {
    if (row.classList.contains('section-row')) {
      if (section) section.classList.toggle('hidden', !sectionHasVisibleRows);
      section = row;
      sectionHeaders.push(section);
      sectionHasVisibleRows = false;
      return;
    }
    const rowType = row.cells[2].textContent.trim().toLowerCase();
    const rowFund = row.cells[3].textContent.trim().toLowerCase();
    const matches = row.textContent.toLowerCase().includes(search)
      && (!type || rowType === type)
      && (!fund || rowFund === fund);
    row.classList.toggle('hidden', !matches);
    sectionHasVisibleRows ||= matches;
    if (matches) visibleCount += 1;
  });
  if (section) section.classList.toggle('hidden', !sectionHasVisibleRows);
  document.getElementById('account-filter-empty').classList.toggle('hidden', visibleCount !== 0);
  document.getElementById('account-list-count').textContent = `Showing ${visibleCount} of 5 sample accounts`;
}

function applyTransactionFilters() {
  const body = document.getElementById('transaction-table-rows');
  if (!body) return;
  const search = document.getElementById('transaction-search').value.trim().toLowerCase();
  const fund = document.getElementById('transaction-fund-filter').value;
  const period = document.getElementById('transaction-period-filter').value;
  const type = document.getElementById('transaction-type-filter').value;
  const fromValue = document.getElementById('transaction-date-from').value;
  const toValue = document.getElementById('transaction-date-to').value;
  const fromDate = fromValue ? new Date(`${fromValue}T00:00:00`) : null;
  const toDate = toValue ? new Date(`${toValue}T23:59:59`) : null;
  const rows = [...body.querySelectorAll('tr:not(#transaction-filter-empty)')];
  let visibleCount = 0;
  rows.forEach(row => {
    const cells = row.cells;
    const rowFund = cells[4].textContent.trim().toLowerCase();
    const typeIcon = cells[1].querySelector('.transaction-symbol');
    const rowType = typeIcon?.classList.contains('income') ? 'income' : 'expense';
    const date = new Date(cells[3].textContent.trim());
    const rowPeriod = financialYearLabelForDate(date);
    const matches = row.textContent.toLowerCase().includes(search)
      && (!fund || rowFund === fund)
      && (!period || rowPeriod === period)
      && (!type || rowType === type)
      && (!fromDate || date >= fromDate)
      && (!toDate || date <= toDate);
    row.classList.toggle('hidden', !matches);
    if (matches) visibleCount += 1;
  });
  document.getElementById('transaction-filter-empty').classList.toggle('hidden', visibleCount !== 0);
  document.getElementById('transaction-list-count').textContent = `Showing ${visibleCount} of ${rows.length} sample transactions`;
  const activeCount = [search, fund, period, type, fromValue, toValue].filter(Boolean).length;
  document.getElementById('transaction-filter-count').textContent = activeCount ? `(${activeCount})` : '';
  document.getElementById('transaction-filter-toggle').classList.toggle('active', activeCount > 0);
}

function resetTransactionFilters() {
  document.getElementById('transaction-search').value = '';
  document.getElementById('transaction-fund-filter').value = '';
  document.getElementById('transaction-period-filter').value = '';
  document.getElementById('transaction-type-filter').value = '';
  document.getElementById('transaction-date-from').value = '';
  document.getElementById('transaction-date-to').value = '';
  applyTransactionFilters();
}

function renderAnnualForecast() {
  const plannedWork = { 2027: 185000, 2028: 340000, 2030: 520000, 2033: 415000 };
  const annualContribution = 248000;
  let openingBalance = 822470;
  const forecastRows = [];
  const horizon = Number(document.getElementById('reserve-view-select').value) || 10;
  for (let year = 2026; year < 2026 + horizon; year += 1) {
    const scheduledWork = plannedWork[year] || 0;
    const closingBalance = openingBalance + annualContribution - scheduledWork;
    forecastRows.push(`<tr><td><strong>${year} / ${String(year + 1).slice(-2)}</strong></td><td>${formatCurrency(openingBalance)}</td><td>${formatCurrency(annualContribution)}</td><td>${scheduledWork ? formatCurrency(scheduledWork) : '—'}</td><td><strong>${formatCurrency(closingBalance)}</strong></td></tr>`);
    openingBalance = closingBalance;
  }
  document.getElementById('annual-forecast-rows').innerHTML = forecastRows.join('');
}

function toggleAnnualForecast() {
  const panel = document.getElementById('annual-forecast-panel');
  const button = document.getElementById('toggle-annual-forecast');
  const opening = panel.classList.contains('hidden');
  panel.classList.toggle('hidden', !opening);
  button.setAttribute('aria-expanded', String(opening));
  button.innerHTML = opening ? 'Hide annual forecast <span>↑</span>' : 'See annual forecast <span>→</span>';
  if (opening) {
    renderAnnualForecast();
    panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

const dashboardPeriodSamples = [
  { actual: [48, 69, 51, 80, 58, 67, 38, 54, 45, 30, 15, 4], budget: [63, 77, 68, 87, 72, 83, 58, 71, 62, 54, 41, 50], total: 1280000, variance: '3.2% less' },
  { actual: [52, 61, 57, 73, 65, 72, 46, 60, 55, 39, 28, 18], budget: [66, 74, 69, 82, 76, 85, 63, 74, 68, 57, 48, 42], total: 1215000, variance: '2.1% less' },
  { actual: [44, 58, 63, 71, 55, 62, 49, 57, 43, 34, 22, 10], budget: [60, 69, 73, 80, 70, 78, 64, 71, 60, 52, 40, 34], total: 1140000, variance: '1.4% above' }
];

function getFinancialYearDates() {
  const startInput = settingsForm?.elements.namedItem('financialYearStart');
  const endInput = settingsForm?.elements.namedItem('financialYearEnd');
  let startValue = startInput?.value || startInput?.defaultValue || '2026-10-01';
  let endValue = endInput?.value || endInput?.defaultValue || '2027-09-30';
  const validDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value);
  if (!validDate(startValue) || !validDate(endValue) || endValue <= startValue) {
    startValue = startInput?.defaultValue || '2026-10-01';
    endValue = endInput?.defaultValue || '2027-09-30';
  }
  return { startValue, endValue };
}

function getFinancialYearInfo() {
  const { startValue, endValue } = getFinancialYearDates();
  const startYear = Number(startValue.slice(0, 4));
  const endYear = Number(endValue.slice(0, 4));
  const label = (start, end) => start === end ? String(start) : `${start} / ${String(end).slice(-2)}`;
  return {
    current: label(startYear, endYear),
    prior: label(startYear - 1, endYear - 1),
    twoPrior: label(startYear - 2, endYear - 2),
    startMonthDay: startValue.slice(5),
    yearSpan: endYear - startYear
  };
}

function financialYearLabelForDate(date) {
  const periods = getFinancialYearInfo();
  if (!periods || Number.isNaN(date.getTime())) return '';
  const dateKey = `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  const startYear = dateKey >= periods.startMonthDay ? date.getFullYear() : date.getFullYear() - 1;
  const endYear = startYear + periods.yearSpan;
  return startYear === endYear ? String(startYear) : `${startYear} / ${String(endYear).slice(-2)}`;
}

function updateFinancialPnlPeriods() {
  const yearSelect = document.getElementById('financial-pnl-year');
  const monthSelect = document.getElementById('financial-pnl-month');
  const periods = getFinancialYearInfo();
  if (!yearSelect || !monthSelect) return;
  if (periods) {
    const availablePeriods = [periods.current, periods.prior, periods.twoPrior];
    yearSelect.innerHTML = availablePeriods.map(period => `<option value="${period}">${period}</option>`).join('');
    if (!availablePeriods.includes(financialPnlYear)) financialPnlYear = periods.current;
    yearSelect.value = financialPnlYear;
  }
  const { startValue, endValue } = getFinancialYearDates();
  const startMonth = Number(startValue.slice(5, 7));
  const currentStartYear = Number(startValue.slice(0, 4));
  const periodsFromCurrent = periods ? [periods.current, periods.prior, periods.twoPrior].indexOf(financialPnlYear) : 0;
  const startYear = currentStartYear - Math.max(0, periodsFromCurrent);
  const endYear = Number(endValue.slice(0, 4)) - Math.max(0, periodsFromCurrent);
  const monthCursor = new Date(startYear, startMonth - 1, 1);
  const lastMonth = new Date(endYear, Number(endValue.slice(5, 7)) - 1, 1);
  const months = [];
  while (monthCursor <= lastMonth && months.length < 24) {
    months.push({ index: months.length, name: monthCursor.toLocaleString('en-ZA', { month: 'long' }), year: monthCursor.getFullYear() });
    monthCursor.setMonth(monthCursor.getMonth() + 1);
  }
  if (!months.length) months.push({ index: 0, name: 'October', year: startYear });
  financialPnlMonthCount = months.length;
  monthSelect.innerHTML = months.map(month => `<option value="${month.index}">${month.name} ${month.year}</option>`).join('');
  if (!financialPnlInitialized) {
    const today = new Date();
    const currentIndex = (today.getFullYear() - startYear) * 12 + today.getMonth() - (startMonth - 1);
    financialPnlMonth = currentIndex >= 0 && currentIndex < months.length ? currentIndex : months.length - 1;
    financialPnlInitialized = true;
  }
  financialPnlMonth = Math.max(0, Math.min(months.length - 1, financialPnlMonth));
  monthSelect.value = String(financialPnlMonth);
  monthSelect.selectedIndex = financialPnlMonth;
  if (periods) renderFinancialProfitLoss();
}

function renderFinancialProfitLoss() {
  const periods = getFinancialYearInfo();
  const yearSelect = document.getElementById('financial-pnl-year');
  const monthSelect = document.getElementById('financial-pnl-month');
  const rowsTarget = document.getElementById('financial-pnl-rows');
  if (!periods || !yearSelect || !monthSelect || !rowsTarget) return;
  const { startValue } = getFinancialYearDates();
  const startMonth = Number(startValue.slice(5, 7));
  const currentStartYear = Number(startValue.slice(0, 4));
  const periodLabels = [periods.current, periods.prior, periods.twoPrior];
  const selectedYearOffset = Math.max(0, periodLabels.indexOf(yearSelect.value));
  const startYear = currentStartYear - selectedYearOffset;
  const selectedPeriod = periodLabels[selectedYearOffset] || periods.current;
  const comparisonPeriod = periodLabels[selectedYearOffset + 1] || `${Number(selectedPeriod.slice(0, 4)) - 1} / ${String(Number(selectedPeriod.slice(0, 4))).slice(-2)}`;
  const monthIndex = Number(monthSelect.value) || 0;
  financialPnlMonth = monthIndex;
  const selectedMonth = new Date(startYear, startMonth - 1 + monthIndex, 1);
  const monthLabel = selectedMonth.toLocaleString('en-ZA', { month: 'long', year: 'numeric' });
  const fundName = financialPnlFund === 'admin' ? 'Administrative' : 'Reserve';
  const isAnnual = financialPnlView === 'annual';
  const monthsIncluded = isAnnual ? monthIndex + 1 : 1;
  const financialYearMonthCount = Math.max(1, financialPnlMonthCount);
  const seasonalFactors = [0.94, 1.02, 1.06, 0.96, 1.01, 0.99, 1.04, 0.97, 1.03, 0.95, 1.05, 0.98];
  const amountsForLine = line => {
    const selectedBudgetAnnual = selectedYearOffset === 0 ? Number(line.proposed) : Number(line.prior) * Math.pow(0.94, selectedYearOffset - 1);
    const selectedActualAnnual = selectedYearOffset === 0 ? selectedBudgetAnnual * (line.type === 'expense' ? 0.94 : 0.98) : Number(line.actual) * Math.pow(0.94, selectedYearOffset - 1);
    const priorBudgetAnnual = selectedYearOffset === 0 ? Number(line.prior) : selectedBudgetAnnual * 0.94;
    const priorActualAnnual = selectedYearOffset === 0 ? Number(line.actual) : selectedActualAnnual * 0.97;
    const currentActualMonthly = index => (selectedActualAnnual / financialYearMonthCount) * seasonalFactors[index % 12];
    const priorActualMonthly = index => (priorActualAnnual / financialYearMonthCount) * seasonalFactors[(index + 10) % 12];
    const currentActual = isAnnual ? Array.from({ length: monthsIncluded }, (_, index) => currentActualMonthly(index)).reduce((a, b) => a + b, 0) : currentActualMonthly(monthIndex);
    const priorActual = isAnnual ? Array.from({ length: monthsIncluded }, (_, index) => priorActualMonthly(index)).reduce((a, b) => a + b, 0) : priorActualMonthly(monthIndex);
    const currentBudget = selectedBudgetAnnual * monthsIncluded / financialYearMonthCount;
    const priorBudget = priorBudgetAnnual * monthsIncluded / financialYearMonthCount;
    const sign = line.type === 'expense' ? -1 : 1;
    const actualSigned = currentActual * sign;
    const budgetSigned = currentBudget * sign;
    const priorActualSigned = priorActual * sign;
    const priorBudgetSigned = priorBudget * sign;
    return { actual: actualSigned, budget: budgetSigned, variance: actualSigned - budgetSigned, priorActual: priorActualSigned, priorBudget: priorBudgetSigned, priorVariance: priorActualSigned - priorBudgetSigned, yearChange: actualSigned - priorActualSigned };
  };
  const formatVariance = amount => `${amount > 0 ? '+ ' : amount < 0 ? '− ' : ''}${formatCurrency(Math.abs(amount))}`;
  const formatSigned = amount => amount < 0 ? `− ${formatCurrency(Math.abs(amount))}` : formatCurrency(amount);
  const fundLines = budgetTemplates[financialPnlFund];
  const enrichedLines = fundLines.map(line => ({ ...line, ...amountsForLine(line) }));
  const totalValues = lines => lines.reduce((total, line) => {
    ['actual', 'budget', 'variance', 'priorActual', 'priorBudget', 'priorVariance', 'yearChange'].forEach(key => { total[key] += line[key]; });
    return total;
  }, { actual: 0, budget: 0, variance: 0, priorActual: 0, priorBudget: 0, priorVariance: 0, yearChange: 0 });
  const income = enrichedLines.filter(line => line.type === 'income');
  const expenses = enrichedLines.filter(line => line.type === 'expense');
  const totalsFor = lines => totalValues(lines);
  const totalRows = (label, totals) => `<tr class="pnl-total-row"><td>${label}</td><td>${formatSigned(totals.actual)}</td><td>${formatSigned(totals.budget)}</td><td>${formatVariance(totals.variance)}</td><td>${formatSigned(totals.priorActual)}</td><td>${formatSigned(totals.priorBudget)}</td><td>${formatVariance(totals.priorVariance)}</td><td>${formatVariance(totals.yearChange)}</td></tr>`;
  const detailRows = lines => lines.map(line => `<tr class="${line.type === 'income' ? 'pnl-income-row' : 'pnl-expense-row'}"><td><span class="account-code">${escapeHtml(line.code)}</span> ${escapeHtml(line.name)}</td><td>${formatSigned(line.actual)}</td><td>${formatSigned(line.budget)}</td><td>${formatVariance(line.variance)}</td><td>${formatSigned(line.priorActual)}</td><td>${formatSigned(line.priorBudget)}</td><td>${formatVariance(line.priorVariance)}</td><td>${formatVariance(line.yearChange)}</td></tr>`).join('');
  const incomeTotals = totalsFor(income);
  const expenseTotals = totalsFor(expenses);
  const netTotals = totalValues(enrichedLines);
  const periodText = isAnnual ? `YEAR TO DATE THROUGH ${monthLabel.toUpperCase()}` : monthLabel.toUpperCase();
  document.getElementById('financial-pnl-period-label').textContent = `${periodText} · ${selectedPeriod}`;
  document.getElementById('financial-pnl-fund-title').textContent = `${fundName} fund`;
  document.getElementById('financial-pnl-year-label').textContent = `${selectedPeriod} vs ${comparisonPeriod}`;
  document.getElementById('financial-pnl-current-actual-heading').innerHTML = `CURRENT ACTUAL<br><small>${isAnnual ? 'YEAR TO DATE' : 'MONTH'}</small>`;
  document.getElementById('financial-pnl-current-budget-heading').innerHTML = `CURRENT BUDGET<br><small>${isAnnual ? 'YEAR TO DATE' : 'MONTH'}</small>`;
  document.getElementById('financial-pnl-prior-actual-heading').innerHTML = `PRIOR YEAR ACTUAL<br><small>${isAnnual ? 'SAME PERIOD YTD' : 'SAME MONTH'}</small>`;
  document.getElementById('financial-pnl-prior-budget-heading').innerHTML = `PRIOR YEAR BUDGET<br><small>${isAnnual ? 'SAME PERIOD YTD' : 'SAME MONTH'}</small>`;
  document.getElementById('financial-pnl-actual-label').textContent = isAnnual ? 'CURRENT ACTUAL · YTD' : 'CURRENT ACTUAL · MONTH';
  document.getElementById('financial-pnl-budget-label').textContent = isAnnual ? 'CURRENT BUDGET · YTD' : 'CURRENT BUDGET · MONTH';
  document.getElementById('financial-pnl-prior-label').textContent = isAnnual ? 'PRIOR ACTUAL · SAME YTD' : 'PRIOR ACTUAL · SAME MONTH';
  document.getElementById('financial-pnl-actual').textContent = formatSigned(netTotals.actual);
  document.getElementById('financial-pnl-budget').textContent = formatSigned(netTotals.budget);
  document.getElementById('financial-pnl-variance').textContent = formatVariance(netTotals.variance);
  document.getElementById('financial-pnl-prior-actual').textContent = formatSigned(netTotals.priorActual);
  rowsTarget.innerHTML = `<tr class="section-row"><td colspan="8">INCOME</td></tr>${detailRows(income)}${totalRows('Total income', incomeTotals)}<tr class="section-row"><td colspan="8">EXPENDITURE</td></tr>${detailRows(expenses)}${totalRows('Total expenses', expenseTotals)}<tr class="total-row pnl-net-row"><td>NET SURPLUS / (DEFICIT)</td><td>${formatSigned(netTotals.actual)}</td><td>${formatSigned(netTotals.budget)}</td><td>${formatVariance(netTotals.variance)}</td><td>${formatSigned(netTotals.priorActual)}</td><td>${formatSigned(netTotals.priorBudget)}</td><td>${formatVariance(netTotals.priorVariance)}</td><td>${formatVariance(netTotals.yearChange)}</td></tr>`;
}

function updateFinancialYearDisplays() {
  const periods = getFinancialYearInfo();
  updateFinancialPnlPeriods();
  const current = periods?.current || '—';
  const prior = periods?.prior || '—';
  document.getElementById('global-financial-year').textContent = current;
  document.getElementById('settings-current-financial-year').textContent = current;
  document.getElementById('settings-prior-financial-year').textContent = prior;

  const budgetPeriod = document.getElementById('budget-period-select');
  const dashboardPeriod = document.getElementById('dashboard-period-select');
  const transactionPeriod = document.getElementById('transaction-period-filter');
  if (!periods || !budgetPeriod || !dashboardPeriod || !transactionPeriod) return;

  budgetPeriod.innerHTML = [periods.current, periods.prior, periods.twoPrior]
    .map(period => `<option value="${period}">${period}</option>`).join('');
  dashboardPeriod.innerHTML = [
    [periods.current, 'This financial year'],
    [periods.prior, 'Last financial year'],
    [periods.twoPrior, 'Two years ago']
  ].map(([period, description]) => `<option value="${period}">${description}</option>`).join('');
  transactionPeriod.innerHTML = `<option value="${periods.current}">This financial year</option><option value="${periods.prior}">Last financial year</option><option value="">All periods</option>`;

  budgetPeriod.value = periods.current;
  dashboardPeriod.value = periods.current;
  transactionPeriod.value = periods.current;
  selectedBudgetPeriod = periods.current;
  updateDashboardPeriod(periods.current);
  applyTransactionFilters();
  if (document.getElementById('budget-page-table-rows')) renderExistingBudgetPage();
}

function updateDashboardPeriod(period) {
  const index = [...document.getElementById('dashboard-period-select').options].findIndex(option => option.value === period);
  const sample = dashboardPeriodSamples[index];
  if (!sample) return;
  document.querySelectorAll('.budget-panel .chart-column').forEach((column, index) => {
    column.querySelector('.actual-bar').style.height = `${sample.actual[index]}%`;
    column.querySelector('.budget-bar').style.height = `${sample.budget[index]}%`;
  });
  document.getElementById('dashboard-chart-total').innerHTML = `${formatCurrency(sample.total)} <small>annual budget</small>`;
  document.getElementById('dashboard-chart-note').innerHTML = `Actual spending was <strong>${sample.variance}</strong> for ${period}.`;
}

function applyReserveHorizon() {
  const horizon = Number(document.getElementById('reserve-view-select').value);
  const endYear = 2026 + horizon - 1;
  document.querySelectorAll('#reserve-assets-table tr').forEach(row => {
    row.classList.toggle('hidden', Number(row.cells[2].textContent.trim()) > endYear);
  });
  const forecastEyebrow = document.getElementById('reserve-forecast-eyebrow');
  if (forecastEyebrow) forecastEyebrow.textContent = `${horizon}-YEAR CASH FORECAST`;
  const forecastPanel = document.getElementById('annual-forecast-panel');
  if (forecastPanel && !forecastPanel.classList.contains('hidden')) renderAnnualForecast();
}

function openImportModal() {
  modalAction = 'import';
  modal.classList.remove('report-preview-modal');
  previewExport.classList.add('hidden');
  modalFootnote.textContent = defaultModalFootnote;
  modalTitle.textContent = 'Start with a trial balance';
  modalCopy.textContent = 'Upload a trial balance to preview account codes and balances before bringing them into the scheme workspace.';
  dropZone.classList.remove('hidden');
  modalFields.classList.add('hidden');
  fileInput.value = '';
  filePreview.classList.add('hidden');
  continueImport.disabled = true;
  continueImport.innerHTML = 'Continue <span>→</span>';
  modalBackdrop.classList.add('open');
}

function openFormModal(action, unitCode) {
  modalAction = action;
  modal.classList.remove('report-preview-modal');
  previewExport.classList.add('hidden');
  modalFootnote.textContent = defaultModalFootnote;
  dropZone.classList.add('hidden');
  filePreview.classList.add('hidden');
  modalFields.classList.remove('hidden');
  continueImport.disabled = false;
  const forms = {
    'new-transaction': {
      title: 'Record a transaction',
      copy: 'Add an income or expense to the scheme records.',
      cta: 'Save transaction',
      fields: '<label>Description<input required name="description" placeholder="e.g. Lift maintenance — Kone"></label><div class="form-row"><label>Date<input required name="date" type="date" value="2026-09-14"></label><label>Amount (R)<input required name="amount" type="number" min="0" step="0.01" placeholder="0.00"></label></div><div class="form-row"><label>Account<select name="account"><option>Repairs & maintenance</option><option>Levy contributions</option><option>Insurance</option><option>Utilities</option><option>Other</option></select></label><label>Fund<select name="fund"><option>Administrative</option><option>Reserve</option></select></label></div><div class="form-row"><label>Type<select name="type"><option>Expense</option><option>Income</option></select></label><label>Reference<input name="reference" placeholder="Invoice or bank ref."></label></div>'
    },
    'new-account': {
      title: 'Add an account',
      copy: 'Create an account in the scheme chart of accounts.',
      cta: 'Add account',
      fields: '<div class="form-row"><label>Account code<input required name="code" placeholder="e.g. 5200"></label><label>Account type<select name="type"><option>Expense</option><option>Income</option><option>Asset</option><option>Liability</option></select></label></div><label>Account name<input required name="name" placeholder="e.g. Repairs & maintenance"></label><div class="form-row"><label>Fund<select name="fund"><option>Administrative</option><option>Reserve</option></select></label><label>Opening balance (R)<input name="balance" type="number" step="0.01" placeholder="0.00"></label></div>'
    },
    'new-budget': {
      title: 'Create a budget',
      copy: 'Start a new annual budget for Maplewood Mews.',
      cta: 'Create draft',
      fields: '<div class="form-row"><label>Financial year<input required name="year" value="2027 / 28"></label><label>Start date<input required name="start" type="date" value="2027-10-01"></label></div><div class="form-row"><label>Copy line items from<select name="copy"><option>2026 / 27 approved budget</option><option>Start with blank budget</option></select></label><label>Budget prepared by<select name="prepared"><option>Managing agent</option><option>Trustees</option></select></label></div><label class="check-field"><input type="checkbox" checked> Include both administrative and reserve funds</label>'
    },
    'new-asset': {
      title: 'Add a maintenance item',
      copy: 'Add a major common-property item to the 10-year reserve plan.',
      cta: 'Add to plan',
      fields: '<label>Asset or component<input required name="asset" placeholder="e.g. Roof waterproofing"></label><div class="form-row"><label>Expected year<input required name="year" type="number" value="2028" min="2026" max="2040"></label><label>Estimated cost (R)<input required name="cost" type="number" min="0" step="1000" placeholder="0"></label></div><div class="form-row"><label>Expected useful life (years)<input name="life" type="number" min="1" value="10"></label><label>Current condition<select name="condition"><option>Good</option><option>Fair</option><option>Needs attention</option></select></label></div>'
    },
    'new-unit': {
      title: 'Add a unit',
      copy: 'Add the registered owner and indicate whether the unit is owner-occupied or rented.',
      cta: 'Add unit',
      fields: '<div class="form-row"><label>Unit / section number<input required name="unit" placeholder="e.g. Unit 09"></label><label>Unit type<select name="type"><option>Residential</option><option>Commercial</option><option>Utility</option></select></label></div><label>Occupancy type<select name="occupancy" class="occupancy-select"><option value="owner">Owner occupied</option><option value="tenant">Tenant occupied / rented</option></select></label><div class="form-section-title">REGISTERED OWNER</div><div class="form-row"><label>Owner name / entity<input required name="owner" placeholder="Registered owner"></label><label>Owner phone<input name="ownerPhone" type="tel" placeholder="Contact number"></label></div><label>Owner email<input name="ownerEmail" type="email" placeholder="owner@example.com"></label><div class="form-row"><label>Owner ID / passport number<input name="ownerId" placeholder="ID or passport number"></label><label>Owner mailing address (if different)<input name="ownerAddress" placeholder="Mailing address"></label></div><div class="conditional-fields tenant-fields hidden"><div class="form-section-title">TENANT / RENTER</div><div class="form-row"><label>Tenant name<input name="tenant" placeholder="Tenant name"></label><label>Tenant phone<input name="tenantPhone" type="tel" placeholder="Contact number"></label></div><label>Tenant email<input name="tenantEmail" type="email" placeholder="tenant@example.com"></label><div class="form-row"><label>Tenant ID / passport number<input name="tenantId" placeholder="ID or passport number"></label><label>Tenant mailing address (if different)<input name="tenantAddress" placeholder="Mailing address"></label></div></div><div class="form-section-title">MONTHLY LEVY ALLOCATION</div><div class="form-row"><label>Administrative component (R)<input name="adminLevy" class="levy-input" data-levy-admin type="number" min="0" step="0.01" placeholder="0.00"></label><label>Reserve component (R)<input name="reserveLevy" class="levy-input" data-levy-reserve type="number" min="0" step="0.01" placeholder="0.00"></label></div><div class="form-row"><label>Full monthly levy (R)<input readonly data-levy-total value="R 0.00"></label><label>Share of scheme total<input readonly data-levy-share value="0.0000%"></label></div><div class="form-row"><label>Participation quota (%)<input required name="pq" type="number" min="0" max="100" step="0.0001" placeholder="0.0000"></label><label>Exclusive-use areas<input name="eua" placeholder="e.g. Parking P09"></label></div>'
    },
    'edit-unit': {
      title: `Edit ${unitCode || 'unit'}`,
      copy: 'Update registered owner, occupancy, tenant and levy details for this unit.',
      cta: 'Save changes',
      fields: `<div class="form-row"><label>Unit / section number<input required name="unit" value="${escapeHtml(unitCode || 'Unit 01')}"></label><label>Unit type<select name="type"><option selected>Residential</option><option>Commercial</option><option>Utility</option></select></label></div><label>Occupancy type<select name="occupancy" class="occupancy-select"><option value="owner" ${occupancyForUnit(unitCode) === 'owner' ? 'selected' : ''}>Owner occupied</option><option value="tenant" ${occupancyForUnit(unitCode) === 'tenant' ? 'selected' : ''}>Tenant occupied / rented</option></select></label><div class="form-section-title">REGISTERED OWNER</div><div class="form-row"><label>Owner name / entity<input required name="owner" value="${escapeHtml(ownerForUnit(unitCode))}"></label><label>Owner phone<input name="ownerPhone" type="tel" value="${escapeHtml(phoneForUnit(unitCode))}"></label></div><label>Owner email<input name="ownerEmail" type="email" value="${escapeHtml(emailForUnit(unitCode))}"></label><div class="form-row"><label>Owner ID / passport number<input name="ownerId" value="${escapeHtml(ownerIdForUnit(unitCode))}" placeholder="ID or passport number"></label><label>Owner mailing address (if different)<input name="ownerAddress" value="${escapeHtml(ownerAddressForUnit(unitCode))}" placeholder="Mailing address"></label></div><div class="conditional-fields tenant-fields ${occupancyForUnit(unitCode) === 'tenant' ? '' : 'hidden'}"><div class="form-section-title">TENANT / RENTER</div><div class="form-row"><label>Tenant name<input name="tenant" value="${escapeHtml(tenantForUnit(unitCode))}" placeholder="Tenant name"></label><label>Tenant phone<input name="tenantPhone" type="tel" value="${escapeHtml(tenantPhoneForUnit(unitCode))}" placeholder="Contact number"></label></div><label>Tenant email<input name="tenantEmail" type="email" value="${escapeHtml(tenantEmailForUnit(unitCode))}" placeholder="tenant@example.com"></label><div class="form-row"><label>Tenant ID / passport number<input name="tenantId" value="${escapeHtml(tenantIdForUnit(unitCode))}" placeholder="ID or passport number"></label><label>Tenant mailing address (if different)<input name="tenantAddress" value="${escapeHtml(tenantAddressForUnit(unitCode))}" placeholder="Mailing address"></label></div></div><div class="form-section-title">MONTHLY LEVY ALLOCATION</div><div class="form-row"><label>Administrative component (R)<input name="adminLevy" class="levy-input" data-levy-admin type="number" min="0" step="0.01" value="${adminLevyForUnit(unitCode)}"></label><label>Reserve component (R)<input name="reserveLevy" class="levy-input" data-levy-reserve type="number" min="0" step="0.01" value="${reserveLevyForUnit(unitCode)}"></label></div><div class="form-row"><label>Full monthly levy (R)<input readonly data-levy-total value="R ${levyForUnit(unitCode)}"></label><label>Share of scheme total<input readonly data-levy-share value="${shareForUnit(unitCode)}%"></label></div><div class="form-row"><label>Participation quota (%)<input required name="pq" type="number" min="0" max="100" step="0.0001" value="${pqForUnit(unitCode)}"></label><label>Exclusive-use areas<input name="eua" value="${escapeHtml(euaForUnit(unitCode))}"></label></div><label>Status<select name="status"><option selected>Active</option><option>Inactive</option></select></label>`
    },
    'export': {
      title: 'Export a report',
      copy: 'Choose the report and file format for your download.',
      cta: 'Prepare export',
      fields: '<label>Report<select name="report"><option>Annual budget</option><option>Income & expenditure</option><option>10-year reserve plan</option><option>Trial balance</option><option>Transaction register</option><option>Fund position</option></select></label><div class="form-row"><label>Period<select name="period"><option>2026 / 27 financial year</option><option>2025 / 26 financial year</option><option>Custom date range</option></select></label><label>Format<select name="format"><option>Excel (.xlsx)</option><option>PDF</option><option>CSV</option></select></label></div>'
    }
  };
  const form = forms[action];
  if (!form) return;
  modalTitle.textContent = form.title;
  modalCopy.textContent = form.copy;
  modalFields.innerHTML = form.fields;
  if (action === 'export') {
    const periods = getFinancialYearInfo();
    const periodSelect = modalFields.querySelector('[name="period"]');
    if (periods && periodSelect) {
      periodSelect.innerHTML = `<option>${periods.current} financial year</option><option>${periods.prior} financial year</option><option>Custom date range</option>`;
    }
  }
  if (action === 'new-budget') {
    const startYear = Number(selectedBudgetPeriod.slice(0, 4)) + 1;
    modalFields.querySelector('[name="year"]').value = `${startYear} / ${String(startYear + 1).slice(-2)}`;
    modalFields.querySelector('[name="start"]').value = `${startYear}-10-01`;
  }
  const reportSelect = modalFields.querySelector('select[name="report"]');
  if (reportSelect && selectedReport) {
    reportSelect.value = selectedReport;
    selectedReport = '';
  }
  const occupancySelect = modalFields.querySelector('.occupancy-select');
  if (occupancySelect) {
    const tenantFields = modalFields.querySelector('.tenant-fields');
    const updateTenantFields = () => tenantFields.classList.toggle('hidden', occupancySelect.value !== 'tenant');
    occupancySelect.addEventListener('change', updateTenantFields);
    updateTenantFields();
  }
  const adminLevyInput = modalFields.querySelector('[data-levy-admin]');
  const reserveLevyInput = modalFields.querySelector('[data-levy-reserve]');
  if (adminLevyInput && reserveLevyInput) {
    const totalOutput = modalFields.querySelector('[data-levy-total]');
    const shareOutput = modalFields.querySelector('[data-levy-share]');
    const updateLevyCalculation = () => {
      const total = (parseFloat(adminLevyInput.value) || 0) + (parseFloat(reserveLevyInput.value) || 0);
      totalOutput.value = `R ${total.toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      shareOutput.value = `${(total / 106666.67 * 100).toFixed(4)}%`;
    };
    adminLevyInput.addEventListener('input', updateLevyCalculation);
    reserveLevyInput.addEventListener('input', updateLevyCalculation);
    updateLevyCalculation();
  }
  continueImport.innerHTML = `${form.cta} <span>→</span>`;
  modalBackdrop.classList.add('open');
}

function closeModal() {
  modalBackdrop.classList.remove('open');
}

navLinks.forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  showPage(link.dataset.page);
}));

document.querySelectorAll('[data-goto]').forEach(link => link.addEventListener('click', () => showPage(link.dataset.goto)));
document.getElementById('unit-search').addEventListener('input', applyUnitFilters);
['unit-type-filter', 'unit-occupancy-filter', 'unit-status-filter', 'unit-levy-min', 'unit-levy-max'].forEach(id => {
  document.getElementById(id).addEventListener('input', applyUnitFilters);
  document.getElementById(id).addEventListener('change', applyUnitFilters);
});
document.getElementById('unit-filter-toggle').addEventListener('click', event => {
  const panel = document.getElementById('unit-advanced-filters');
  const expanded = panel.classList.contains('hidden');
  panel.classList.toggle('hidden', !expanded);
  event.currentTarget.setAttribute('aria-expanded', String(expanded));
});
document.getElementById('unit-filter-reset').addEventListener('click', resetUnitFilters);
document.querySelectorAll('[data-units-view]').forEach(tab => tab.addEventListener('click', () => {
  const selectedView = tab.dataset.unitsView;
  document.querySelectorAll('[data-units-view]').forEach(item => {
    const active = item === tab;
    item.classList.toggle('active', active);
    item.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('[data-units-panel]').forEach(panel => panel.classList.toggle('hidden', panel.dataset.unitsPanel !== selectedView));
  if (selectedView === 'levy-impact') renderUnitLevyImpact();
}));
applyUnitFilters();
renderUnitLevyImpact();

document.getElementById('account-search').addEventListener('input', applyAccountFilters);
['account-type-filter', 'account-fund-filter'].forEach(id => document.getElementById(id).addEventListener('change', applyAccountFilters));
applyAccountFilters();

document.getElementById('transaction-search').addEventListener('input', applyTransactionFilters);
['transaction-fund-filter', 'transaction-period-filter', 'transaction-type-filter', 'transaction-date-from', 'transaction-date-to'].forEach(id => {
  document.getElementById(id).addEventListener('input', applyTransactionFilters);
  document.getElementById(id).addEventListener('change', applyTransactionFilters);
});
document.getElementById('transaction-filter-toggle').addEventListener('click', event => {
  const panel = document.getElementById('transaction-advanced-filters');
  const expanded = panel.classList.contains('hidden');
  panel.classList.toggle('hidden', !expanded);
  event.currentTarget.setAttribute('aria-expanded', String(expanded));
});
document.getElementById('transaction-filter-reset').addEventListener('click', resetTransactionFilters);
applyTransactionFilters();

document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => {
  const action = button.dataset.action;
  if (action === 'view-annual-forecast') {
    toggleAnnualForecast();
    return;
  }
  if (action === 'view-report') {
    openReportPreview(button.closest('.report-card').querySelector('h3').textContent.trim());
    return;
  }
  if (action === 'import') {
    openImportModal();
    return;
  }
  if (action === 'edit-unit') {
    openFormModal(action, button.dataset.unit);
    return;
  }
  if (['new-budget', 'new-transaction', 'new-account', 'new-asset', 'new-unit', 'export'].includes(action)) {
    openFormModal(action);
    return;
  }
  const messages = {
    'new-budget': 'Budget editor preview is ready for review.',
    'export': 'Export options will be available when report generation is connected.',
    'new-transaction': 'Transaction entry form is part of the next screen draft.',
    'new-account': 'Account creation form is part of the next screen draft.',
    'new-asset': 'Reserve asset form is part of the next screen draft.'
  };
  toastMessage(messages[action] || 'This action is part of the front-end draft.');
}));

document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach(item => item.classList.remove('active'));
  tab.classList.add('active');
  activeBudgetPageFund = tab.dataset.tab === 'reserve-budget' ? 'reserve' : 'admin';
  renderExistingBudgetPage();
}));

document.getElementById('budget-period-select').addEventListener('change', event => {
  selectedBudgetPeriod = event.target.value;
  renderExistingBudgetPage();
});
document.getElementById('budget-category-filter').addEventListener('change', event => {
  selectedBudgetCategory = event.target.value;
  renderExistingBudgetPage();
});
document.getElementById('dashboard-period-select').addEventListener('change', event => updateDashboardPeriod(event.target.value));
document.getElementById('reserve-view-select').addEventListener('change', applyReserveHorizon);
document.querySelectorAll('[data-budget-fund]').forEach(tab => tab.addEventListener('click', () => {
  activeBudgetFund = tab.dataset.budgetFund;
  renderBudgetWorkspace();
}));

document.getElementById('budget-editor-rows').addEventListener('input', event => {
  const amountIndex = event.target.dataset.budgetAmount;
  const increaseIndex = event.target.dataset.budgetIncrease;
  const nameIndex = event.target.dataset.budgetName;
  if (amountIndex !== undefined) {
    const line = budgetWorkspace[activeBudgetFund][Number(amountIndex)];
    line.proposed = Math.max(0, Number(event.target.value) || 0);
    const increaseInput = event.target.closest('tr').querySelector('[data-budget-increase]');
    if (increaseInput && line.prior) increaseInput.value = (((line.proposed / line.prior) - 1) * 100).toFixed(1);
    event.target.closest('tr').querySelector('.budget-monthly-estimate').textContent = formatCurrency(line.proposed / 12);
    updateBudgetWorkspaceTotals();
  } else if (increaseIndex !== undefined) {
    const line = budgetWorkspace[activeBudgetFund][Number(increaseIndex)];
    if (!line.prior || event.target.value === '') return;
    line.proposed = Math.max(0, line.prior * (1 + Number(event.target.value) / 100));
    const row = event.target.closest('tr');
    row.querySelector('[data-budget-amount]').value = line.proposed.toFixed(2);
    row.querySelector('.budget-monthly-estimate').textContent = formatCurrency(line.proposed / 12);
    updateBudgetWorkspaceTotals();
  } else if (nameIndex !== undefined) {
    budgetWorkspace[activeBudgetFund][Number(nameIndex)].name = event.target.value;
    renderBudgetComparisons();
  }
});

document.getElementById('extraordinary-review-content').addEventListener('input', event => {
  const fund = event.target.dataset.extraFund;
  const index = event.target.dataset.extraIndex;
  if (fund === undefined || index === undefined) return;
  extraordinaryReview[fund][Number(index)].impact = Math.max(0, Number(event.target.value) || 0);
});

document.getElementById('budget-editor-rows').addEventListener('click', event => {
  const removeButton = event.target.closest('[data-budget-remove]');
  if (!removeButton) return;
  budgetWorkspace[activeBudgetFund].splice(Number(removeButton.dataset.budgetRemove), 1);
  renderBudgetWorkspace();
});

document.querySelector('[data-budget-add]').addEventListener('click', () => {
  budgetWorkspace[activeBudgetFund].push({ type: 'expense', code: '', name: 'New budget line', prior: 0, actual: 0, proposed: 0 });
  renderBudgetWorkspace();
  const nameInput = document.querySelector('#budget-editor-rows tr:last-child [data-budget-name]');
  if (nameInput) {
    nameInput.focus();
    nameInput.select();
  }
});

document.querySelector('[data-budget-save]').addEventListener('click', saveBudgetDraft);
openSavedBudgetButton.addEventListener('click', openSavedBudgetDraft);
refreshSavedBudgetButton();
document.getElementById('open-budget-pnl').addEventListener('click', openBudgetProfitLoss);
document.querySelectorAll('[data-pnl-fund]').forEach(tab => tab.addEventListener('click', () => {
  activeProfitLossFund = tab.dataset.pnlFund;
  renderBudgetProfitLoss();
}));

document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('cancel-modal').addEventListener('click', closeModal);
previewExport.addEventListener('click', () => openFormModal('export'));
modalBackdrop.addEventListener('click', event => { if (event.target === modalBackdrop) closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });

fileInput.addEventListener('change', () => {
  const file = fileInput.files && fileInput.files[0];
  if (!file) return;
  filePreview.innerHTML = `<span>▤ &nbsp;${escapeHtml(file.name)}</span><span>${formatSize(file.size)}</span>`;
  filePreview.classList.remove('hidden');
  continueImport.disabled = false;
});

['dragenter', 'dragover'].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault();
  dropZone.classList.add('dragover');
}));
['dragleave', 'drop'].forEach(type => dropZone.addEventListener(type, event => {
  event.preventDefault();
  dropZone.classList.remove('dragover');
}));
dropZone.addEventListener('drop', event => {
  const file = event.dataTransfer.files && event.dataTransfer.files[0];
  if (!file) return;
  const transfer = new DataTransfer();
  transfer.items.add(file);
  fileInput.files = transfer.files;
  fileInput.dispatchEvent(new Event('change'));
});

continueImport.addEventListener('click', () => {
  if (continueImport.disabled) return;
  if (modalAction === 'view-report') {
    closeModal();
    return;
  }
  if (modalAction !== 'import') {
    const invalid = [...modalFields.querySelectorAll('input[required]')].find(input => !input.value.trim());
    if (invalid) {
      invalid.focus();
      invalid.reportValidity();
      return;
    }
    if (modalAction === 'new-budget') {
      const year = modalFields.querySelector('[name="year"]').value.trim();
      const copySource = modalFields.querySelector('[name="copy"]').value;
      closeModal();
      openBudgetWorkspace(year, copySource);
      return;
    }
    const messages = {
      'new-budget': 'Budget form preview complete. Saving will be connected in the backend phase.',
      'new-transaction': 'Transaction form preview complete. Saving will be connected in the backend phase.',
      'new-account': 'Account form preview complete. Saving will be connected in the backend phase.',
      'new-asset': 'Maintenance form preview complete. Saving will be connected in the backend phase.',
      'new-unit': 'Unit form preview complete. Saving will be connected in the backend phase.',
      'edit-unit': 'Unit edit preview complete. Saving will be connected in the backend phase.',
      'export': 'Your export will be prepared when report generation is connected.'
    };
    closeModal();
    toastMessage(messages[modalAction] || 'Saved in this prototype.');
    return;
  }
  const file = fileInput.files && fileInput.files[0];
  closeModal();
  toastMessage(`${file ? file.name : 'File'} selected. Import processing comes in the backend phase.`);
});

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function ownerForUnit(unitCode) {
  const owners = {
    'Unit 01': 'Alexandra Mokoena', 'Unit 02': 'Daniel Jacobs',
    'Unit 03': 'Thandiwe Nkosi', 'Unit 04': 'Maplewood Holdings (Pty) Ltd',
    'Unit 05': 'Fatima Khan', 'Unit 06': 'Michael van der Merwe',
    'Unit 07': 'Sarah Pillay', 'Unit 08': 'Robert Dlamini'
  };
  return owners[unitCode] || '';
}

function loadSchemeSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(settingsStorageKey) || '{}');
    for (const [name, value] of Object.entries(saved.fields || {})) {
      const elements = [...settingsForm.querySelectorAll(`[name="${CSS.escape(name)}"]`)];
      elements.forEach((element, index) => {
        if (element.type === 'checkbox') element.checked = Boolean(value);
        else if (Array.isArray(value)) element.value = value[index] ?? '';
        else element.value = value;
      });
    }
    const rows = settingsForm.querySelector('#trustee-rows');
    if (Array.isArray(saved.trustees)) {
      rows.innerHTML = '';
      saved.trustees.forEach(person => rows.appendChild(createTrusteeRow(person)));
      if (!saved.trustees.length) rows.appendChild(createTrusteeRow());
    }
    settingsSaveStatus.textContent = saved.savedAt ? `Saved in this browser · ${new Date(saved.savedAt).toLocaleString()}` : 'Unsaved changes';
  } catch (error) {
    settingsSaveStatus.textContent = 'Settings are available for editing';
  }
}

function createTrusteeRow(person = {}) {
  const row = document.createElement('tr');
  row.className = 'trustee-row';
  row.innerHTML = `<td><input name="trusteeName" placeholder="Full name" value="${escapeHtml(person.name || '')}"></td><td><select name="trusteeRole"><option ${person.role === 'Trustee' || !person.role ? 'selected' : ''}>Trustee</option><option ${person.role === 'Chairperson' ? 'selected' : ''}>Chairperson</option><option ${person.role === 'Treasurer' ? 'selected' : ''}>Treasurer</option><option ${person.role === 'Secretary' ? 'selected' : ''}>Secretary</option></select></td><td><input name="trusteeId" placeholder="ID / passport" value="${escapeHtml(person.id || '')}"></td><td><input name="trusteePhone" placeholder="Phone" value="${escapeHtml(person.phone || '')}"></td><td><input name="trusteeEmail" placeholder="Email" value="${escapeHtml(person.email || '')}"></td><td><button class="remove-trustee" type="button" aria-label="Remove trustee">×</button></td>`;
  return row;
}

function collectSchemeSettings() {
  const fields = {};
  [...settingsForm.elements].filter(element => element.name && !element.name.startsWith('trustee')).forEach(element => {
    fields[element.name] = element.type === 'checkbox' ? element.checked : element.value;
  });
  const trustees = [...settingsForm.querySelectorAll('.trustee-row')].map(row => ({
    name: row.querySelector('[name="trusteeName"]').value.trim(),
    role: row.querySelector('[name="trusteeRole"]').value,
    id: row.querySelector('[name="trusteeId"]').value.trim(),
    phone: row.querySelector('[name="trusteePhone"]').value.trim(),
    email: row.querySelector('[name="trusteeEmail"]').value.trim()
  })).filter(person => person.name || person.id || person.phone || person.email);
  return { fields, trustees, savedAt: new Date().toISOString() };
}

if (settingsForm) {
  loadSchemeSettings();
  updateFinancialYearDisplays();
  settingsForm.addEventListener('input', () => { settingsSaveStatus.textContent = 'Unsaved changes'; });
  settingsForm.addEventListener('change', () => { settingsSaveStatus.textContent = 'Unsaved changes'; });
  ['financialYearStart', 'financialYearEnd'].forEach(name => {
    settingsForm.elements.namedItem(name).addEventListener('input', updateFinancialYearDisplays);
    settingsForm.elements.namedItem(name).addEventListener('change', updateFinancialYearDisplays);
  });
  settingsForm.addEventListener('submit', event => {
    event.preventDefault();
    const start = settingsForm.elements.namedItem('financialYearStart').value;
    const end = settingsForm.elements.namedItem('financialYearEnd').value;
    if (start && end && end <= start) {
      settingsForm.elements.namedItem('financialYearEnd').setCustomValidity('Financial year end must be after the start date.');
      settingsForm.elements.namedItem('financialYearEnd').reportValidity();
      return;
    }
    settingsForm.elements.namedItem('financialYearEnd').setCustomValidity('');
    const data = collectSchemeSettings();
    try {
      localStorage.setItem(settingsStorageKey, JSON.stringify(data));
      settingsSaveStatus.textContent = `Saved in this browser · ${new Date(data.savedAt).toLocaleString()}`;
      toastMessage('Scheme settings saved in this browser.');
    } catch (error) {
      toastMessage('Could not save these settings in browser storage.');
    }
  });
  document.getElementById('add-trustee').addEventListener('click', () => {
    settingsForm.querySelector('#trustee-rows').appendChild(createTrusteeRow());
    settingsSaveStatus.textContent = 'Unsaved changes';
  });
  settingsForm.querySelector('#trustee-rows').addEventListener('click', event => {
    if (!event.target.closest('.remove-trustee')) return;
    const rows = settingsForm.querySelectorAll('.trustee-row');
    if (rows.length <= 1) {
      toastMessage('Keep at least one trustee row in the register.');
      return;
    }
    event.target.closest('.trustee-row').remove();
    settingsSaveStatus.textContent = 'Unsaved changes';
  });
  const resetSettings = () => {
    if (localStorage.getItem(settingsStorageKey)) {
      loadSchemeSettings();
    } else {
      settingsForm.reset();
      const rows = settingsForm.querySelector('#trustee-rows');
      rows.innerHTML = '';
      rows.appendChild(createTrusteeRow());
      rows.appendChild(createTrusteeRow());
      settingsSaveStatus.textContent = 'Unsaved changes';
    }
    updateFinancialYearDisplays();
    toastMessage('Unsaved changes discarded.');
  };
  document.getElementById('reset-settings').addEventListener('click', resetSettings);
  document.getElementById('reset-settings-bottom').addEventListener('click', resetSettings);
}

const sampleUnitDetails = {
  'Unit 01': { occupancy: 'owner', phone: '082 555 0101', email: 'alex.mokoena@example.com', tenant: '', tenantPhone: '', tenantEmail: '', pq: '2.0840', adminLevy: '1792.24', reserveLevy: '430.69', levy: '2222.93', share: '2.0840', eua: 'Parking P01' },
  'Unit 02': { occupancy: 'tenant', phone: '082 555 0102', email: 'd.jacobs@example.com', tenant: 'Priya Nair', tenantPhone: '082 555 0122', tenantEmail: 'priya.nair@example.com', pq: '1.9680', adminLevy: '1692.48', reserveLevy: '406.72', levy: '2099.20', share: '1.9680', eua: 'Parking P02, Store S02' },
  'Unit 03': { occupancy: 'owner', phone: '082 555 0103', email: 't.nkosi@example.com', tenant: '', tenantPhone: '', tenantEmail: '', pq: '2.1460', adminLevy: '1845.56', reserveLevy: '443.55', levy: '2289.11', share: '2.1460', eua: 'Parking P03' },
  'Unit 04': { occupancy: 'tenant', phone: '011 555 0104', email: 'accounts@maplewood.co.za', tenant: 'James Khumalo', tenantPhone: '082 555 0144', tenantEmail: 'j.khumalo@example.com', pq: '2.0120', adminLevy: '1730.32', reserveLevy: '415.81', levy: '2146.13', share: '2.0120', eua: 'Parking P04, Garden G04' },
  'Unit 05': { occupancy: 'owner', phone: '082 555 0105', email: 'fatima.khan@example.com', tenant: '', tenantPhone: '', tenantEmail: '', pq: '2.2050', adminLevy: '1896.30', reserveLevy: '455.83', levy: '2352.13', share: '2.2050', eua: 'Parking P05' },
  'Unit 06': { occupancy: 'tenant', phone: '082 555 0106', email: 'michael.vdm@example.com', tenant: 'Lerato Molefe', tenantPhone: '082 555 0166', tenantEmail: '', pq: '1.9240', adminLevy: '1654.64', reserveLevy: '397.63', levy: '2052.27', share: '1.9240', eua: 'Parking P06' },
  'Unit 07': { occupancy: 'owner', phone: '082 555 0107', email: 's.pillay@example.com', tenant: '', tenantPhone: '', tenantEmail: '', pq: '2.0710', adminLevy: '1781.06', reserveLevy: '428.01', levy: '2209.07', share: '2.0710', eua: 'Parking P07' },
  'Unit 08': { occupancy: 'owner', phone: '082 555 0108', email: 'r.dlamini@example.com', tenant: '', tenantPhone: '', tenantEmail: '', pq: '2.1080', adminLevy: '1812.88', reserveLevy: '435.49', levy: '2248.37', share: '2.1080', eua: 'Parking P08' }
};

function unitValue(unitCode, key) {
  return (sampleUnitDetails[unitCode] || {})[key] || '';
}

function occupancyForUnit(unitCode) { return unitValue(unitCode, 'occupancy') || 'owner'; }
function phoneForUnit(unitCode) { return unitValue(unitCode, 'phone'); }
function emailForUnit(unitCode) { return unitValue(unitCode, 'email'); }
function ownerIdForUnit(unitCode) { return unitValue(unitCode, 'ownerId'); }
function ownerAddressForUnit(unitCode) { return unitValue(unitCode, 'ownerAddress'); }
function tenantForUnit(unitCode) { return unitValue(unitCode, 'tenant'); }
function tenantPhoneForUnit(unitCode) { return unitValue(unitCode, 'tenantPhone'); }
function tenantEmailForUnit(unitCode) { return unitValue(unitCode, 'tenantEmail'); }
function tenantIdForUnit(unitCode) { return unitValue(unitCode, 'tenantId'); }
function tenantAddressForUnit(unitCode) { return unitValue(unitCode, 'tenantAddress'); }
function pqForUnit(unitCode) { return unitValue(unitCode, 'pq') || '0.0000'; }
function levyForUnit(unitCode) { return unitValue(unitCode, 'levy') || '0.00'; }
function adminLevyForUnit(unitCode) { return unitValue(unitCode, 'adminLevy') || '0.00'; }
function reserveLevyForUnit(unitCode) { return unitValue(unitCode, 'reserveLevy') || '0.00'; }
function shareForUnit(unitCode) { return unitValue(unitCode, 'share') || '0.0000'; }
function euaForUnit(unitCode) { return unitValue(unitCode, 'eua'); }

selectedBudgetPeriod = document.getElementById('budget-period-select').value;
renderExistingBudgetPage();
updateDashboardPeriod(document.getElementById('dashboard-period-select').value);
applyReserveHorizon();
showPage(window.location.hash.slice(1) || 'dashboard');

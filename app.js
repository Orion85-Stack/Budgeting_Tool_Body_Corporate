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
const toast = document.getElementById('toast');
let toastTimer;
let modalAction = 'import';

const pageNames = {
  dashboard: 'Overview', budgets: 'Budgets', transactions: 'Transactions',
  accounts: 'Chart of accounts', maintenance: 'Reserve planner',
  reports: 'Reports & exports', imports: 'Data imports'
};

function showPage(page) {
  if (!pageNames[page]) return;
  views.forEach(view => view.classList.toggle('active', view.id === `page-${page}`));
  navLinks.forEach(link => link.classList.toggle('active', link.dataset.page === page));
  crumb.textContent = pageNames[page];
  sidebar.classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toastMessage(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
}

function openImportModal() {
  modalAction = 'import';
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

function openFormModal(action) {
  modalAction = action;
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
document.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => {
  const action = button.dataset.action;
  if (action === 'import') {
    openImportModal();
    return;
  }
  if (['new-budget', 'new-transaction', 'new-account', 'new-asset', 'export'].includes(action)) {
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
  const title = document.querySelector('.budget-table')?.closest('.panel')?.querySelector('h2');
  if (title) title.textContent = tab.dataset.tab === 'reserve-budget' ? 'Reserve fund budget' : 'Administrative fund budget';
  if (tab.dataset.tab === 'reserve-budget') {
    toastMessage('Reserve fund schedule selected. Sample figures shown for this draft.');
  }
}));

document.getElementById('menu-toggle').addEventListener('click', () => sidebar.classList.toggle('open'));
document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('cancel-modal').addEventListener('click', closeModal);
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
  if (modalAction !== 'import') {
    const invalid = [...modalFields.querySelectorAll('input[required]')].find(input => !input.value.trim());
    if (invalid) {
      invalid.focus();
      invalid.reportValidity();
      return;
    }
    const messages = {
      'new-budget': 'Budget draft created in this prototype.',
      'new-transaction': 'Transaction recorded in this prototype.',
      'new-account': 'Account added in this prototype.',
      'new-asset': 'Maintenance item added in this prototype.',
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

showPage(window.location.hash.slice(1) || 'dashboard');

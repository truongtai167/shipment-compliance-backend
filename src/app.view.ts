export function getHtmlView(): string {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Logistics Automation - Testing Dashboard</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  <style>
    :root {
      --bg-main: #eef2f7;
      --bg-card: #ffffff;
      --bg-hover: #e2e8f0;
      --bg-subtle: #f8fafc;
      --primary: #1e4976;
      --primary-hover: #163a5f;
      --accent: #e8760a;
      --accent-hover: #c96209;
      --text-main: #1e293b;
      --text-muted: #64748b;
      --border: #cbd5e1;
      --status-pending: #d97706;
      --status-validated: #059669;
      --status-failed: #dc2626;
      --status-warnings: #c026d3;
      --shadow-glow: rgba(30, 73, 118, 0.12);
      --shadow-card: 0 1px 3px rgba(15, 23, 42, 0.08), 0 4px 12px rgba(15, 23, 42, 0.04);
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Outfit', sans-serif;
      background-color: var(--bg-main);
      color: var(--text-main);
      line-height: 1.5;
      overflow-x: hidden;
    }

    header {
      background: linear-gradient(135deg, #1e4976 0%, #2563a8 100%);
      padding: 1.5rem 2rem;
      border-bottom: 3px solid var(--accent);
      box-shadow: 0 2px 12px rgba(30, 73, 118, 0.2);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    header h1 {
      font-size: 1.5rem;
      font-weight: 700;
      color: #ffffff;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    header h1 svg {
      color: var(--accent);
    }

    .container {
      display: grid;
      grid-template-columns: 320px 1fr;
      min-height: calc(100vh - 80px);
    }

    /* Sidebar Styles */
    .sidebar {
      background-color: var(--bg-card);
      border-right: 1px solid var(--border);
      box-shadow: 2px 0 8px rgba(15, 23, 42, 0.04);
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
      overflow-y: auto;
    }

    .section-title {
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: var(--text-muted);
      font-weight: 600;
      margin-bottom: 0.75rem;
    }

    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.75rem 1rem;
      font-family: inherit;
      font-size: 0.9rem;
      font-weight: 500;
      color: #fff;
      background-color: var(--primary);
      border: none;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      gap: 0.5rem;
      box-shadow: 0 2px 6px rgba(30, 73, 118, 0.2);
    }

    .btn:hover {
      background-color: var(--primary-hover);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(30, 73, 118, 0.25);
    }

    .btn-secondary {
      background-color: var(--bg-subtle);
      border: 1px solid var(--border);
      color: var(--text-main);
      box-shadow: none;
    }

    .btn-secondary:hover {
      background-color: var(--bg-hover);
      border-color: var(--primary);
      color: var(--primary);
      box-shadow: none;
    }

    .btn-accent {
      background-color: var(--accent);
      box-shadow: 0 2px 6px rgba(232, 118, 10, 0.25);
    }

    .btn-accent:hover {
      background-color: var(--accent-hover);
      box-shadow: 0 4px 12px rgba(232, 118, 10, 0.35);
    }

    .sidebar-actions {
      display: flex;
      gap: 0.5rem;
    }

    .sidebar-actions .btn {
      flex: 1;
      padding: 0.65rem 0.75rem;
      font-size: 0.85rem;
    }

    .shipment-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .shipment-card {
      background-color: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 1rem;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .shipment-card:hover {
      border-color: var(--primary);
      transform: translateX(4px);
      box-shadow: var(--shadow-card);
    }

    .shipment-card.active {
      border-color: var(--primary);
      background-color: rgba(30, 73, 118, 0.06);
      border-left: 3px solid var(--accent);
      box-shadow: var(--shadow-card);
    }

    .shipment-card .ref {
      font-weight: 600;
      font-size: 0.95rem;
      word-break: break-all;
    }

    .shipment-card .meta {
      font-size: 0.8rem;
      color: var(--text-muted);
      display: flex;
      justify-content: space-between;
    }

    .badge {
      display: inline-block;
      padding: 0.25rem 0.5rem;
      font-size: 0.75rem;
      font-weight: 600;
      border-radius: 4px;
      text-transform: uppercase;
    }

    .badge-pending { background-color: rgba(217, 119, 6, 0.12); color: var(--status-pending); }
    .badge-validated { background-color: rgba(5, 150, 105, 0.12); color: var(--status-validated); }
    .badge-failed { background-color: rgba(220, 38, 38, 0.12); color: var(--status-failed); }
    .badge-warnings { background-color: rgba(192, 38, 211, 0.12); color: var(--status-warnings); }

    /* Main Dashboard Area */
    .dashboard {
      padding: 2rem;
      display: flex;
      flex-direction: column;
      gap: 2rem;
      overflow-y: auto;
      background-color: var(--bg-main);
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 60vh;
      color: var(--text-muted);
      gap: 1rem;
      text-align: center;
    }

    .empty-state svg {
      width: 64px;
      height: 64px;
      stroke: var(--text-muted);
      opacity: 0.5;
    }

    .hero-section {
      background: linear-gradient(135deg, rgba(30, 73, 118, 0.04) 0%, rgba(232, 118, 10, 0.04) 100%), var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: var(--shadow-card);
    }

    .hero-info h2 {
      font-size: 1.8rem;
      margin-bottom: 0.5rem;
    }

    .hero-info p {
      color: var(--text-muted);
      font-size: 1rem;
    }

    .action-row {
      display: flex;
      gap: 1rem;
      margin-top: 1rem;
    }

    /* Tabs Panel */
    .tabs-container {
      display: flex;
      flex-direction: column;
      background-color: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
      box-shadow: var(--shadow-card);
    }

    .tabs-header {
      display: flex;
      border-bottom: 1px solid var(--border);
      background-color: var(--bg-subtle);
    }

    .tab-btn {
      padding: 1rem 1.5rem;
      font-family: inherit;
      font-size: 0.95rem;
      font-weight: 500;
      color: var(--text-muted);
      background: none;
      border: none;
      border-bottom: 2px solid transparent;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .tab-btn:hover {
      color: var(--primary);
      background-color: rgba(30, 73, 118, 0.04);
    }

    .tab-btn.active {
      color: var(--primary);
      border-bottom-color: var(--accent);
      background-color: var(--bg-card);
      font-weight: 600;
    }

    .tab-content {
      padding: 2rem;
      display: none;
    }

    .tab-content.active {
      display: block;
    }

    /* Grid Layout for Shipment Info */
    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 1.5rem;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      background-color: var(--bg-subtle);
      padding: 1rem;
      border: 1px solid var(--border);
      border-radius: 8px;
    }

    .info-label {
      font-size: 0.8rem;
      text-transform: uppercase;
      color: var(--text-muted);
      font-weight: 500;
    }

    .info-value {
      font-weight: 600;
      font-size: 1.05rem;
      color: var(--text-main);
    }

    .info-value-empty {
      color: var(--text-muted);
      font-style: italic;
      font-weight: 400;
    }

    .info-item.editable {
      cursor: pointer;
      transition: border-color 0.2s, box-shadow 0.2s;
    }

    .info-item.editable:hover:not(.editing) {
      border-color: var(--primary);
      box-shadow: var(--shadow-card);
    }

    .info-item.editable:hover:not(.editing) .info-value::after {
      content: ' ✎';
      font-size: 0.85rem;
      color: var(--text-muted);
      font-weight: 400;
    }

    .info-item.editing {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(232, 118, 10, 0.12);
      cursor: default;
    }

    .info-edit-input,
    .info-edit-input select {
      width: 100%;
      font-family: inherit;
      font-size: 0.95rem;
      font-weight: 500;
      padding: 0.5rem 0.65rem;
      border: 1px solid var(--border);
      border-radius: 6px;
      background: var(--bg-card);
      color: var(--text-main);
      outline: none;
    }

    .info-edit-input:focus,
    .info-edit-input select:focus {
      border-color: var(--primary);
    }

    .info-edit-actions {
      display: flex;
      gap: 0.5rem;
      margin-top: 0.5rem;
    }

    .info-edit-actions .btn {
      padding: 0.4rem 0.75rem;
      font-size: 0.8rem;
    }

    /* Ingestion Panel */
    .ingest-container {
      display: grid;
      grid-template-columns: 1fr 350px;
      gap: 1.5rem;
    }

    .json-editor {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .json-editor textarea {
      flex: 1;
      min-height: 280px;
      font-family: monospace;
      font-size: 0.85rem;
      background-color: #f1f5f9;
      color: #0f4c75;
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 1rem;
      resize: vertical;
      outline: none;
    }

    .json-editor textarea:focus {
      border-color: var(--primary);
    }

    .presets-container {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .preset-card {
      background-color: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 0.75rem;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 0.85rem;
    }

    .preset-card:hover {
      border-color: var(--accent);
      background-color: rgba(232, 118, 10, 0.06);
    }

    .preset-title {
      font-weight: 600;
      color: var(--text-main);
      margin-bottom: 0.25rem;
    }

    .preset-desc {
      color: var(--text-muted);
      font-size: 0.75rem;
    }

    /* Readiness Report Styles */
    .readiness-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid var(--border);
      margin-bottom: 1.5rem;
    }

    .readiness-status-box {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .status-indicator {
      width: 16px;
      height: 16px;
      border-radius: 50%;
    }

    .status-indicator.red { background-color: var(--status-failed); box-shadow: 0 0 8px rgba(220, 38, 38, 0.35); }
    .status-indicator.green { background-color: var(--status-validated); box-shadow: 0 0 8px rgba(5, 150, 105, 0.35); }
    .status-indicator.orange { background-color: var(--status-pending); box-shadow: 0 0 8px rgba(217, 119, 6, 0.35); }

    .report-card-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .report-card {
      background-color: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 1.5rem;
    }

    .report-card h3 {
      font-size: 1.1rem;
      margin-bottom: 1rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .report-card.blockers h3 { color: var(--status-failed); }
    .report-card.warnings h3 { color: var(--status-pending); }

    .bullet-list {
      list-style-type: none;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .bullet-list li {
      position: relative;
      padding-left: 1.25rem;
      font-size: 0.9rem;
    }

    .bullet-list li::before {
      content: "•";
      position: absolute;
      left: 0;
      font-size: 1.2rem;
      line-height: 1;
    }

    .report-card.blockers li::before { color: var(--status-failed); }
    .report-card.warnings li::before { color: var(--status-pending); }

    .next-actions-card {
      background: linear-gradient(to right, rgba(30, 73, 118, 0.04), rgba(232, 118, 10, 0.04)), var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 1.5rem;
    }

    .next-actions-card h3 {
      font-size: 1.1rem;
      color: var(--primary);
      margin-bottom: 1rem;
    }

    .action-item-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .action-item {
      background-color: var(--bg-card);
      padding: 0.75rem 1rem;
      border-radius: 6px;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      border: 1px solid var(--border);
      border-left: 3px solid var(--accent);
    }

    /* Timeline Audit Log Styles */
    .timeline {
      display: flex;
      flex-direction: column;
      position: relative;
      padding-left: 2rem;
    }

    .timeline::before {
      content: "";
      position: absolute;
      left: 7px;
      top: 5px;
      bottom: 5px;
      width: 2px;
      background-color: var(--border);
    }

    .timeline-item {
      position: relative;
      margin-bottom: 2rem;
    }

    .timeline-item:last-child {
      margin-bottom: 0;
    }

    .timeline-dot {
      position: absolute;
      left: -2rem;
      top: 5px;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      background-color: var(--bg-main);
      border: 3px solid var(--primary);
      z-index: 1;
    }

    .timeline-item.validate .timeline-dot { border-color: var(--accent); }
    .timeline-item.document_ingest .timeline-dot { border-color: var(--status-pending); }

    .timeline-content {
      background-color: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 1rem 1.25rem;
    }

    .timeline-meta {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    .timeline-title {
      font-weight: 600;
      color: var(--text-main);
      font-size: 0.95rem;
    }

    .timeline-desc {
      font-size: 0.9rem;
      color: var(--text-muted);
      word-break: break-all;
    }

    /* Modal dialog for creating shipments */
    .modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(30, 41, 59, 0.45);
      backdrop-filter: blur(4px);
      display: none;
      align-items: center;
      justify-content: center;
      z-index: 100;
    }

    .modal {
      background-color: var(--bg-card);
      border: 1px solid var(--border);
      border-radius: 12px;
      width: 100%;
      max-width: 500px;
      overflow: hidden;
      box-shadow: 0 20px 25px -5px rgba(15, 23, 42, 0.15);
      animation: modalSlide 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes modalSlide {
      from { transform: translateY(20px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }

    .modal-header {
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .modal-title {
      font-weight: 600;
      font-size: 1.1rem;
    }

    .modal-close {
      background: none;
      border: none;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 1.2rem;
    }

    .modal-body {
      padding: 1.5rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-group label {
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--text-muted);
    }

    .form-group input {
      background-color: var(--bg-subtle);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 0.75rem;
      color: var(--text-main);
      font-family: inherit;
      outline: none;
    }

    .form-group input:focus {
      border-color: var(--primary);
    }

    .modal-footer {
      padding: 1.25rem 1.5rem;
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
    }

    /* Notification styles */
    .toast-container {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      z-index: 200;
    }

    .toast {
      background-color: var(--bg-card);
      box-shadow: 0 10px 15px -3px rgba(15, 23, 42, 0.12);
      border: 1px solid var(--border);
      border-left: 4px solid var(--primary);
      border-radius: 6px;
      padding: 1rem 1.5rem;
      font-size: 0.9rem;
      color: var(--text-main);
      display: flex;
      align-items: center;
      gap: 1rem;
      transform: translateX(120%);
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .toast.show {
      transform: translateX(0);
    }

    .toast.success { border-left-color: var(--status-validated); }
    .toast.error { border-left-color: var(--status-failed); }

    /* Custom Spinner */
    .spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(30, 73, 118, 0.15);
      border-top-color: var(--primary);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    .btn .spinner,
    .btn-accent .spinner {
      border-color: rgba(255, 255, 255, 0.3);
      border-top-color: #ffffff;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }
  </style>
</head>
<body>

  <header>
    <h1>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-container"><path d="M22 7.5V11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7.5M2 7.5 12 2l10 5.5M2 7.5l10 5.5 10-5.5M12 13v9"/></svg>
      Logistics Automation Dashboard
    </h1>
    <div style="font-size: 0.85rem; color: rgba(255, 255, 255, 0.85);">
      Logistics Environment
    </div>
  </header>

  <div class="container">
    <!-- Sidebar -->
    <aside class="sidebar">
      <div class="sidebar-actions">
        <button class="btn" onclick="openCreateModal()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5v14"/></svg>
          New Shipment
        </button>
        <button class="btn btn-secondary" onclick="openCsvImportView()">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>
          Import CSV
        </button>
      </div>

      <div>
        <div class="section-title">Shipments</div>
        <div id="shipmentList" class="shipment-list">
          <!-- Shipments populated here -->
          <div style="text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 2rem 0;">
            Loading shipments...
          </div>
        </div>
      </div>
    </aside>

    <!-- Main Workspace -->
    <main id="mainWorkspace" class="dashboard">
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
        </svg>
        <h3>No Shipment Selected</h3>
        <p>Choose an existing shipment from the sidebar or create a new one to begin validation and reporting.</p>
      </div>
    </main>
  </div>

  <!-- Create Shipment Modal -->
  <div id="createModal" class="modal-backdrop" onclick="closeCreateModal(event)">
    <div class="modal" onclick="event.stopPropagation()">
      <div class="modal-header">
        <h3 class="modal-title">Create New Shipment</h3>
        <button class="modal-close" onclick="closeCreateModal()">×</button>
      </div>
      <div class="modal-body">
        <div class="form-group">
          <label for="newShipmentRef">Shipment Reference (Unique ID)</label>
          <input type="text" id="newShipmentRef" placeholder="e.g. SAF-IMP-2026-0007">
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="closeCreateModal()">Cancel</button>
        <button class="btn" id="createSubmitBtn" onclick="submitCreateShipment()">Create</button>
      </div>
    </div>
  </div>

  <div id="toastContainer" class="toast-container"></div>

  <script>
    let selectedShipmentId = null;
    let activeTab = 'summary';

    // Preset seed payloads for user convenience
    const documentPresets = {
      valid: {
        exporter: "BlueRiver Trading",
        importer: "RedOcean Logistics",
        invoice_number: "INV-2026-789",
        invoice_value_usd: 125000.00,
        currency: "USD",
        goods_desc: "High-grade Microprocessors and Circuit Boards",
        hs_code: "8542.31.00",
        country_of_origin: "Vietnam",
        gross_weight_kg: 8450.50,
        net_weight_kg: 8120.00,
        packages_count: 140,
        container_num: "CSQU3054383",
        bill_of_lading: "BOL-VN-998822",
        packaging_type: "Cardboard boxes on plastic pallets",
        ispm15: true,
        arrival_date: "2026-07-20T08:00:00Z"
      },
      warningWood: {
        exporter: "Gia Lam Woodworks",
        importer: "EuroBuild NV",
        invoice_number: "INV-GL-44",
        invoice_value_usd: 14500.00,
        currency: "EUR",
        goods_desc: "Handcrafted Oak Flooring Planks",
        hs_code: "4407.91.90",
        country_of_origin: "Vietnam",
        gross_weight_kg: 24500.00,
        net_weight_kg: 24100.00,
        packages_count: 48,
        container_num: "CSQU3054383",
        bill_of_lading: "BOL-GL-11002",
        packaging_type: "Wood Crates",
        ispm15: false, // will trigger ISPM 15 warning since wood is used
        arrival_date: "2026-07-15T09:30:00Z"
      },
      errWeights: {
        exporter: "Silicon Tech",
        importer: "VinaImport Corp",
        invoice_number: "INV-ST-111",
        invoice_value_usd: 84000.00,
        currency: "USD",
        goods_desc: "Lithium Batteries and Enclosures",
        hs_code: "8507.60.00",
        country_of_origin: "South Korea",
        gross_weight_kg: 4200.00,
        net_weight_kg: 4800.00, // NET > GROSS, will trigger CRITICAL
        packages_count: 50,
        container_num: "INVAL-CONTAINER-12", // invalid container format
        bill_of_lading: "BOL-ST-338",
        packaging_type: "Steel Drums",
        ispm15: null,
        arrival_date: "2026-07-22T08:00:00Z"
      },
      missingRequired: {
        exporter: "", // missing required field
        importer: "FastLogistics",
        invoice_value_usd: -500, // negative value, suspicious!
        currency: "USD",
        goods_desc: "Raw Cotton",
        hs_code: "5201.00", // invalid HS code format (too short/needs format validation check)
        country_of_origin: "India",
        gross_weight_kg: 15000,
        net_weight_kg: 14800,
        packages_count: null, // missing required
        container_num: "",
        bill_of_lading: "", // missing bill of lading
        packaging_type: "Bales",
        ispm15: null,
        arrival_date: "2026-05-15T00:00:00Z" // older than 30 days, too old!
      }
    };

    // Load shipments on page boot
    document.addEventListener('DOMContentLoaded', () => {
      loadShipments();
    });

    function showToast(message, type = 'success') {
      const container = document.getElementById('toastContainer');
      const toast = document.createElement('div');
      toast.className = \`toast \${type}\`;
      toast.innerText = message;
      container.appendChild(toast);
      
      // trigger reflow
      toast.offsetHeight;
      toast.classList.add('show');

      setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
      }, 3000);
    }

    async function loadShipments(selectId = null) {
      try {
        const res = await fetch('/shipments');
        if (!res.ok) throw new Error('Failed to load shipments');
        const shipments = await res.json();
        
        const listDiv = document.getElementById('shipmentList');
        if (shipments.length === 0) {
          listDiv.innerHTML = '<div style="text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 2rem 0;">No shipments found.</div>';
          return;
        }

        listDiv.innerHTML = '';
        shipments.forEach(ship => {
          const card = document.createElement('div');
          card.className = \`shipment-card \${selectedShipmentId === ship.id ? 'active' : ''}\`;
          card.onclick = () => selectShipment(ship.id);

          let badgeClass = 'badge-pending';
          if (ship.current_status === 'VALIDATED') badgeClass = 'badge-validated';
          else if (ship.current_status === 'FAILED_VALIDATION') badgeClass = 'badge-failed';
          else if (ship.current_status === 'VALIDATED_WITH_WARNINGS') badgeClass = 'badge-warnings';

          card.innerHTML = \`
            <div class="ref">\${ship.shipment_reference}</div>
            <div class="meta">
              <span>Exporter: \${ship.exporter || 'Unset'}</span>
              <span class="badge \${badgeClass}">\${ship.current_status}</span>
            </div>
          \`;
          listDiv.appendChild(card);
        });

        if (selectId) {
          selectShipment(selectId);
        } else if (selectedShipmentId) {
          // re-render details
          const activeCard = Array.from(listDiv.children).find(c => c.innerHTML.includes(\`id="\${selectedShipmentId}"\`));
          if (activeCard) activeCard.classList.add('active');
        }
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    // Modal Control
    function openCreateModal() {
      document.getElementById('newShipmentRef').value = '';
      document.getElementById('createModal').style.display = 'flex';
    }

    function closeCreateModal(event = null) {
      if (!event || event.target === document.getElementById('createModal') || event.target.className === 'modal-close') {
        document.getElementById('createModal').style.display = 'none';
      }
    }

    async function submitCreateShipment() {
      const refInput = document.getElementById('newShipmentRef');
      const refVal = refInput.value.trim();
      if (!refVal) {
        showToast('Please enter a shipment reference', 'error');
        return;
      }

      const submitBtn = document.getElementById('createSubmitBtn');
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<div class="spinner"></div>';

      try {
        const res = await fetch('/shipments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ shipment_reference: refVal })
        });
        if (!res.ok) {
          const errRes = await res.json();
          throw new Error(errRes.message || 'Failed to create shipment');
        }
        const newShip = await res.json();
        showToast('Shipment created successfully');
        closeCreateModal();
        loadShipments(newShip.id);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = 'Create';
      }
    }

    function getCsvImportHtml() {
      return \`
        <div class="hero-section">
          <div class="hero-info">
            <h2>CSV Bulk Import</h2>
            <p style="color: var(--text-muted); font-size: 0.9rem;">Upload a CSV file to create or update multiple shipments at once.</p>
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:1.5rem; align-items:start;">

          <!-- Drop zone -->
          <div id="csvDropZone" ondragover="onCsvDragOver(event)" ondragleave="onCsvDragLeave(event)" ondrop="onCsvDrop(event)"
            style="background:var(--bg-subtle); border:2px dashed var(--border); border-radius:12px; padding:3rem 2rem; display:flex; flex-direction:column; align-items:center; gap:1.25rem; text-align:center; transition:border-color 0.2s, background 0.2s; cursor:pointer;"
            onclick="document.getElementById('csvFileInput').click()">
            <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>
            <div>
              <div style="font-size:1rem; font-weight:600; margin-bottom:0.25rem;">Drag & drop or select a CSV file</div>
              <div style="font-size:0.82rem; color:var(--text-muted);">Only .csv files are accepted</div>
            </div>
            <input type="file" id="csvFileInput" accept=".csv" style="display:none;" onchange="handleCsvFileChange(event)">
            <button class="btn" style="pointer-events:none;" id="btnCsvUpload">&#128228; Choose File</button>
            <div id="csvUploadStatus" style="display:none; font-size:0.88rem; font-weight:500;"></div>
          </div>

          <!-- Instructions + download -->
          <div style="display:flex; flex-direction:column; gap:1.25rem;">
            <div class="section-title">Import Instructions</div>
            <ol style="font-size:0.9rem; color:var(--text-muted); padding-left:1.25rem; line-height:1.8;">
              <li>Download the sample CSV template below</li>
              <li>Open with Excel or Google Sheets and fill in your shipment data</li>
              <li>Save the file in <strong>.csv</strong> format</li>
              <li>Upload the file using the drop zone on the left</li>
            </ol>
            <a href="/shipments/download-template" download="shipment_template.csv"
              style="display:inline-flex; align-items:center; gap:0.5rem; padding:0.6rem 1.2rem; background:rgba(30,73,118,0.08); border:1px solid rgba(30,73,118,0.25); border-radius:8px; color:var(--primary); font-size:0.9rem; font-weight:600; text-decoration:none; transition:background 0.2s;"
              onmouseover="this.style.background='rgba(30,73,118,0.14)'" onmouseout="this.style.background='rgba(30,73,118,0.08)'">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
              Download CSV Template
            </a>
            <div style="font-size:0.78rem; color:var(--text-muted); background:var(--bg-subtle); border:1px solid var(--border); border-radius:8px; padding:0.85rem;">
              <strong style="color:var(--text-main);">Required Columns:</strong><br>
              <code style="display:block; margin-top:0.4rem; font-family:monospace; line-height:1.6; color:var(--text-muted); word-break:break-all;">shipment_reference, exporter, importer,<br>invoice_value, currency, goods_description,<br>hs_code, gross_weight, net_weight,<br>container_number, arrival_date</code>
            </div>
          </div>

        </div>
      \`;
    }

    function openCsvImportView() {
      selectedShipmentId = null;
      activeTab = 'summary';
      loadShipments();
      document.getElementById('mainWorkspace').innerHTML = getCsvImportHtml();
    }

    // Tab control
    function switchTab(tabId) {
      activeTab = tabId;
      document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('onclick').includes(tabId));
      });
      document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.toggle('active', content.id === \`tab-\${tabId}\`);
      });
      if (selectedShipmentId) {
        if (tabId === 'report') renderReadinessReport();
        if (tabId === 'audit') renderAuditLog();
      }
    }

    // Load Shipment Details
    async function selectShipment(id) {
      selectedShipmentId = id;
      
      // Update sidebar active highlights
      const cards = document.querySelectorAll('.shipment-card');
      loadShipments(); // refresh sidebar list with status

      // Show Details Container
      const main = document.getElementById('mainWorkspace');
      main.innerHTML = \`
        <div style="text-align: center; padding: 5rem 0;"><div class="spinner" style="width:36px; height:36px; border-width:3px; margin: 0 auto;"></div></div>
      \`;

      try {
        const res = await fetch(\`/shipments/\${id}\`);
        if (!res.ok) throw new Error('Failed to load shipment details');
        const ship = await res.json();

        main.innerHTML = \`
          <div class="hero-section">
            <div class="hero-info">
              <h2>\${ship.shipment_reference}</h2>
              <p>Current Status: <span class="badge" id="heroBadge">\${ship.current_status}</span></p>
            </div>
            <div class="action-row">
              <button class="btn btn-accent" id="btnValidate" onclick="runValidation()">
                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                Validate Shipment
              </button>
            </div>
          </div>

          <div class="tabs-container">
            <div class="tabs-header">
              <button class="tab-btn active" onclick="switchTab('summary')">Shipment Details</button>
              <button class="tab-btn" onclick="switchTab('ingest')">Ingest Mock Document</button>
              <button class="tab-btn" onclick="switchTab('report')">Readiness Report</button>
              <button class="tab-btn" onclick="switchTab('audit')">Audit Logs</button>
            </div>

            <!-- Tab: Details -->
            <div id="tab-summary" class="tab-content active">
              <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:1.25rem;">Click any field to edit, then press <strong>Save</strong>.</p>
              <div class="info-grid" id="shipmentDetailsGrid">
                \${renderShipmentDetailsGrid(ship)}
              </div>
              <div id="aiSuggestionContainer" style="margin-top: 2.2rem; padding: 1.5rem; background: linear-gradient(135deg, rgba(30, 73, 118, 0.05) 0%, rgba(232, 118, 10, 0.05) 100%); border: 1px solid var(--border); border-left: 3px solid var(--accent); border-radius: 8px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1rem;">
                  <h3 style="font-size:1.05rem; display:flex; align-items:center; gap:0.5rem; color:var(--primary); margin:0;">
                    <svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
                    AI HS Code Assistant
                  </h3>
                  <button class="btn btn-secondary" style="padding:0.4rem 0.8rem; font-size:0.8rem;" onclick="getAiHsCodeSuggestion()">⚡ Run AI Assistant</button>
                </div>
                <div id="aiSuggestionResult">
                  <p style="font-size:0.9rem; color:var(--text-muted); font-style:italic;">Click "Run AI Assistant" to analyze the current goods description and suggest an optimal HS classification code.</p>
                </div>
              </div>
            </div>

            <!-- Tab: Ingest -->
            <div id="tab-ingest" class="tab-content">
              <div class="ingest-container">
                <div class="json-editor">
                  <div class="section-title">Mock Document JSON</div>
                  <textarea id="jsonPayload" placeholder="Paste document payload here...">{\\n  "exporter": "BlueRiver Trading"\\n}</textarea>
                  <button class="btn btn-accent" id="btnIngest" onclick="ingestJsonDocument()">Ingest Document</button>
                </div>
                <div class="presets-container">
                  <div class="section-title">Presets</div>
                  <div class="preset-card" onclick="loadPreset('valid')">
                    <div class="preset-title">Valid Shipment</div>
                    <div class="preset-desc">Fully compliant cargo metadata with all requirements met.</div>
                  </div>
                  <div class="preset-card" onclick="loadPreset('warningWood')">
                    <div class="preset-title">Wood Packaging Warnings</div>
                    <div class="preset-desc">Features wood pallets but ISPM 15 certificate is missing.</div>
                  </div>
                  <div class="preset-card" onclick="loadPreset('errWeights')">
                    <div class="preset-title">Gross/Net Weight Error</div>
                    <div class="preset-desc">Faulty data: Net Weight > Gross Weight, plus bad Container ISO format.</div>
                  </div>
                  <div class="preset-card" onclick="loadPreset('missingRequired')">
                    <div class="preset-title">Missing Required Fields</div>
                    <div class="preset-desc">Blank exporter, bad invoice value, old arrival date.</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tab: Readiness Report -->
            <div id="tab-report" class="tab-content">
              <div id="reportLoader" style="text-align: center; padding: 2rem 0;"><div class="spinner" style="margin:0 auto;"></div></div>
              <div id="reportContent" style="display: none;">
                <!-- Filled dynamically -->
              </div>
            </div>

            <!-- Tab: Audit Logs -->
            <div id="tab-audit" class="tab-content">
              <div id="auditLoader" style="text-align: center; padding: 2rem 0;"><div class="spinner" style="margin:0 auto;"></div></div>
              <div id="auditTimeline" class="timeline" style="display: none;">
                <!-- Filled dynamically -->
              </div>
            </div>
          </div>
        \`;

        // Update Hero Badge Styling
        const badge = document.getElementById('heroBadge');
        if (ship.current_status === 'VALIDATED') badge.className = 'badge badge-validated';
        else if (ship.current_status === 'FAILED_VALIDATION') badge.className = 'badge badge-failed';
        else if (ship.current_status === 'VALIDATED_WITH_WARNINGS') badge.className = 'badge badge-warnings';
        else badge.className = 'badge badge-pending';

        // Load Preset default payload
        loadPreset('valid');

        // Make sure active tab stays active
        switchTab(activeTab);

      } catch (err) {
        main.innerHTML = \`<div class="empty-state"><h3 style="color:var(--status-failed);">Error</h3><p>\${err.message}</p></div>\`;
      }
    }

    function renderValue(val) {
      if (val === null || val === undefined || val === '') {
        return '<span class="info-value-empty">Unset</span>';
      }
      return val;
    }

    const shipmentDetailFields = [
      { label: 'Exporter', field: 'exporter', type: 'text' },
      { label: 'Importer', field: 'importer', type: 'text' },
      { label: 'Invoice Number', field: 'invoice_number', type: 'text' },
      { label: 'Invoice Value', field: 'invoice_value', type: 'number' },
      { label: 'Currency', field: 'currency', type: 'text' },
      { label: 'Goods Description', field: 'goods_description', type: 'text' },
      { label: 'HS Code', field: 'hs_code', type: 'text' },
      { label: 'Country of Origin', field: 'country_of_origin', type: 'text' },
      { label: 'Gross Weight (kg)', field: 'gross_weight', type: 'number' },
      { label: 'Net Weight (kg)', field: 'net_weight', type: 'number' },
      { label: 'Packages Count', field: 'number_of_packages', type: 'number' },
      { label: 'Container Number', field: 'container_number', type: 'text' },
      { label: 'Bill of Lading', field: 'bill_of_lading_number', type: 'text' },
      { label: 'Packaging Type', field: 'packaging_type', type: 'text' },
      { label: 'ISPM15 Certified', field: 'ispm15_certified', type: 'boolean' },
      { label: 'Arrival Date', field: 'arrival_date', type: 'date' },
    ];

    let editingInfoItem = null;

    function escapeHtml(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function getFieldRawValue(ship, field, type) {
      if (field === 'ispm15_certified') {
        if (ship.ispm15_certified === true) return 'true';
        if (ship.ispm15_certified === false) return 'false';
        return '';
      }
      if (type === 'date' && ship.arrival_date) {
        return new Date(ship.arrival_date).toISOString().split('T')[0];
      }
      const val = ship[field];
      if (val === null || val === undefined) return '';
      return String(val);
    }

    function getFieldDisplayHtml(ship, field, type) {
      if (field === 'ispm15_certified') {
        if (ship.ispm15_certified === true) return 'Yes';
        if (ship.ispm15_certified === false) return 'No';
        return '<span class="info-value-empty">Unset</span>';
      }
      if (type === 'date' && ship.arrival_date) {
        return escapeHtml(new Date(ship.arrival_date).toLocaleDateString());
      }
      const val = ship[field];
      if (val === null || val === undefined || val === '') {
        return '<span class="info-value-empty">Unset</span>';
      }
      return escapeHtml(val);
    }

    function renderEditInput(field, type, rawValue) {
      if (type === 'boolean') {
        return \`
          <select class="info-edit-input" id="infoEditInput">
            <option value="" \${rawValue === '' ? 'selected' : ''}>Unset</option>
            <option value="true" \${rawValue === 'true' ? 'selected' : ''}>Yes</option>
            <option value="false" \${rawValue === 'false' ? 'selected' : ''}>No</option>
          </select>
        \`;
      }
      const inputType = type === 'number' ? 'number' : (type === 'date' ? 'date' : 'text');
      const step = type === 'number'
        ? (field === 'number_of_packages' ? '1' : '0.001')
        : '';
      return \`<input class="info-edit-input" id="infoEditInput" type="\${inputType}" value="\${escapeHtml(rawValue)}"\${step ? \` step="\${step}"\` : ''} onkeydown="if(event.key==='Enter') saveInfoField('\${field}')">\`;
    }

    function renderShipmentDetailsGrid(ship) {
      return shipmentDetailFields.map(({ label, field, type }) => {
        const rawValue = getFieldRawValue(ship, field, type);
        const displayHtml = getFieldDisplayHtml(ship, field, type);
        return \`
          <div class="info-item editable" data-field="\${field}" data-type="\${type}" data-raw="\${escapeHtml(rawValue)}" onclick="openInfoEdit(this, event)">
            <span class="info-label">\${label}</span>
            <span class="info-value">\${displayHtml}</span>
            <div class="info-edit-form" style="display:none;" onclick="event.stopPropagation()">
              \${renderEditInput(field, type, rawValue)}
              <div class="info-edit-actions">
                <button class="btn btn-accent" onclick="saveInfoField('\${field}')">Save</button>
                <button class="btn btn-secondary" onclick="cancelInfoEdit()">Cancel</button>
              </div>
            </div>
          </div>
        \`;
      }).join('');
    }

    function closeInfoEdit() {
      if (!editingInfoItem) return;
      editingInfoItem.classList.remove('editing');
      const valueEl = editingInfoItem.querySelector('.info-value');
      const formEl = editingInfoItem.querySelector('.info-edit-form');
      if (valueEl) valueEl.style.display = '';
      if (formEl) formEl.style.display = 'none';
      editingInfoItem = null;
    }

    function openInfoEdit(itemEl, event) {
      if (event.target.closest('.info-edit-form')) return;
      if (itemEl.classList.contains('editing')) return;
      closeInfoEdit();
      editingInfoItem = itemEl;
      itemEl.classList.add('editing');
      itemEl.querySelector('.info-value').style.display = 'none';
      const formEl = itemEl.querySelector('.info-edit-form');
      formEl.style.display = 'block';
      const input = formEl.querySelector('#infoEditInput');
      if (input) input.focus();
    }

    function cancelInfoEdit() {
      closeInfoEdit();
    }

    function parseInfoFieldValue(field, type, rawInput) {
      const trimmed = typeof rawInput === 'string' ? rawInput.trim() : rawInput;
      if (type === 'boolean') {
        if (trimmed === 'true') return true;
        if (trimmed === 'false') return false;
        return null;
      }
      if (type === 'number') {
        if (trimmed === '') return null;
        const num = field === 'number_of_packages' ? parseInt(trimmed, 10) : parseFloat(trimmed);
        return Number.isNaN(num) ? null : num;
      }
      if (type === 'date') {
        if (!trimmed) return null;
        return trimmed + 'T00:00:00Z';
      }
      return trimmed === '' ? null : trimmed;
    }

    async function saveInfoField(field) {
      if (!editingInfoItem || !selectedShipmentId) return;
      const type = editingInfoItem.dataset.type;
      const input = editingInfoItem.querySelector('#infoEditInput');
      if (!input) return;

      const parsed = parseInfoFieldValue(field, type, input.value);
      const saveBtn = editingInfoItem.querySelector('.info-edit-actions .btn-accent');
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.innerHTML = '<div class="spinner"></div>';
      }

      try {
        const res = await fetch(\`/shipments/\${selectedShipmentId}/documents\`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ [field]: parsed }),
        });
        if (!res.ok) throw new Error('Failed to save field');
        showToast(\`Updated \${field.replace(/_/g, ' ')}\`);
        closeInfoEdit();
        activeTab = 'summary';
        selectShipment(selectedShipmentId);
      } catch (err) {
        showToast(err.message, 'error');
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.innerHTML = 'Save';
        }
      }
    }

    function loadPreset(key) {
      const area = document.getElementById('jsonPayload');
      if (area && documentPresets[key]) {
        area.value = JSON.stringify(documentPresets[key], null, 2);
      }
    }

    // Ingest call
    async function ingestJsonDocument() {
      const area = document.getElementById('jsonPayload');
      let payload;
      try {
        payload = JSON.parse(area.value);
      } catch (err) {
        showToast('Invalid JSON structure', 'error');
        return;
      }

      const btn = document.getElementById('btnIngest');
      btn.disabled = true;
      btn.innerHTML = '<div class="spinner"></div>';

      try {
        const res = await fetch(\`/shipments/\${selectedShipmentId}/documents\`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error('Ingestion failed');
        showToast('Document ingested successfully!');
        
        // Refresh details
        selectShipment(selectedShipmentId);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        btn.disabled = false;
        btn.innerHTML = 'Ingest Document';
      }
    }

    // Run Validation
    async function runValidation() {
      const btn = document.getElementById('btnValidate');
      btn.disabled = true;
      btn.innerHTML = '<div class="spinner"></div>';

      try {
        const res = await fetch(\`/shipments/\${selectedShipmentId}/validate\`, {
          method: 'POST'
        });
        if (!res.ok) throw new Error('Validation failed');
        const issues = await res.json();
        
        if (issues.length === 0) {
          showToast('Validation completed. Shipment is ready!', 'success');
        } else {
          showToast(\`Validation completed. Found \${issues.length} issues.\`, 'error');
        }
        
        // Switch tab to report and reload
        activeTab = 'report';
        selectShipment(selectedShipmentId);
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false;
        btn.innerHTML = 'Validate Shipment';
      }
    }

    // Render report on-the-fly
    async function renderReadinessReport() {
      const loader = document.getElementById('reportLoader');
      const content = document.getElementById('reportContent');
      loader.style.display = 'block';
      content.style.display = 'none';

      try {
        const res = await fetch(\`/shipments/\${selectedShipmentId}/readiness-report\`);
        if (!res.ok) throw new Error('Failed to retrieve readiness report');
        const r = await res.json();

        let statusIndicatorClass = 'orange';
        if (r.currentStatus === 'VALIDATED') statusIndicatorClass = 'green';
        else if (r.currentStatus === 'FAILED_VALIDATION') statusIndicatorClass = 'red';

        let blockersList = r.criticalBlockers.map(b => \`<li>\${b}</li>\`).join('');
        if (!blockersList) blockersList = '<li style="color:var(--text-muted); font-style:italic; list-style:none; padding-left:0;">None</li>';

        let warningsList = r.warnings.map(w => \`<li>\${w}</li>\`).join('');
        if (!warningsList) warningsList = '<li style="color:var(--text-muted); font-style:italic; list-style:none; padding-left:0;">None</li>';

        let actionsList = r.suggestedNextActions.map(a => \`
          <div class="action-item">
            <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7"/></svg>
            <span>\${a}</span>
          </div>
        \`).join('');

        content.innerHTML = \`
          <div class="readiness-header">
            <div class="readiness-status-box">
              <div class="status-indicator \${statusIndicatorClass}"></div>
              <div>
                <span style="font-weight:700; font-size:1.1rem;">\${r.currentStatus}</span>
                <div style="font-size:0.8rem; color:var(--text-muted);">Total Validation Issues: \${r.totalIssues}</div>
              </div>
            </div>
            <div>
              <span class="badge" style="background-color: \${r.requiresHumanReview ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)'}; color: \${r.requiresHumanReview ? 'var(--status-failed)' : 'var(--status-validated)'};">
                \${r.requiresHumanReview ? 'Human Review Required' : 'Auto Clear Pass'}
              </span>
            </div>
          </div>

          <div class="report-card-section">
            <div class="report-card blockers">
              <h3>
                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                Critical Blockers (\${r.criticalBlockers.length})
              </h3>
              <ul class="bullet-list">\${blockersList}</ul>
            </div>
            <div class="report-card warnings">
              <h3>
                <svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                Warnings & Anomalies (\${r.warnings.length})
              </h3>
              <ul class="bullet-list">\${warningsList}</ul>
            </div>
          </div>

          <div class="next-actions-card">
            <h3>Suggested Next Actions</h3>
            <div class="action-item-list">\${actionsList}</div>
          </div>
        \`;
        
        loader.style.display = 'none';
        content.style.display = 'block';
      } catch (err) {
        content.innerHTML = \`<p style="color:var(--status-failed);">\${err.message}</p>\`;
        loader.style.display = 'none';
        content.style.display = 'block';
      }
    }

    // Render audit log
    async function renderAuditLog() {
      const loader = document.getElementById('auditLoader');
      const timeline = document.getElementById('auditTimeline');
      loader.style.display = 'block';
      timeline.style.display = 'none';

      try {
        const res = await fetch(\`/shipments/\${selectedShipmentId}/audit-log\`);
        if (!res.ok) throw new Error('Failed to retrieve audit log');
        const logs = await res.json();

        if (logs.length === 0) {
          timeline.innerHTML = '<div style="color:var(--text-muted); font-style:italic;">No log history recorded.</div>';
        } else {
          timeline.innerHTML = logs.map(l => {
            let actionClass = l.action.toLowerCase();
            return \`
              <div class="timeline-item \${actionClass}">
                <div class="timeline-dot"></div>
                <div class="timeline-content">
                  <div class="timeline-meta">
                    <span class="timeline-title">\${l.action}</span>
                    <span>\${new Date(l.timestamp).toLocaleString()}</span>
                  </div>
                  <div style="font-size: 0.8rem; margin-bottom: 0.25rem;">
                    Actor: <span class="badge" style="background-color:rgba(30,73,118,0.08); text-transform:none;">\${l.actor}</span>
                  </div>
                  <div class="timeline-desc">\${l.details || 'No details provided.'}</div>
                </div>
              </div>
            \`;
          }).join('');
        }

        loader.style.display = 'none';
        timeline.style.display = 'flex';
      } catch (err) {
        timeline.innerHTML = \`<p style="color:var(--status-failed);">\${err.message}</p>\`;
        loader.style.display = 'none';
        timeline.style.display = 'block';
      }
    }

    // --- CSV Drag & Drop helpers ---
    function onCsvDragOver(e) {
      e.preventDefault();
      const zone = document.getElementById('csvDropZone');
      if (zone) { zone.style.borderColor = 'var(--accent)'; zone.style.background = 'rgba(232,118,10,0.06)'; }
    }
    function onCsvDragLeave() {
      const zone = document.getElementById('csvDropZone');
      if (zone) { zone.style.borderColor = 'var(--border)'; zone.style.background = 'var(--bg-subtle)'; }
    }
    function onCsvDrop(e) {
      e.preventDefault();
      onCsvDragLeave();
      const file = e.dataTransfer.files[0];
      if (file) processCsvFile(file);
    }
    function handleCsvFileChange(e) {
      const file = e.target.files[0];
      if (file) processCsvFile(file);
    }

    function setCsvStatus(msg, color) {
      const el = document.getElementById('csvUploadStatus');
      if (!el) return;
      el.style.display = 'block';
      el.style.color = color || 'var(--text-muted)';
      el.innerText = msg;
    }

    function processCsvFile(file) {
      if (!file.name.endsWith('.csv')) {
        showToast('Please select a .csv file', 'error');
        return;
      }
      setCsvStatus('Reading ' + file.name + '...', 'var(--text-muted)');
      const reader = new FileReader();
      reader.onload = async function(evt) {
        if (!evt.target) return;
        setCsvStatus('Uploading and processing...', 'var(--primary)');
        await sendCsvToServer(String(evt.target.result));
        const inp = document.getElementById('csvFileInput');
        if (inp) inp.value = '';
      };
      reader.readAsText(file);
    }

    async function sendCsvToServer(csvData) {
      try {
        const res = await fetch('/shipments/bulk-import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ csvData })
        });
        const result = await res.json();
        if (!res.ok) {
          const msg = Array.isArray(result.message) ? result.message.join(', ') : (result.message || 'Bulk import failed');
          throw new Error(msg);
        }
        let statusMsg = \`\u2705 Successfully imported \${result.created} shipment(s)!\`;
        if (result.skippedDuplicates && result.skippedDuplicates.length > 0) {
          statusMsg += \` (\${result.skippedDuplicates.length} duplicate(s) skipped)\`;
        }
        setCsvStatus(statusMsg, 'var(--status-validated)');
        showToast(statusMsg, 'success');
        loadShipments();
      } catch (err) {
        setCsvStatus('\u274c ' + err.message, 'var(--status-failed)');
        showToast(err.message, 'error');
      }
    }

    async function getAiHsCodeSuggestion() {
      const container = document.getElementById('aiSuggestionResult');
      container.innerHTML = '<div class="spinner" style="margin: 1rem 0;"></div>';
      
      try {
        const res = await fetch(\`/shipments/\${selectedShipmentId}/suggest-hs-code\`, {
          method: 'POST'
        });
        if (!res.ok) throw new Error('AI suggestion failed');
        const s = await res.json();
        
        let reviewBadge = s.requires_human_review 
          ? '<span class="badge badge-failed" style="margin-left:0.5rem;">Requires Human Review</span>'
          : '<span class="badge badge-validated" style="margin-left:0.5rem;">Auto Clear Ready</span>';

        container.innerHTML = \`
          <div style="display:flex; flex-direction:column; gap:0.75rem; font-size:0.9rem; margin-top:0.5rem;">
            <div style="display:flex; align-items:center; gap:1rem;">
              <div>AI Suggestion: <strong style="color:var(--primary); font-size:1.05rem;">\${s.suggested_hs_code}</strong></div>
              <div>Confidence: <strong style="color:var(--status-validated);">\${s.confidence}%</strong></div>
              \${reviewBadge}
            </div>
            <div style="color:var(--text-muted); font-style:italic;">Reason: \${s.explanation}</div>
            <div style="margin-top:0.25rem;">
              <button class="btn btn-accent" style="padding:0.4rem 0.8rem; font-size:0.8rem;" onclick="applyAiHsCode('\${s.suggested_hs_code}')">Apply Suggestion</button>
            </div>
          </div>
        \`;
      } catch (err) {
        container.innerHTML = \`<p style="color:var(--status-failed); font-size:0.9rem;">Error: \${err.message}</p>\`;
      }
    }

    async function applyAiHsCode(suggestedCode) {
      try {
        const res = await fetch(\`/shipments/\${selectedShipmentId}/documents\`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ hs_code: suggestedCode })
        });
        if (!res.ok) throw new Error('Failed to apply suggested HS Code');
        showToast(\`Applied HS Code \${suggestedCode} to shipment.\`);
        selectShipment(selectedShipmentId);
      } catch (err) {
        showToast(err.message, 'error');
      }
    }
  </script>

</body>
</html>
  `;
}

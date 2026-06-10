# Changelog - UniShield360 SOC Dashboard

## v2.0.0 (Phase 3/4/5 Enterprise Expansion)

### Overview
Massive enterprise feature expansion – 143 files changed, ~18,000 lines added. Transforms the SIEM dashboard into a full SOC platform with alerting, SOAR playbooks, email engine, interactive dashboard builder, visualization creator, and MSSP multi-tenancy.

---

### 1. New Backend Engines (Server-Side)

| File | Description |
|------|-------------|
| `server/alerter.cjs` | Alert evaluation engine – matches events against alert rules, calculates signal confidence scores, creates alert instances |
| `server/analyzer.cjs` | Automated analysis & recommendation engine – generates timeline/severity reports with actionable recommendations |
| `server/emailer.cjs` | Multi-tenant email engine – SMTP/SendGrid/SES, digest mode, client forwarding, template rendering, audit logging |
| `server/playbook.cjs` | SOAR playbook engine – 9 action types: Wazuh active response, API calls, webhooks, case creation, email, external APIs (VirusTotal), delays, conditionals |
| `server/seed.cjs` | Demo data seeder – 12 visualization configs + 5 dashboards auto-seeded on startup |
| `server/wazuhClient.cjs` | Axios-based HTTP client for Wazuh manager API with JWT auth |

### 2. Database Schema Expansion

Grew from **5 tables → 29 tables**:

- `visualizations`, `visualization_versions`
- `dashboards`, `dashboard_widgets`, `dashboard_templates`
- `alert_rules`, `notification_channels`, `scheduled_reports`, `report_logs`
- `alert_instances`, `alert_batches`, `cases`, `case_notes`
- `email_templates`, `email_logs`, `client_configs`
- `alert_signals`, `analysis_reports`, `bulk_schedules`
- `playbooks`, `audit_logs`, `users`, `notifications`, `notification_logs`

### 3. New API Endpoints (150+ total, up from ~45)

- Visualizations CRUD + clone, versions, rollback
- Dashboards CRUD + clone, export, import, templates
- Widgets CRUD + batch layout updates
- Alert Rules, Notification Channels, Scheduled Reports CRUD
- Alert Instances CRUD + stats + evaluation (single + bulk)
- Cases CRUD + stats + notes
- Email templates, logs, send, forward
- Clients (MSSP) CRUD
- Alert Signals CRUD
- Analysis run, timeline, reports
- Bulk schedules CRUD
- Playbooks CRUD + run + stats
- Audit logs + stats + clear
- Manager stats, realtime stats

### 4. New Frontend Tabs (16 tabs)

| Tab | File | Purpose |
|-----|------|---------|
| Alert Inbox | `AlertInboxTab.jsx` | Alert triage with status/severity filters, assign to cases, email/forward to clients |
| Alert Rules | `AlertRulesTab.jsx` | CRUD alert rules with condition builder, enable/disable, notification channel linking |
| Analysis | `AnalysisTab.jsx` | On-demand alert analysis with timeline charts, severity/source breakdowns, recommendations |
| Audit Logs | `AuditLogsTab.jsx` | Paginated audit log viewer with action-type stats, color-coded entries, admin clear |
| Bulk Alerts | `BulkAlertsTab.jsx` | Bulk alert creation via CSV, scheduled processing with cron expressions |
| Cases | `CasesTab.jsx` | Full case management with severity/category/MITRE ATT&CK, linked alerts, threaded notes |
| Channels | `ChannelsTab.jsx` | Notification channels: Slack, Email, Webhook, Teams, PagerDuty |
| Clients | `ClientsTab.jsx` | MSSP client config – multi-tenant email forwarding, SMTP, severity filters, digest modes |
| Dashboards | `DashboardsTab.jsx` | Dashboard management – create from scratch/templates/import, clone, bulk delete |
| Manager | `ManagerTab.jsx` | Overview dashboard with stats cards, alerts-by-day chart, top rules |
| Playbooks | `PlaybooksTab.jsx` | SOAR playbook editor with visual action pipeline, drag-drop reordering, run against alerts |
| Reports | `ReportsTab.jsx` | Scheduled PDF/CSV/HTML reports with cron builder, delivery logs |
| Signals | `SignalsTab.jsx` | Signal scoring config – weighted conditions (eq/neq/gt/gte/lt/lte/contains/regex) |
| Visualizations | `VisualizationsTab.jsx` | Viz management center – search, multi-select, bulk delete, launch 4-step builder |
| Viz Guide | `VizGuideTab.jsx` | Gallery of 30 visualization templates with category filters, one-click "Use Template" |
| Live SOC | `LiveSocDashboard` | Three sub-dashboards: SOC Main, Security, pfSense with live KPI cards |

### 5. New Interactive Components

#### Dashboard Canvas (15 files in `src/components/dashboard-canvas/`)
- `DashboardCanvas.jsx` – Main canvas orchestrator with toolbar, nav, query bar, drill-down, grid layout
- `GridLayout.jsx` – Drag-and-drop react-grid-layout wrapper for widget positioning
- `WidgetWrapper.jsx` – Widget container with resize, drag, context menu
- `WidgetLibrary.jsx` – Widget picker panel
- `WidgetConfigPanel.jsx` – Per-widget configuration sidebar
- `WidgetContextMenu.jsx` – Right-click widget actions
- `DashboardToolbar.jsx` – Canvas toolbar (save, undo/redo, fullscreen, filters)
- `DashboardNavMenu.jsx` – Dashboard switcher
- `DashboardQueryBar.jsx` – Global query bar for dashboard
- `GlobalFiltersBar.jsx` – Cross-widget filter chips
- `DrillDownBar.jsx` – Drill-down navigation breadcrumbs
- `DashboardCreationWizard.jsx` – Step-by-step dashboard creation
- `DashboardSettingsModal.jsx` – Dashboard metadata editor
- `VizCenterPanel.jsx` – Central visualization display area
- `ChartTypeNavbar.jsx` – Chart type quick switcher

#### Visualization Builder (8 files in `src/components/visualization-builder/`)
- `VizBuilderWizard.jsx` – 4-step guided wizard
- `TypeSelector.jsx` – Chart type/subtype picker (8 types, 30+ subtypes)
- `DataConfig.jsx` – Data source configuration (index, metrics, buckets, filters)
- `DesignStudio.jsx` – Design customization (colors, typography, layout, animation, thresholds)
- `MetricsBucketsConfig.jsx` – Metrics & bucket configuration
- `QueryBuilder.jsx` – Visual query builder
- `ChartPreview.jsx` – Live chart preview with API data / mock fallback
- `SaveDialog.jsx` – Save/version dialog

#### Chart Components (9 files in `src/components/charts/`)
- `ChartContainer.jsx` – Central renderer with loading/error/empty states
- `PieChartView.jsx` – Pie/donut charts
- `BarChartView.jsx` – Vertical/horizontal/stacked bar charts
- `LineChartView.jsx` – Line/area charts
- `MetricChartView.jsx` – KPI metric cards with trends
- `TableChartView.jsx` – Data tables
- `HeatmapChart.jsx` – Heatmap visualization
- `TreemapChart.jsx` – Treemap visualization
- `GeoMapChart.jsx` – Geographic map visualization

#### Shared Components (5 files in `src/components/shared/`)
- `ColorPicker.jsx` – Color input with palette quick-select
- `ExportButton.jsx` – PNG/CSV export dropdown
- `FilterBuilder.jsx` – Filter chip builder
- `PaletteSelector.jsx` – 6 color theme palettes
- `TimeRangeSelector.jsx` – Quick time range presets (30m to 30d)

#### Standalone Components
- `DemoDashboard.jsx` – Full demo SOC dashboard with MITRE ATT&CK matrix, 4 views, 60s auto-refresh
- `KeyboardShortcutsModal.jsx` – Keyboard shortcuts reference modal
- `LiveSocDashboard.jsx` – Live SOC dashboard with 3 sub-dashboards

### 6. New State Management (Zustand)

| Store | File | Purpose |
|-------|------|---------|
| `dashboardStore` | `src/store/dashboardStore.js` | Dashboard canvas state – widgets, layout, undo/redo stack, drill-down, global filters, realtime data cache |
| `visualizationStore` | `src/store/visualizationStore.js` | Viz builder wizard state – 4-step flow, chart type, data config, design, display options, version history |

### 7. New Custom Hooks

| Hook | File | Purpose |
|------|------|---------|
| `useDashboardState` | `src/hooks/useDashboardState.js` | Dashboard canvas lifecycle + keyboard shortcuts |
| `useExport` | `src/hooks/useExport.js` | PNG/CSV export via html2canvas and papaparse |
| `useKeyboardShortcuts` | `src/hooks/useKeyboardShortcuts.js` | Global keyboard shortcuts with toast feedback |
| `useRealtimeUpdates` | `src/hooks/useRealtimeUpdates.js` | WebSocket client with auto-reconnect (exponential backoff) |
| `useWazuhData` | `src/hooks/useWazuhData.js` | Generic Wazuh API data fetching with race condition handling |

### 8. New Services

| Service | File | Purpose |
|---------|------|---------|
| `dashboardApi` | `src/services/dashboardApi.js` | Dashboard CRUD + widgets + templates + export/import |
| `enterpriseApi` | `src/services/enterpriseApi.js` | Full enterprise API client – alerts, cases, emails, clients, playbooks, analysis, signals |
| `notificationsApi` | `src/services/notificationsApi.js` | Alert rules, notification channels, scheduled reports |
| `visualizationApi` | `src/services/visualizationApi.js` | Visualization CRUD + clone + versions + rollback |
| `vizTemplates` | `src/services/vizTemplates.js` | 30 pre-built visualization templates across 8 chart categories |

### 9. New Utilities (8 files in `src/utils/`)

| Utility | Purpose |
|---------|---------|
| `aggregationBuilder.js` | Build API aggregation queries, fetch + transform data, generate mock data |
| `chartAutoConfig.js` | Smart auto-configuration engine – field analysis, chart recommendations, optimal config generation |
| `chartHelpers.js` | Color palettes (6 themes), chart config builder, icon helpers |
| `dataTransform.js` | Data pipeline transformations (aggregate, sort, limit, format) |
| `exportUtils.js` | Widget PNG/CSV export, JSON download, multi-page PDF reports |
| `formatters.js` | Number, percentage, duration, timestamp formatters + severity labels |
| `icons.jsx` | 25 SVG icon components with Icon wrapper and getChartIcon helper |
| `queryBuilder.js` | Elasticsearch query DSL builder, DQL string generator |

### 10. Dependencies Added

- `zustand` – State management
- `nodemailer` – Email engine
- `react-grid-layout` – Drag-and-drop dashboard layout
- `recharts` – Chart library
- `framer-motion` – Animations
- `@radix-ui/*` (dialog, dropdown-menu, popover, select, slider, switch, tabs, tooltip)
- `html2canvas`, `jspdf`, `papaparse` – Export utilities
- `tailwind-merge`, `clsx`, `class-variance-authority` – CSS utilities
- `concurrently` – Dev script runner

### 11. Cleanup

- **6 old service files removed**: `ruleGroupManager.js`, `rulePersistence.js`, `ruleStorage.js`, `ruleVersionStorage.js`, `seedData.js`, `undoManager.js`
- Old screenshots moved to `outputbackup/`

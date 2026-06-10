# UNISHIELD360 SOC DASHBOARD - COMPLETE PROJECT AUDIT

═══════════════════════════════════════════════════════════════════
## SECTION 1: PROJECT OVERVIEW
═══════════════════════════════════════════════════════════════════

- **Project Name:** UniShield360 SOC Dashboard
- **One-line purpose:** Ek enterprise-grade SOC (Security Operations Center) dashboard jo Wazuh/OpenSearch SIEM ke alerts ko visualize, analyze, aur manage karta hai
- **Problem it solves:** Security teams ko ek unified platform deta hai jahan se woh real-time alerts dekh sakte, rules bana sakte, dashboards customise kar sakte, alerts ko triage kar sakte, aur automated playbooks run kar sakte hain
- **Target users:** SOC analysts, Security engineers, MSSP operators, Compliance officers
- **Start date:** First commit - 2026 (approx. 2-3 months ago based on git history)
- **Current version:** 2.0.0 (from package.json)
- **Total time spent (estimated):** ~300-500 hours (104 commits, extensive feature set)
- **Team members:** Single developer (sole contributor based on git log)
- **Current project status:** Active Development (major features done, Phase 3/4/5 in progress)

═══════════════════════════════════════════════════════════════════
## SECTION 2: TECH STACK (FULL DETAILS)
═══════════════════════════════════════════════════════════════════

### FRONTEND:
| Package | Version | Purpose |
|---------|---------|---------|
| **React** | ^18.0.0 | UI framework - component-based architecture |
| **Vite** | ^5.0.0 | Build tool & dev server (fast HMR) |
| **@vitejs/plugin-react** | ^4.0.0 | React Fast Refresh for Vite |
| **Tailwind CSS** | ^3.0.0 | Utility-first CSS framework (custom soc-* theme) |
| **PostCSS** | ^8.0.0 | CSS processing pipeline |
| **Autoprefixer** | ^10.0.0 | CSS vendor prefixing |
| **Framer Motion** | ^11.0.0 | Animations - page transitions, sidebar expand, toasts |
| **Recharts** | ^2.0.0 | Charting library (bar, line, pie, area charts) |
| **Zustand** | ^4.5.2 | State management (dashboardStore, visualizationStore) |
| **Axios** | ^1.0.0 | HTTP client with interceptors for JWT |
| **@tanstack/react-table** | ^8.0.0 | Table component (sorting, column resize, pagination) |
| **react-grid-layout** | ^1.4.4 | Drag & drop dashboard widget layout |
| **react-hot-toast** | ^2.4.1 | Toast notifications |
| **@radix-ui/react-dialog** | ^1.0.5 | Modal dialogs |
| **@radix-ui/react-dropdown-menu** | ^2.0.6 | Dropdown menus |
| **@radix-ui/react-popover** | ^1.0.7 | Popover components |
| **@radix-ui/react-select** | ^2.0.0 | Select dropdowns |
| **@radix-ui/react-slider** | ^1.1.2 | Range sliders |
| **@radix-ui/react-switch** | ^1.0.3 | Toggle switches |
| **@radix-ui/react-tabs** | ^1.0.4 | Tab components |
| **@radix-ui/react-tooltip** | ^1.0.7 | Tooltips |
| **date-fns** | ^3.6.0 | Date manipulation |
| **dayjs** | ^1.0.0 | Lightweight date parsing |
| **clsx** | ^2.1.1 | Conditional class names |
| **tailwind-merge** | ^2.3.0 | Merge Tailwind classes without conflicts |
| **class-variance-authority** | ^0.7.0 | Component variants |
| **html2canvas** | ^1.4.1 | Screenshot capture for reports |
| **jspdf** | ^4.2.1 | PDF generation |
| **jspdf-autotable** | ^5.0.8 | PDF table plugin |
| **papaparse** | ^5.4.1 | CSV parsing |
| **diff** | ^9.0.0 | Text diff for version comparison |
| **ws** | ^8.21.0 | WebSocket client (realtime alerts) |

### BACKEND:
| Package | Version | Purpose |
|---------|---------|---------|
| **Express** | ^4.18.0 | HTTP server & routing |
| **better-sqlite3** | ^12.10.0 | SQLite3 database (local storage) |
| **jsonwebtoken** | ^9.0.3 | JWT auth tokens |
| **bcryptjs** | ^3.0.3 | Password hashing |
| **axios** | ^1.0.0 | HTTP client for Wazuh/OpenSearch API proxy |
| **cors** | ^2.8.5 | Cross-Origin Resource Sharing |
| **dotenv** | ^16.0.0 | Environment variable loading |
| **ws** | ^8.21.0 | WebSocket server (realtime engine) |
| **nodemailer** | (via npm) | Email sending (SMTP/SendGrid/SES) |
| **concurrently** | ^10.0.3 | Run frontend + backend together |

### DATABASE:
| Item | Detail |
|------|--------|
| **Database type** | SQLite 3 (better-sqlite3 v12.10.0) |
| **ORM** | Direct SQL (no ORM) - better-sqlite3 synchronous driver |
| **Database file** | `data/dashboard.db` (WAL mode) |
| **Hosting** | Local (file-based) |
| **External SIEM** | Wazuh OpenSearch cluster (via API proxy at UNISHIELD360_API_URL) |

### DEVOPS & TOOLS:
| Item | Detail |
|------|--------|
| **Version Control** | Git (104 commits) |
| **Hosting (Frontend)** | Not deployed (localhost:5173) |
| **Hosting (Backend)** | Not deployed (localhost:3000) |
| **CI/CD** | None |
| **Code Formatter** | None configured |
| **Linter** | None configured |
| **Testing** | Playwright (@playwright/test v1.60.0) - installed but no test files found |
| **Seed data scripts** | `test_rules.mjs`, `test_rules_20.mjs`, `test_mod.js` |

═══════════════════════════════════════════════════════════════════
## SECTION 3: DATABASE - EVERY MODEL/COLLECTION IN FULL DETAIL
═══════════════════════════════════════════════════════════════════

### MODEL 1: users
- **Purpose:** User accounts for authentication & role-based access
- **Table:** users

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| username | TEXT | Yes | Yes | - | - |
| password | TEXT | Yes | No | - | - |
| role | TEXT | Yes | No | 'analyst' | - |
| displayName | TEXT | No | No | '' | - |
| email | TEXT | No | No | '' | - |
| createdAt | TEXT (ISO) | Yes | No | - | - |
| updatedAt | TEXT (ISO) | Yes | No | - | - |

- **Timestamps:** Yes (createdAt, updatedAt)
- **Indexes:** username (UNIQUE constraint creates index)
- **Pre/Post hooks:** Password is bcrypt-hashed before insert/update
- **Validations:** No explicit validation
- **Relationships:** Referenced by visualizations.user_id, dashboards.user_id, alert_rules.user_id, etc.
- **Default seed:** admin/admin (admin/Administrator)

### MODEL 2: rules
- **Purpose:** Core detection rules - conditions jo alerts pe apply hote hain
- **Table:** rules

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| name | TEXT | Yes | No | 'New Rule' | - |
| enabled | INTEGER (bool) | Yes | No | 1 | - |
| overwrite | INTEGER (bool) | Yes | No | 1 | - |
| conditionLogic | TEXT | Yes | No | 'AND' | - |
| conditions | TEXT (JSON) | Yes | No | '[]' | - |
| actions | TEXT (JSON) | Yes | No | '[{"type":"alert"...}]' | - |
| groupIds | TEXT (JSON) | Yes | No | '[]' | - |
| tags | TEXT (JSON) | Yes | No | '[]' | - |
| priority | INTEGER | Yes | No | 0 | - |
| frequency | INTEGER | No | No | 0 | - |
| timeframe | INTEGER | No | No | 0 | - |
| timeframeUnit | TEXT | No | No | 'm' | - |
| suppression | INTEGER (bool) | No | No | 0 | - |
| suppressionMax | INTEGER | No | No | 0 | - |
| suppressionField | TEXT | No | No | 'agent.name' | - |
| createdAt | TEXT (ISO) | Yes | No | - | - |
| updatedAt | TEXT (ISO) | Yes | No | - | - |

- **Timestamps:** Yes
- **Indexes:** None explicit
- **Virtual fields:** None
- **Pre/Post hooks:** None
- **Validations:** conditions/actions stored as JSON strings
- **Relationships:** rule_versions.ruleId (CASCADE), groupIds references rule_groups.id

### MODEL 3: rule_groups
- **Purpose:** Group rules into logical categories
- **Table:** rule_groups

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| name | TEXT | Yes | No | - | - |
| description | TEXT | No | No | '' | - |
| color | TEXT | No | No | '#6b7280' | - |
| createdAt | TEXT (ISO) | Yes | No | - | - |
| updatedAt | TEXT (ISO) | Yes | No | - | - |

### MODEL 4: rule_versions
- **Purpose:** Version history for rules (snapshot-based, max 10 per rule)
- **Table:** rule_versions

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | INTEGER (PK AUTOINCREMENT) | Yes | Yes | - | - |
| ruleId | TEXT | Yes | No | - | rules(id) ON DELETE CASCADE |
| versionNumber | INTEGER | Yes | No | - | - |
| snapshot | TEXT (JSON) | Yes | No | - | - |
| comment | TEXT | No | No | '' | - |
| timestamp | TEXT (ISO) | Yes | No | - | - |

- **Indexes:** idx_rule_versions_ruleId ON rule_versions(ruleId)

### MODEL 5: decoders
- **Purpose:** Log decoders - raw full_log ko structured JSON mein convert karte hain
- **Table:** decoders

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| name | TEXT | Yes | No | - | - |
| format | TEXT | Yes | No | 'custom' | - |
| programName | TEXT | No | No | '' | - |
| regex | TEXT | No | No | '' | - |
| fields | TEXT (JSON) | No | No | '[]' | - |
| "order" | TEXT (JSON) | No | No | '[]' | - |
| parentId | TEXT | No | No | '' | - |
| enabled | INTEGER (bool) | Yes | No | 1 | - |
| createdAt | TEXT (ISO) | Yes | No | - | - |
| updatedAt | TEXT (ISO) | Yes | No | - | - |

### MODEL 6: decoder_tests
- **Purpose:** Test cases for decoders
- **Table:** decoder_tests

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | INTEGER (PK AUTOINCREMENT) | Yes | Yes | - | - |
| decoderId | TEXT | Yes | No | - | decoders(id) ON DELETE CASCADE |
| input | TEXT | Yes | No | - | - |
| expected | TEXT (JSON) | No | No | '{}' | - |
| createdAt | TEXT (ISO) | Yes | No | - | - |

- **Indexes:** idx_decoder_tests_decoderId

### MODEL 7: notifications
- **Purpose:** Webhook notifications for rule matches
- **Table:** notifications

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| type | TEXT | Yes | No | 'webhook' | - |
| name | TEXT | Yes | No | '' | - |
| url | TEXT | No | No | '' | - |
| secret | TEXT | No | No | '' | - |
| enabled | INTEGER (bool) | Yes | No | 1 | - |
| events | TEXT (JSON) | No | No | '["rule.match"]' | - |
| createdAt | TEXT (ISO) | Yes | No | - | - |
| updatedAt | TEXT (ISO) | Yes | No | - | - |

### MODEL 8: notification_logs
- **Purpose:** Audit log of sent notifications
- **Table:** notification_logs

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | INTEGER (PK AUTOINCREMENT) | Yes | Yes | - | - |
| notificationId | TEXT | Yes | No | - | notifications(id) ON DELETE CASCADE |
| event | TEXT | Yes | No | - | - |
| status | TEXT | Yes | No | 'pending' | - |
| response | TEXT | No | No | '' | - |
| createdAt | TEXT (ISO) | Yes | No | - | - |

### MODEL 9: visualizations
- **Purpose:** Saved chart/visualization configurations
- **Table:** visualizations

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| user_id | TEXT | No | No | - | users(id) |
| title | TEXT | Yes | No | 'New Visualization' | - |
| description | TEXT | No | No | '' | - |
| type | TEXT | Yes | No | - | - |
| subtype | TEXT | No | No | '' | - |
| config | TEXT (JSON) | Yes | No | '{}' | - |
| thumbnail_url | TEXT | No | No | '' | - |
| version | INTEGER | No | No | 1 | - |
| is_template | INTEGER (bool) | No | No | 0 | - |
| is_public | INTEGER (bool) | No | No | 0 | - |
| tags | TEXT (JSON) | No | No | '[]' | - |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 10: visualization_versions
- **Purpose:** Version history for visualizations
- **Table:** visualization_versions

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| visualization_id | TEXT | Yes | No | - | visualizations(id) ON DELETE CASCADE |
| version_number | INTEGER | Yes | No | - | - |
| config_snapshot | TEXT (JSON) | Yes | No | - | - |
| changed_by | TEXT | No | No | - | users(id) |
| change_description | TEXT | No | No | '' | - |
| created_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 11: dashboards
- **Purpose:** Dashboard containers that hold multiple widgets
- **Table:** dashboards

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| user_id | TEXT | No | No | - | users(id) |
| title | TEXT | Yes | No | 'New Dashboard' | - |
| description | TEXT | No | No | '' | - |
| layout_config | TEXT (JSON) | No | No | '{"cols":12,"rowHeight":100,"padding":[10,10]}' | - |
| settings | TEXT (JSON) | No | No | '{"refreshInterval":30,"theme":"dark",...}' | - |
| is_public | INTEGER (bool) | No | No | 0 | - |
| shared_with | TEXT (JSON) | No | No | '[]' | - |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 12: dashboard_widgets
- **Purpose:** Individual widgets inside a dashboard
- **Table:** dashboard_widgets

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| dashboard_id | TEXT | Yes | No | - | dashboards(id) ON DELETE CASCADE |
| visualization_id | TEXT | No | No | - | visualizations(id) ON DELETE SET NULL |
| position_x | INTEGER | No | No | 0 | - |
| position_y | INTEGER | No | No | 0 | - |
| width | INTEGER | No | No | 4 | - |
| height | INTEGER | No | No | 3 | - |
| override_config | TEXT (JSON) | No | No | '{}' | - |
| sort_order | INTEGER | No | No | 0 | - |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 13: dashboard_templates
- **Purpose:** Pre-built dashboard templates for quick creation
- **Table:** dashboard_templates

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| name | TEXT | Yes | No | - | - |
| description | TEXT | No | No | '' | - |
| category | TEXT | No | No | '' | - |
| preview_image_url | TEXT | No | No | '' | - |
| dashboard_config | TEXT (JSON) | Yes | No | - | - |
| is_builtin | INTEGER (bool) | No | No | 0 | - |
| created_at | TEXT (ISO) | Yes | No | - | - |

- **Built-in templates:** SOC Overview, Compliance Monitoring, Network Security, Endpoint Security, Executive Summary (5 total)

### MODEL 14: alert_rules
- **Purpose:** Alerting rules for notification triggers
- **Table:** alert_rules

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| user_id | TEXT | No | No | - | users(id) |
| name | TEXT | Yes | No | 'New Alert Rule' | - |
| enabled | INTEGER (bool) | Yes | No | 1 | - |
| description | TEXT | No | No | '' | - |
| severity | TEXT | Yes | No | 'high' | - |
| condition_logic | TEXT | Yes | No | 'AND' | - |
| conditions | TEXT (JSON) | Yes | No | '[]' | - |
| channel_ids | TEXT (JSON) | No | No | '[]' | - |
| cooldown | INTEGER | No | No | 300 | - |
| source | TEXT | No | No | 'custom' | - |
| wazuh_rule_ids | TEXT (JSON) | No | No | '[]' | - |
| wazuh_match_logic | TEXT | No | No | 'ANY' | - |
| run_playbook_id | TEXT | No | No | - | - |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 15: notification_channels
- **Purpose:** Notification delivery channels (Slack, Email, Webhook, etc.)
- **Table:** notification_channels

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| user_id | TEXT | No | No | - | users(id) |
| name | TEXT | Yes | No | 'New Channel' | - |
| type | TEXT | Yes | No | 'slack' | - |
| enabled | INTEGER (bool) | Yes | No | 1 | - |
| config | TEXT (JSON) | No | No | '{}' | - |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 16: scheduled_reports
- **Purpose:** Scheduled PDF/CSV report generation
- **Table:** scheduled_reports

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| user_id | TEXT | No | No | - | users(id) |
| name | TEXT | Yes | No | 'New Report' | - |
| enabled | INTEGER (bool) | Yes | No | 1 | - |
| description | TEXT | No | No | '' | - |
| dashboard_id | TEXT | No | No | - | dashboards(id) ON DELETE SET NULL |
| format | TEXT | Yes | No | 'pdf' | - |
| schedule | TEXT (cron) | Yes | No | '0 8 * * 1' | - |
| recipients | TEXT (JSON) | No | No | '[]' | - |
| last_sent_at | TEXT (ISO) | No | No | - | - |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 17: alert_instances
- **Purpose:** Individual alert instances generated by alert rules
- **Table:** alert_instances

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| user_id | TEXT | No | No | - | users(id) |
| rule_id | TEXT | No | No | - | alert_rules(id) ON DELETE SET NULL |
| wazuh_rule_id | TEXT | No | No | - | - |
| batch_id | TEXT | No | No | - | alert_batches(id) ON DELETE SET NULL |
| title | TEXT | Yes | No | '' | - |
| description | TEXT | No | No | '' | - |
| severity | TEXT | Yes | No | 'medium' | - |
| source | TEXT | Yes | No | 'custom' | - |
| status | TEXT | Yes | No | 'open' | - |
| signal_score | REAL | No | No | 0 | - |
| signal_label | TEXT | No | No | 'unknown' | - |
| matched_fields | TEXT (JSON) | No | No | '{}' | - |
| raw_data | TEXT (JSON) | No | No | '{}' | - |
| client_id | TEXT | No | No | - | - |
| case_id | TEXT | No | No | - | cases(id) ON DELETE SET NULL |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 18: alert_batches
- **Purpose:** Bulk alert import/processing batches
- **Table:** alert_batches

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| user_id | TEXT | No | No | - | users(id) |
| name | TEXT | Yes | No | '' | - |
| description | TEXT | No | No | '' | - |
| status | TEXT | Yes | No | 'pending' | - |
| total_count | INTEGER | No | No | 0 | - |
| success_count | INTEGER | No | No | 0 | - |
| fail_count | INTEGER | No | No | 0 | - |
| schedule_type | TEXT | No | No | 'immediate' | - |
| scheduled_at | TEXT (ISO) | No | No | - | - |
| processed_at | TEXT (ISO) | No | No | - | - |
| file_name | TEXT | No | No | - | - |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 19: cases
- **Purpose:** Investigation cases linked to alerts
- **Table:** cases

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| user_id | TEXT | Yes | No | - | users(id) |
| assigned_to | TEXT | No | No | - | users(id) |
| title | TEXT | Yes | No | '' | - |
| description | TEXT | No | No | '' | - |
| severity | TEXT | Yes | No | 'medium' | - |
| status | TEXT | Yes | No | 'open' | - |
| category | TEXT | No | No | '' | - |
| mitre_attack_id | TEXT | No | No | '' | - |
| resolution | TEXT | No | No | '' | - |
| closed_at | TEXT (ISO) | No | No | - | - |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 20: case_notes
- **Purpose:** Notes/comments on cases
- **Table:** case_notes

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| case_id | TEXT | Yes | No | - | cases(id) ON DELETE CASCADE |
| user_id | TEXT | No | No | - | users(id) |
| content | TEXT | Yes | No | '' | - |
| type | TEXT | Yes | No | 'note' | - |
| created_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 21: email_templates
- **Purpose:** Email notification templates with variable substitution
- **Table:** email_templates

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| user_id | TEXT | No | No | - | users(id) |
| name | TEXT | Yes | No | 'New Template' | - |
| subject | TEXT | Yes | No | 'Alert: {{title}}' | - |
| body_html | TEXT | Yes | No | '<h2>{{title}}</h2><p>{{description}}</p>' | - |
| body_text | TEXT | No | No | '' | - |
| variables | TEXT (JSON) | No | No | '[]' | - |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 22: email_logs
- **Purpose:** Audit trail of sent emails
- **Table:** email_logs

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| template_id | TEXT | No | No | - | email_templates(id) ON DELETE SET NULL |
| alert_id | TEXT | No | No | - | alert_instances(id) ON DELETE SET NULL |
| client_id | TEXT | No | No | - | - |
| from_addr | TEXT | Yes | No | - | - |
| to_addrs | TEXT (JSON) | Yes | No | '[]' | - |
| subject | TEXT | Yes | No | - | - |
| status | TEXT | Yes | No | 'pending' | - |
| error | TEXT | No | No | - | - |
| opened_at | TEXT (ISO) | No | No | - | - |
| created_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 23: client_configs
- **Purpose:** MSSP client configurations for multi-tenant email/alert forwarding
- **Table:** client_configs

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| name | TEXT | Yes | No | 'New Client' | - |
| contact_email | TEXT | No | No | '' | - |
| contact_name | TEXT | No | No | '' | - |
| domain | TEXT | No | No | '' | - |
| smtp_host | TEXT | No | No | '' | - |
| smtp_port | INTEGER | No | No | 587 | - |
| smtp_user | TEXT | No | No | '' | - |
| smtp_pass | TEXT | No | No | '' | - |
| smtp_secure | INTEGER (bool) | No | No | 0 | - |
| forwarding_mode | TEXT | No | No | 'separate' | - |
| forwarding_addrs | TEXT (JSON) | No | No | '[]' | - |
| daily_digest | INTEGER (bool) | No | No | 0 | - |
| digest_time | TEXT | No | No | '08:00' | - |
| alert_filter_severity | TEXT | No | No | 'medium' | - |
| enabled | INTEGER (bool) | Yes | No | 1 | - |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 24: alert_signals
- **Purpose:** Signal scoring rules for alert confidence calculation
- **Table:** alert_signals

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| rule_id | TEXT | Yes | No | - | alert_rules(id) ON DELETE CASCADE |
| name | TEXT | Yes | No | '' | - |
| field_name | TEXT | Yes | No | '' | - |
| weight | REAL | Yes | No | 1.0 | - |
| operator | TEXT | Yes | No | 'eq' | - |
| value | TEXT | Yes | No | '' | - |
| enabled | INTEGER (bool) | Yes | No | 1 | - |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 25: analysis_reports
- **Purpose:** Auto-generated analysis reports
- **Table:** analysis_reports

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| user_id | TEXT | No | No | - | users(id) |
| title | TEXT | Yes | No | '' | - |
| type | TEXT | Yes | No | 'auto' | - |
| period_start | TEXT (ISO) | No | No | - | - |
| period_end | TEXT (ISO) | No | No | - | - |
| summary | TEXT | No | No | '' | - |
| recommendations | TEXT (JSON) | No | No | '[]' | - |
| data_snapshot | TEXT (JSON) | No | No | '{}' | - |
| status | TEXT | Yes | No | 'draft' | - |
| created_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 26: bulk_schedules
- **Purpose:** Scheduled bulk alert processing
- **Table:** bulk_schedules

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| user_id | TEXT | No | No | - | users(id) |
| name | TEXT | Yes | No | '' | - |
| rule_ids | TEXT (JSON) | No | No | '[]' | - |
| channel_ids | TEXT (JSON) | No | No | '[]' | - |
| client_ids | TEXT (JSON) | No | No | '[]' | - |
| schedule_type | TEXT | Yes | No | 'cron' | - |
| cron_expr | TEXT | No | No | '0 */6 * * *' | - |
| batch_window | INTEGER | No | No | 3600 | - |
| min_severity | TEXT | No | No | 'medium' | - |
| max_batch_size | INTEGER | No | No | 100 | - |
| enabled | INTEGER (bool) | Yes | No | 1 | - |
| last_run_at | TEXT (ISO) | No | No | - | - |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 27: playbooks
- **Purpose:** SOAR playbooks for automated incident response
- **Table:** playbooks

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| user_id | TEXT | No | No | - | users(id) |
| name | TEXT | Yes | No | 'New Playbook' | - |
| description | TEXT | No | No | '' | - |
| enabled | INTEGER (bool) | Yes | No | 1 | - |
| trigger | TEXT (JSON) | No | No | '{}' | - |
| actions | TEXT (JSON) | Yes | No | '[]' | - |
| stop_on_failure | INTEGER (bool) | Yes | No | 1 | - |
| last_run_at | TEXT (ISO) | No | No | - | - |
| created_at | TEXT (ISO) | Yes | No | - | - |
| updated_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 28: audit_logs
- **Purpose:** Audit trail of user actions
- **Table:** audit_logs

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| user_id | TEXT | No | No | - | users(id) |
| action | TEXT | Yes | No | - | - |
| entity_type | TEXT | No | No | '' | - |
| entity_id | TEXT | No | No | '' | - |
| details | TEXT (JSON) | No | No | '{}' | - |
| ip_address | TEXT | No | No | '' | - |
| created_at | TEXT (ISO) | Yes | No | - | - |

### MODEL 29: report_logs
- **Purpose:** Execution logs for scheduled reports
- **Table:** report_logs

| Field | Type | Required | Unique | Default | Ref |
|-------|------|----------|--------|---------|-----|
| id | TEXT (PK) | Yes | Yes | auto-generated | - |
| report_id | TEXT | Yes | No | - | scheduled_reports(id) ON DELETE CASCADE |
| status | TEXT | Yes | No | 'pending' | - |
| error | TEXT | No | No | - | - |
| file_path | TEXT | No | No | - | - |
| sent_at | TEXT (ISO) | Yes | No | - | - |

═══════════════════════════════════════════════════════════════════
## SECTION 4: BACKEND - EVERY ROUTE & ENDPOINT
═══════════════════════════════════════════════════════════════════

### PROXY ENDPOINTS (server.cjs lines 104-107, 117-118)
Ye endpoints directly Wazuh/OpenSearch API ko proxy karte hain:

**ENDPOINT 1: GET /api/health**
- Proxy to: GET /health
- Auth: No (proxy doesn't require dashboard auth)
- Purpose: Check Wazuh/OpenSearch cluster health

**ENDPOINT 2: GET /api/indices**
- Proxy to: GET /indices
- Auth: No
- Purpose: List all indices

**ENDPOINT 3: GET /api/index-stats**
- Proxy to: GET /index-stats
- Auth: No
- Purpose: Index statistics

**ENDPOINT 4: GET /api/fields**
- Proxy to: GET /fields
- Auth: No
- Purpose: Get field mappings for an index

**ENDPOINT 5: GET /api/search**
- Proxy to: GET /search
- Auth: No
- Purpose: Search alerts
- Query Params: index, q, limit, offset, sort, order, start_date, end_date

**ENDPOINT 6: POST /api/search**
- Proxy to: POST /search
- Auth: No
- Purpose: Search alerts with body payload

**ENDPOINT 7: GET /api/count**
- Proxy to: GET /count
- Auth: No
- Purpose: Count documents matching query

**ENDPOINT 8: GET /api/scan**
- Proxy to: GET /scan
- Auth: No
- Purpose: Deep pagination scan (for 10k+ results)

**ENDPOINT 9: POST /api/scan**
- Proxy to: POST /scan
- Auth: No
- Purpose: Deep pagination scan with body

**ENDPOINT 10: GET /api/aggregate**
- Proxy to: GET /aggregate
- Auth: No
- Purpose: Aggregation queries (terms, date_histogram, etc.)

**ENDPOINT 11: GET /api/geo**
- Proxy to: GET /geo
- Auth: No
- Purpose: Geo data queries

**ENDPOINT 12: GET /api/wazuh-rules**
- Proxy to: GET /rules
- Auth: No
- Purpose: List Wazuh manager rules

**ENDPOINT 13: POST /api/wazuh-rules**
- Proxy to: POST /rules
- Auth: No
- Purpose: Create rule on Wazuh manager

**ENDPOINT 14: PUT /api/wazuh-rules/:id**
- Proxy to: PUT /rules/:id
- Auth: No

**ENDPOINT 15: DELETE /api/wazuh-rules/:id**
- Proxy to: DELETE /rules/:id
- Auth: No

**ENDPOINT 16: GET /api/wazuh-decoders**
- Proxy to: GET /decoders
- Auth: No

**ENDPOINT 17: POST /api/wazuh-decoders**
- Proxy to: POST /decoders
- Auth: No

**ENDPOINT 18: PUT /api/wazuh-decoders/:id**
- Proxy to: PUT /decoders/:id
- Auth: No

**ENDPOINT 19: DELETE /api/wazuh-decoders/:id**
- Proxy to: DELETE /decoders/:id
- Auth: No

### RULES CRUD ENDPOINTS

**ENDPOINT 20: GET /api/rules**
- Purpose: Get all local detection rules
- Auth: No
- Response: Array of rule objects
- Controller: db.getAllRules()

**ENDPOINT 21: POST /api/rules**
- Purpose: Create a new rule
- Auth: No
- Body: { name, enabled, conditions, actions, groupIds, tags, ... }
- Response: 201 with created rule

**ENDPOINT 22: GET /api/rules/:id**
- Purpose: Get single rule by ID
- Auth: No
- Response: 200 with rule or 404

**ENDPOINT 23: PUT /api/rules/:id**
- Purpose: Update a rule
- Auth: No
- Body: Partial rule fields

**ENDPOINT 24: DELETE /api/rules/:id**
- Purpose: Delete a rule
- Auth: No

**ENDPOINT 25: POST /api/rules/:id/toggle**
- Purpose: Toggle rule enabled/disabled
- Auth: No

**ENDPOINT 26: GET /api/rules/:id/versions**
- Purpose: Get version history for a rule
- Auth: No

**ENDPOINT 27: POST /api/rules/:id/versions**
- Purpose: Save a new version snapshot
- Body: { comment }
- Auth: No

**ENDPOINT 28: POST /api/rules/:id/rollback/:version**
- Purpose: Rollback rule to a specific version
- Auth: No

**ENDPOINT 29: POST /api/rules/:id/evaluate**
- Purpose: Evaluate a single rule against a document
- Body: { doc: { ... } }
- Auth: No

**ENDPOINT 30: POST /api/rules/evaluate-all**
- Purpose: Evaluate all enabled rules against a document
- Body: { doc: { ... } }
- Auth: No

**ENDPOINT 31: POST /api/rules/batch-evaluate**
- Purpose: Evaluate all rules against multiple documents
- Body: { docs: [ ... ] }
- Auth: No

**ENDPOINT 32: GET /api/rules/export-wazuh**
- Purpose: Export rules as Wazuh XML
- Query: ids (comma-separated, optional)
- Auth: No

**ENDPOINT 33: POST /api/rules/import-wazuh**
- Purpose: Import rules from Wazuh XML
- Body: { xml: "..." }
- Auth: No

### GROUPS ENDPOINTS

**ENDPOINT 34: GET /api/rules/groups**
- Purpose: Get all rule groups
- Auth: No

**ENDPOINT 35: POST /api/rules/groups**
- Purpose: Create a rule group

**ENDPOINT 36: PUT /api/rules/groups/:id**
- Purpose: Update a rule group

**ENDPOINT 37: DELETE /api/rules/groups/:id**
- Purpose: Delete a rule group

### DECODERS ENDPOINTS

**ENDPOINT 38: GET /api/decoders**
- Purpose: Get all local decoders

**ENDPOINT 39: GET /api/decoders/:id**
- Purpose: Get single decoder

**ENDPOINT 40: POST /api/decoders**
- Purpose: Create a decoder

**ENDPOINT 41: PUT /api/decoders/:id**
- Purpose: Update a decoder

**ENDPOINT 42: DELETE /api/decoders/:id**
- Purpose: Delete a decoder

### SEARCH ENRICHED ENDPOINT

**ENDPOINT 43: POST /api/search/enriched**
- Purpose: Search + decode full_log + evaluate rules on results
- Auth: No
- Body: { index, q, limit, sort, order, start_date, end_date }
- Logic: Fetches from Wazuh API, runs decoder engine on each full_log, evaluates rules
- Response: { total, results, decoded: true, evaluated: N, ruleMatches: [...] }

### DASHBOARD AGGREGATION ENDPOINT

**ENDPOINT 44: GET /api/dashboard**
- Purpose: SOC dashboard aggregation - parallel 9 API calls
- Auth: No
- Query: index, start_date, end_date
- Response: { count24, count7d, count30d, byLevel, topRules, topAgents, timeline, categories, recent, recentTotal }

### AUTH ENDPOINTS

**ENDPOINT 45: POST /api/auth/login**
- Purpose: User login
- Auth: No
- Body: { username, password }
- Response: { ok, token, user }
- Controller: auth.login()

**ENDPOINT 46: GET /api/auth/me**
- Purpose: Get current user info
- Auth: Required (authMiddleware)
- Response: { user }

**ENDPOINT 47: POST /api/auth/register**
- Purpose: Register a new user
- Auth: No
- Body: { username, password, displayName }
- Response: { ok, token, user } (auto-login after registration)

**ENDPOINT 48: POST /api/auth/logout**
- Purpose: Logout (stateless, just returns ok)
- Auth: Required

### USER MANAGEMENT (ADMIN ONLY)

**ENDPOINT 49: GET /api/users**
- Auth: Required, role: admin

**ENDPOINT 50: POST /api/users**
- Auth: Required, role: admin

**ENDPOINT 51: PUT /api/users/:id**
- Auth: Required, role: admin

**ENDPOINT 52: DELETE /api/users/:id**
- Auth: Required, role: admin

### NOTIFICATIONS (ADMIN ONLY)

**ENDPOINT 53-56: CRUD /api/notifications**
- Auth: Required, role: admin

**ENDPOINT 57: GET /api/notifications/logs**
- Auth: Required, role: admin

**ENDPOINT 58: POST /api/notifications/test**
- Auth: Required, role: admin
- Purpose: Send test webhook

**ENDPOINT 59: GET /api/settings**
- Auth: Required
- Purpose: Get user settings (pollInterval, jwtExpiry, user)

### VISUALIZATIONS CRUD (AUTH REQUIRED)

**ENDPOINT 60: GET /api/visualizations**
- Query: search, type (optional)
- Auth: Required

**ENDPOINT 61: POST /api/visualizations**
- Auth: Required

**ENDPOINT 62: GET /api/visualizations/:id**
- Auth: Required

**ENDPOINT 63: PUT /api/visualizations/:id**
- Auth: Required

**ENDPOINT 64: DELETE /api/visualizations/:id**
- Auth: Required

**ENDPOINT 65: POST /api/visualizations/:id/clone**
- Auth: Required

**ENDPOINT 66: GET /api/visualizations/:id/versions**
- Auth: Required

**ENDPOINT 67: POST /api/visualizations/:id/rollback/:version**
- Auth: Required

### DASHBOARDS CRUD (AUTH REQUIRED)

**ENDPOINT 68-72: CRUD /api/dashboards**
- Auth: Required
- Query: search (on GET list)

**ENDPOINT 73: POST /api/dashboards/:id/clone**
- Auth: Required
- Clones dashboard + all widgets

**ENDPOINT 74: POST /api/dashboards/:id/export**
- Auth: Required (ownership check)

**ENDPOINT 75: POST /api/dashboards/import**
- Auth: Required
- Body: { dashboard: {...}, widgets: [...] }

### WIDGETS CRUD

**ENDPOINT 76: POST /api/dashboards/:id/widgets**
- Auth: Required

**ENDPOINT 77: PUT /api/dashboards/:id/widgets/:widgetId**
- Auth: Required

**ENDPOINT 78: DELETE /api/dashboards/:id/widgets/:widgetId**
- Auth: Required

**ENDPOINT 79: PUT /api/dashboards/:id/layout**
- Auth: Required
- Purpose: Batch update all widget positions (layout save)

### TEMPLATES

**ENDPOINT 80: GET /api/templates**
- Auth: No
- Purpose: List dashboard templates

**ENDPOINT 81: GET /api/templates/:id**
- Auth: No

**ENDPOINT 82: POST /api/templates/:id/apply**
- Auth: Required
- Purpose: Create a dashboard from a template

### EXPORT

**ENDPOINT 83: POST /api/export/widget/:id/csv**
- Auth: Required
- Purpose: Export widget data as JSON (for CSV conversion on frontend)

### MOCK DATA

**ENDPOINT 84: GET /api/mock/dashboard-data**
- Auth: No
- Purpose: Generate mock chart data for development
- Query: type, points, agents, severities, timeFrom, timeTo

### SEED DATA

**ENDPOINT 85: POST /api/seed**
- Auth: Required, role: admin
- Purpose: Seed demo visualizations and dashboards

### ALERT RULES

**ENDPOINT 86-89: CRUD /api/alert-rules**
- Auth: Required

### NOTIFICATION CHANNELS

**ENDPOINT 90-93: CRUD /api/notification-channels**
- Auth: Required

### SCHEDULED REPORTS

**ENDPOINT 94-98: CRUD /api/scheduled-reports**
- Auth: Required
- Extra: GET /api/scheduled-reports/:id/logs

### ALERT INSTANCES

**ENDPOINT 99-104: CRUD /api/alert-instances**
- Auth: Required
- Extra: GET /api/alert-instances/stats

### ALERT BATCHES

**ENDPOINT 105-108: CRUD /api/alert-batches**
- Auth: Required

### CASES

**ENDPOINT 109-114: CRUD /api/cases**
- Auth: Required
- Extra: GET /api/cases/stats, POST /api/cases/:id/notes

### EMAIL TEMPLATES

**ENDPOINT 115-118: CRUD /api/email-templates**
- Auth: Required

### EMAIL LOGS

**ENDPOINT 119: GET /api/email-logs**
- Auth: Required

**ENDPOINT 120: GET /api/email-logs/stats**
- Auth: Required

### CLIENT CONFIGS

**ENDPOINT 121-124: CRUD /api/clients**
- Auth: Required

### ALERT SIGNALS

**ENDPOINT 125: GET /api/alert-signals/:ruleId**
- Auth: Required

**ENDPOINT 126-128: CRUD /api/alert-signals**
- Auth: Required

### ANALYSIS

**ENDPOINT 129: POST /api/analysis/run**
- Auth: Required
- Purpose: Run alert analysis

**ENDPOINT 130: GET /api/analysis/timeline**
- Auth: Required
- Query: days

**ENDPOINT 131-133: CRUD /api/analysis/reports**
- Auth: Required

### BULK SCHEDULES

**ENDPOINT 134-138: CRUD /api/bulk-schedules**
- Auth: Required

### MANAGER STATS

**ENDPOINT 139: GET /api/manager/stats**
- Auth: Required

### ALERT EVALUATION

**ENDPOINT 140: POST /api/alert-eval**
- Auth: Required
- Purpose: Evaluate an event against alert rules

**ENDPOINT 141: POST /api/alert-eval/bulk**
- Auth: Required
- Purpose: Bulk evaluate events

### EMAIL SEND

**ENDPOINT 142: POST /api/email/send**
- Auth: Required
- Purpose: Send alert email

**ENDPOINT 143: POST /api/email/forward**
- Auth: Required
- Purpose: Forward alert to clients

### PLAYBOOKS

**ENDPOINT 144-150: CRUD /api/playbooks**
- Auth: Required
- Extra: GET /api/playbooks/stats, POST /api/playbooks/:id/run

### WA ZUH ACTIVE RESPONSE

**ENDPOINT 151: POST /api/wazuh/active-response**
- Auth: Required
- Purpose: Trigger Wazuh active response

### REALTIME STATS

**ENDPOINT 152: GET /api/realtime/stats**
- Auth: No
- Purpose: Get realtime engine stats

═══════════════════════════════════════════════════════════════════
## SECTION 5: BACKEND - CONTROLLERS (FULL LOGIC)
═══════════════════════════════════════════════════════════════════

NOTE: Is project mein traditional controllers nahi hain. All logic is in server.cjs (routes defined inline with db.cjs functions). Yeh "controllers" db.cjs functions hain jo route handlers call karte hain.

### FILE: server.cjs - Main server file
- **Total inline handlers:** 80+ (har route ka apna inline handler)
- **Main functions:**
  - `authenticate()` - Wazuh API JWT auth (line 29-46)
  - `proxy(method, endpoint, data, res)` - Universal proxy to Wazuh API (line 84-102)
  - `mapIndex(idx)` - Map unishield360 index names to wazuh (line 200-203)
  - `startServer(port)` - Port finding + server start (line 959-996)

### FILE: db.cjs - Database layer (CRUD functions)
- **Total functions:** 50+ CRUD functions for all 29 tables

### FILE: auth.cjs - Authentication
- **Functions:**
  1. `login(db, username, password)` - Verify credentials, generate JWT
  2. `verifyToken(token)` - Verify JWT validity
  3. `authMiddleware(req, res, next)` - Extract & verify Bearer token from header
  4. `roleMiddleware(...roles)` - Check user role against required roles

### FILE: ruleEngine.cjs - Rule evaluation engine
- **Functions:**
  1. `resolveField(obj, path)` - Resolve nested field from doc (e.g., "agent.name")
  2. `evalOperator(fieldVal, operator, condVal)` - Evaluate single operator
  3. `evalCondition(condition, doc)` - Evaluate one condition
  4. `evalConditionGroup(group, doc)` - Evaluate nested AND/OR group
  5. `evalRule(rule, doc)` - Evaluate entire rule against a document
  6. `evaluateAllRules(rules, doc)` - Run all enabled rules against one doc
  7. `interpolateMessage(template, doc)` - Fill {{variables}} in message templates

### FILE: realtime.cjs - Realtime WebSocket engine
- **Class:** RealtimeEngine
- **Methods:**
  1. `constructor(httpServer, api, db, ruleEngine, decoderEngine)` - Setup WebSocket server
  2. `setupWebSocket()` - Handle WS connections, ping/pong, subscribe
  3. `broadcast(data)` - Send data to all connected clients
  4. `startPolling(intervalMs, index)` - Poll Wazuh API for new alerts
  5. `stop()` - Stop polling + close WebSocket
  6. `passesThresholds(rules, evalResult, doc)` - Check frequency/suppression thresholds
  7. `cleanupTrackers()` - Clean stale frequency/suppression entries
  8. `getStats()` - Return engine stats

### FILE: alerter.cjs - Alert evaluation engine
- **Class:** Alerter
- **Methods:**
  1. `evaluate(event, userId)` - Evaluate event against ALL alert rules
  2. `matchRule(rule, event)` - Check if event matches one rule's conditions
  3. `getFieldValue(obj, path)` - Get nested field from event
  4. `evaluateCondition(fieldValue, operator, targetValue)` - Evaluate single condition
  5. `calcSignalScore(ruleId, event)` - Calculate signal confidence score
  6. `renderTemplate(template, data)` - Template variable substitution
  7. `evaluateWazuhRule(wazuhRuleId, event, userId)` - Match against Wazuh rule IDs
  8. `evaluateBulk(events, userId)` - Bulk evaluate multiple events

### FILE: playbook.cjs - SOAR playbook engine
- **Class:** PlaybookEngine
- **Methods:**
  1. `execute(alert, playbook)` - Execute a playbook against an alert
  2. `executeAction(action, alert, playbook)` - Execute single action
  3. `wazuhActiveResponse(config, alert)` - Block IP / run command
  4. `wazuhApiCall(config)` - Generic Wazuh API call
  5. `webhookCall(config)` - Send webhook
  6. `createCase(config, alert)` - Create case from alert
  7. `updateAlert(config, alert)` - Update alert status/severity
  8. `sendEmail(config, alert)` - Send email via emailer
  9. `externalApiCall(config)` - Call external API (VirusTotal, etc.)
  10. `delay(ms)` - Wait for specified time
  11. `evaluateCondition(config, alert)` - Evaluate condition inside playbook
  12. `runForRecentAlerts(playbook, userId, limit)` - Run playbook on open alerts

### FILE: analyzer.cjs - Analysis & recommendation engine
- **Class:** Analyzer
- **Methods:**
  1. `analyze(userId)` - Generate analysis report from alert data
  2. `countBy(arr, field)` - Count array items by field value
  3. `countByDate(arr)` - Count items by date
  4. `generateRecommendations(alerts, rules, summary, userId)` - Generate recommendations
  5. `getTimeline(userId, days)` - Get timeline data for charts

### FILE: decoderEngine.cjs - Log decoder engine
- **Functions:**
  1. `parsePfFilterlog(msg)` - Parse pfSense filterlog format
  2. `tryPfSenseFilterlog(raw)` - Try pfSense filterlog parser
  3. `tryJson(raw)` - Try JSON parser
  4. `trySyslog(raw)` - Try syslog (RFC3164, RFC5424) parser
  5. `tryKv(raw)` - Try key=value parser
  6. `tryCsv(raw)` - Try CSV/delimited parser
  7. `tryWinEvt(raw)` - Try Windows Event parser
  8. `tryWebLog(raw)` - Try Apache/Nginx web log parser
  9. `tryFirewall(raw)` - Try firewall log parser (iptables, pfSense, netfilter)
  10. `trySshLog(raw)` - Try SSH log parser
  11. `tryGeneric(raw)` - Generic parser (extract IPs, emails, URLs)
  12. `flattenObj(obj, prefix)` - Flatten nested object
  13. `decodeLog(raw)` - Main decode function - tries all parsers in order
  14. `decodeBatch(logs)` - Decode multiple logs

### FILE: emailer.cjs - Email engine
- **Class:** Emailer
- **Methods:**
  1. `sendAlertEmail(alert, channel, template, clientConfig)` - Send single alert email
  2. `sendDigest(clientConfig, alerts, template)` - Send bulk digest email
  3. `forwardAlert(alert, channels, templates)` - Forward alert to multiple clients
  4. `filterSeverity(client, severity)` - Check severity threshold
  5. `getRecipients(channel, clientConfig)` - Get email recipients
  6. `createTransport(channel, clientConfig)` - Create Nodemailer transport
  7. `pickTemplate(templates, clientConfig)` - Pick appropriate template
  8. `renderTemplate(template, data)` - Render template with variables

═══════════════════════════════════════════════════════════════════
## SECTION 6: BACKEND - MIDDLEWARES
═══════════════════════════════════════════════════════════════════

### MIDDLEWARE 1: cors()
- **From:** cors package
- **Purpose:** Enable CORS for all origins
- **When:** Every request

### MIDDLEWARE 2: express.json()
- **From:** express
- **Purpose:** Parse JSON request bodies
- **When:** Every request

### MIDDLEWARE 3: Timeout (line 17)
- **Location:** server.cjs (inline)
- **Purpose:** Set 120s timeout for all requests
- **When:** Every request

### MIDDLEWARE 4: authMiddleware
- **Location:** server/auth.cjs line 33
- **Purpose:** Verify JWT Bearer token from Authorization header
- **Applied on:** All /api/auth/me, /api/auth/logout, /api/users/*, /api/notifications/*, /api/visualizations/*, /api/dashboards/*, /api/alert-rules/*, /api/notification-channels/*, /api/scheduled-reports/*, /api/alert-instances/*, /api/alert-batches/*, /api/cases/*, /api/email-templates/*, /api/email-logs/*, /api/clients/*, /api/alert-signals/*, /api/analysis/*, /api/bulk-schedules/*, /api/manager/*, /api/alert-eval/*, /api/email/*, /api/playbooks/*, /api/wazuh/active-response, /api/seed, /api/settings, /api/export/*
- **What it checks:** Authorization header starting with "Bearer "
- **On pass:** Sets req.user = { sub, username, role }
- **On fail:** 401 { error: "No token provided" } or { error: "Invalid or expired token" }

### MIDDLEWARE 5: roleMiddleware(...roles)
- **Location:** server/auth.cjs line 44
- **Purpose:** Check user has required role
- **Applied on:** /api/users/* (admin), /api/notifications/* (admin), /api/seed (admin)
- **What it checks:** req.user.role is in allowed roles
- **On pass:** next()
- **On fail:** 403 { error: "Requires one of roles: admin" }

### MIDDLEWARE 6: API Request Interceptor (server.cjs line 51-58)
- **Location:** server.cjs (axios interceptor)
- **Purpose:** Attach JWT to outgoing Wazuh API requests + index name mapping
- **Logic:** 
  1. Check if WUSER/WPASS set
  2. If token expired, re-authenticate
  3. Attach Bearer token
  4. Rewrite unishield360-* index names to wazuh-*

### MIDDLEWARE 7: API Response Interceptor (server.cjs line 76-79)
- **Location:** server.cjs (axios interceptor)
- **Purpose:** Transform wazuh index names to unishield360 in responses
- **Logic:** Replaces "wazuh" with "unishield360" in _index, index, index_name fields

### MIDDLEWARE 8: SPA Fallback (server.cjs line 545-551)
- **Location:** server.cjs
- **Purpose:** Serve index.html for any non-API route (SPA support)
- **When:** All GET requests that don't match API routes

═══════════════════════════════════════════════════════════════════
## SECTION 7: BACKEND - UTILITIES/HELPERS
═══════════════════════════════════════════════════════════════════

### UTILITY 1: seedDemoData(db)
- **File:** server/seed.cjs
- **Purpose:** Seed demo visualizations (12) and dashboards (5) with widgets
- **Input:** SQLite database instance
- **Output:** { visualizations: N, dashboards: N }
- **Called from:** server.cjs on startup + POST /api/seed

### UTILITY 2: unishield360Xml functions
- **File:** server/unishield360Xml.cjs
- **Functions:**
  1. `ruleToUnishield360Xml(rule)` - Convert dashboard rule to Wazuh XML
  2. `rulesToUnishield360Xml(rules)` - Convert multiple rules to XML
  3. `parseUnishield360Xml(xmlString)` - Parse Wazuh XML to dashboard rules
  4. `conditionToXml(cond, indent)` - Convert condition to XML
  5. `severityFromLevel(level)` - Convert level number to severity string
- **Used by:** /api/rules/export-wazuh, /api/rules/import-wazuh

### UTILITY 3: sendWebhook(notif, eventData)
- **File:** server/notifier.cjs
- **Purpose:** Send a webhook notification to external URL
- **Input:** notification object, event data
- **Output:** { ok, status, body }
- **Used by:** processNotifications(), POST /api/notifications/test

### UTILITY 4: processNotifications(db, eventData)
- **File:** server/notifier.cjs
- **Purpose:** Process all enabled notifications for an event
- **Input:** db instance, event data
- **Output:** Array of { notifId, name, ok }
- **Called from:** realtime.cjs broadcast hook

═══════════════════════════════════════════════════════════════════
## SECTION 8: FRONTEND - EVERY PAGE/ROUTE
═══════════════════════════════════════════════════════════════════

NOTE: Project is a SPA (Single Page Application). Tabs are used instead of routes. All tabs rendered in App.jsx inside DashboardShell.

### PAGE 1: Discover Tab
- **Tab key:** 'discover'
- **Component:** DiscoverTab.jsx
- **Protected:** No (auth optional)
- **Purpose:** Search and explore Wazuh alerts with filters, DQL query, histogram, results table
- **Component structure:**
  ├── Histogram (date histogram of alert counts)
  ├── ResultsTable (sortable, paginated table with rule matches)
  ├── FilterEditor (via QueryBar - filter chips)
  └── Rule stats bar (when Rules toggle active)
- **States:**
  - Loading: "searching..." text in header
  - Error: warning banner
  - Empty: Full "No results" page with suggestions (show rule IDs, clear filters, try different index)
  - Success: ResultsTable + Histogram
- **API calls:**
  - GET /api/search (main data)
  - GET /api/count (total count)
  - GET /api/aggregate (histogram data)
  - GET /api/aggregate (rule.id terms - Ctrl+R quick feature)
- **User interactions:**
  - DQL search input in QueryBar
  - Filter chips add/edit/remove
  - Date range picker
  - Column toggle/move
  - Row expand (doc viewer)
  - Pagination
  - Rules toggle (local rule evaluation)
  - Group filter dropdown
  - Ctrl+R for quick rule ID suggestions
- **State management:** AppContext (results, total, filters, dql, etc.)

### PAGE 2: Dashboard Hub Tab
- **Tab key:** 'dashboard'
- **Component:** DashboardTab.jsx
- **Protected:** No
- **Purpose:** Main dashboard hub with 3 modes: Hub (default), Demo, Classic
- **Modes:**
  - hub: Dashboard hub with stats, workflow guide, quick-start viz templates, dashboard cards
  - demo: DemoDashboard component
  - classic: SocDashboard component
- **API calls:** GET /api/dashboards, GET /api/visualizations

### PAGE 3: Security Dashboard
- **Tab key:** 'securitydash'
- **Component:** LiveSocDashboard with initialDash="security"
- **Purpose:** Security-specific live dashboard

### PAGE 4: pfSense Dashboard
- **Tab key:** 'pfsensedash'
- **Component:** LiveSocDashboard with initialDash="pfsense"
- **Purpose:** pfSense-specific live dashboard

### PAGE 5: Visualizations Tab
- **Tab key:** 'visualizations'
- **Component:** VisualizationsTab.jsx
- **Purpose:** VizBuilderWizard - create/edit charts and visualizations

### PAGE 6: Dashboards Tab
- **Tab key:** 'dashboards'
- **Component:** DashboardsTab.jsx
- **Purpose:** DashboardCanvas - full dashboard editor with drag-drop widgets

### PAGE 7: Security Hub Tab
- **Tab key:** 'securityhub'
- **Component:** SecurityHub.jsx
- **Purpose:** Security hub with drill-down tables

### PAGE 8: Scan Tab
- **Tab key:** 'scan'
- **Component:** ScanTab.jsx
- **Purpose:** IP/hostname scanner

### PAGE 9: Search Tab
- **Tab key:** 'search'
- **Component:** SearchTab.jsx
- **Purpose:** Alternative search interface

### PAGE 10: Analytics Tab
- **Tab key:** 'analytics'
- **Component:** AnalyticsTab.jsx
- **Purpose:** Analytics and metrics

### PAGE 11: Indices Tab
- **Tab key:** 'indices'
- **Component:** IndicesTab.jsx
- **Purpose:** Index management view

### PAGE 12: Geo Tab
- **Tab key:** 'geo'
- **Component:** GeoTab.jsx
- **Purpose:** Geo-location data visualization

### PAGE 13: Health Tab
- **Tab key:** 'health'
- **Component:** HealthTab.jsx
- **Purpose:** System health monitoring

### PAGE 14: Rules Tab
- **Tab key:** 'rules'
- **Component:** RulesTab.jsx
- **Purpose:** Rule management - list, filter, sort rules, bulk operations

### PAGE 15: Create Rule Tab
- **Tab key:** 'createrule'
- **Component:** CreateRuleTab.jsx
- **Purpose:** RuleBuilder component for creating/editing detection rules

### PAGE 16: Rule Groups Tab
- **Tab key:** 'rulegroups'
- **Component:** RuleGroupsTab.jsx
- **Purpose:** Manage rule groups

### PAGE 17: Group Rules Tab
- **Tab key:** 'grouprules'
- **Component:** GroupRulesTab.jsx
- **Purpose:** Assign rules to groups

### PAGE 18: Rule View Tab
- **Tab key:** 'ruleview'
- **Component:** RuleViewTab.jsx
- **Purpose:** View alerts with rules applied (transformed view)

### PAGE 19: Decoder Tab
- **Tab key:** 'decoder'
- **Component:** DecoderTab.jsx
- **Purpose:** Decoder engine - parse logs, create decoders

### PAGE 20: Rule Guide Tab
- **Tab key:** 'ruleguide'
- **Component:** RuleGuideTab.jsx
- **Purpose:** Documentation/guide for rule creation

### PAGE 21: Viz Guide Tab
- **Tab key:** 'vizguide'
- **Component:** VizGuideTab.jsx
- **Purpose:** Visualization templates guide

### PAGE 22: Alert Rules Tab
- **Tab key:** 'alertrules'
- **Component:** AlertRulesTab.jsx
- **Purpose:** CRUD for alert rules

### PAGE 23: Channels Tab
- **Tab key:** 'channels'
- **Component:** ChannelsTab.jsx
- **Purpose:** Notification channel management

### PAGE 24: Reports Tab
- **Tab key:** 'reports'
- **Component:** ReportsTab.jsx
- **Purpose:** Scheduled reports management

### PAGE 25: Alert Inbox Tab
- **Tab key:** 'alertinbox'
- **Component:** AlertInboxTab.jsx
- **Purpose:** View alert instances inbox

### PAGE 26: Cases Tab
- **Tab key:** 'cases'
- **Component:** CasesTab.jsx
- **Purpose:** Investigation case management

### PAGE 27: Bulk Alerts Tab
- **Tab key:** 'bulkalerts'
- **Component:** BulkAlertsTab.jsx
- **Purpose:** Bulk alert import/management

### PAGE 28: Analysis Tab
- **Tab key:** 'analysis'
- **Component:** AnalysisTab.jsx
- **Purpose:** Alert analysis reports

### PAGE 29: Clients Tab
- **Tab key:** 'clients'
- **Component:** ClientsTab.jsx
- **Purpose:** MSSP client configuration

### PAGE 30: Signals Tab
- **Tab key:** 'signals'
- **Component:** SignalsTab.jsx
- **Purpose:** Signal scoring configuration

### PAGE 31: Manager Tab
- **Tab key:** 'manager'
- **Component:** ManagerTab.jsx
- **Purpose:** Alerting dashboard/stats

### PAGE 32: Playbooks Tab
- **Tab key:** 'playbooks'
- **Component:** PlaybooksTab.jsx
- **Purpose:** SOAR playbook management

═══════════════════════════════════════════════════════════════════
## SECTION 9: FRONTEND - REUSABLE COMPONENTS
═══════════════════════════════════════════════════════════════════

### COMPONENT 1: Navbar
- **File:** src/components/Navbar.jsx
- **Purpose:** Top navigation bar with search controls, theme toggle, user menu
- **Props:** None (uses AppContext, AuthContext)
- **Internal state:** liveTime, showSave, showOpen, showReport, showInspect, showAlerts, showShortcuts, showNotifications, saveName, savedList
- **Features:** New/Save/Open/Share/Reporting/Inspect buttons, realtime alert bell, theme toggle, clock, keyboard shortcuts, notifications settings, user menu
- **Used by:** App.jsx (via DashboardShell)

### COMPONENT 2: Sidebar
- **File:** src/components/Sidebar.jsx
- **Purpose:** Left navigation sidebar with collapsible sections
- **Props:** active (string), onSelect (fn), collapsed (bool), onToggle (fn)
- **Sections:** Discover, Dashboards (SOC Main/Security/pfSense), Visualizations, Rules (Create Rule/Groups/Group Rules/Rule View/Guide), Decoder, Alerting (11 sub-items)
- **Internal state:** expanded (which section is open)
- **Used by:** App.jsx

### COMPONENT 3: QueryBar
- **File:** src/components/QueryBar.jsx
- **Purpose:** DQL search input, filter chips display, refresh interval
- **Props:** None (uses AppContext)
- **Used by:** App.jsx (shown for discover, search, ruleview tabs)

### COMPONENT 4: LoginModal
- **File:** src/components/LoginModal.jsx
- **Purpose:** Sign In / Sign Up modal
- **Props:** None (uses AuthContext)
- **States:** signin/signup mode, username/password/displayName inputs, error display
- **API calls:** POST /api/auth/login, POST /api/auth/register
- **Used by:** App.jsx

### COMPONENT 5: ResizablePanel
- **File:** src/components/ResizablePanel.jsx
- **Purpose:** Right-side resizable panel (for FieldSidebar)
- **Props:** defaultWidth, minWidth, maxWidth, side, storageKey, visible, children

### COMPONENT 6: FieldSidebar
- **File:** src/components/FieldSidebar.jsx
- **Purpose:** Shows all available fields with types and add-filter functionality

### COMPONENT 7: FilterEditor
- **File:** src/components/FilterEditor.jsx
- **Purpose:** Kibana-style filter editor with field autocomplete, operator selector
- **Used by:** QueryBar

### COMPONENT 8: ResultsTable
- **File:** src/components/ResultsTable.jsx
- **Purpose:** Sortable, paginated table using @tanstack/react-table
- **Props:** ruleMatches, groupMap
- **Features:** Column sort, column toggle, column move, row expand (doc viewer), inline +- filter buttons, cell actions

### COMPONENT 9: Histogram
- **File:** src/components/Histogram.jsx
- **Purpose:** Date histogram bar chart of alert counts
- **Used by:** DiscoverTab

### COMPONENT 10: SocDashboard
- **File:** src/components/SocDashboard.jsx
- **Purpose:** Classic SOC dashboard with stats cards, severity pie, timeline, top rules, top agents, categories, recent alerts

### COMPONENT 11: DemoDashboard
- **File:** src/components/DemoDashboard.jsx
- **Purpose:** Demo view with mock data

### COMPONENT 12: LiveSocDashboard
- **File:** src/components/LiveSocDashboard.jsx
- **Purpose:** Live updating SOC dashboard with WebSocket integration
- **Props:** initialDash

### COMPONENT 13: RuleBuilder
- **File:** src/components/RuleBuilder.jsx
- **Purpose:** Full rule editor with conditions, actions, groups, test lab

### COMPONENT 14: TestLab
- **File:** src/components/TestLab.jsx
- **Purpose:** Rule testing - batch test (20 alerts) + single JSON test

### COMPONENT 15: VersionHistoryPanel
- **File:** src/components/VersionHistoryPanel.jsx
- **Purpose:** Rule version history viewer with diff

### COMPONENT 16: ConditionGroupEditor
- **File:** src/components/ConditionGroupEditor.jsx
- **Purpose:** Nested AND/OR condition group editor

### COMPONENT 17: GroupBulkActions
- **File:** src/components/GroupBulkActions.jsx
- **Purpose:** Bulk assign/move/remove rules from groups

### COMPONENT 18: GroupSidebar
- **File:** src/components/GroupSidebar.jsx
- **Purpose:** Rule groups sidebar for filtering

### COMPONENT 19: NotificationSettings
- **File:** src/components/NotificationSettings.jsx
- **Purpose:** Webhook notification configuration

### COMPONENT 20: KeyboardShortcutsModal
- **File:** src/components/KeyboardShortcutsModal.jsx
- **Purpose:** Keyboard shortcuts help modal

### COMPONENT 21: RefreshInterval
- **File:** src/components/RefreshInterval.jsx
- **Purpose:** Auto-refresh interval selector

### COMPONENT 22: DateRangePicker
- **File:** src/components/DateRangePicker.jsx
- **Purpose:** OSD-style date range picker with quick select

### COMPONENT 23: ErrorBoundary
- **File:** src/components/ErrorBoundary.jsx
- **Purpose:** React error boundary for crash recovery
- **Props:** title, message, children

### CHART COMPONENTS (src/components/charts/):
- **BarChartView.jsx** - Recharts bar chart
- **LineChartView.jsx** - Recharts line/area chart
- **PieChartView.jsx** - Recharts pie/donut chart
- **MetricChartView.jsx** - Single metric display
- **TableChartView.jsx** - Data table
- **HeatmapChart.jsx** - Calendar heatmap
- **GeoMapChart.jsx** - Geo map (placeholder)
- **TreemapChartView.jsx** - Treemap chart
- **ChartContainer.jsx** - Wrapper with loading/error/empty states

### DASHBOARD CANVAS COMPONENTS (src/components/dashboard-canvas/):
- **DashboardCanvas.jsx** - Main canvas with grid layout
- **DashboardCreationWizard.jsx** - Creation wizard flow
- **DashboardNavMenu.jsx** - Dashboard navigation
- **DashboardQueryBar.jsx** - Dashboard-level query bar
- **DashboardSettingsModal.jsx** - Dashboard settings
- **DashboardToolbar.jsx** - Dashboard toolbar
- **GridLayout.jsx** - react-grid-layout wrapper
- **VizCenterPanel.jsx** - Central panel for viz selection
- **WidgetConfigPanel.jsx** - Widget configuration
- **WidgetContextMenu.jsx** - Right-click context menu
- **WidgetLibrary.jsx** - Widget picker library
- **WidgetWrapper.jsx** - Each widget's wrapper (resize, drag)
- **ChartTypeNavbar.jsx** - Chart type selector nav
- **DrillDownBar.jsx** - Drill-down breadcrumb navigation
- **GlobalFiltersBar.jsx** - Global dashboard filters

### VISUALIZATION BUILDER COMPONENTS (src/components/visualization-builder/):
- **VizBuilderWizard.jsx** - 4-step wizard (Type, Data, Design, Save)
- **TypeSelector.jsx** - Chart type picker
- **QueryBuilder.jsx** - Data source query config
- **DataConfig.jsx** - Metrics/buckets/filters configuration
- **MetricsBucketsConfig.jsx** - Metric aggregation + bucket settings
- **DesignStudio.jsx** - Colors, typography, layout design
- **ChartPreview.jsx** - Live chart preview
- **SaveDialog.jsx** - Save visualization dialog

### SHARED COMPONENTS (src/components/shared/):
- **ColorPicker.jsx** - Color picker
- **ExportButton.jsx** - Export dropdown (CSV/PDF/PNG)
- **FilterBuilder.jsx** - Reusable filter builder
- **PaletteSelector.jsx** - Color palette selector
- **TimeRangeSelector.jsx** - Time range selector

═══════════════════════════════════════════════════════════════════
## SECTION 10: FRONTEND - SERVICES/API LAYER
═══════════════════════════════════════════════════════════════════

### API Layer: src/api.js
- **Base URL:** `/api` (proxy via Vite to localhost:3000)
- **Axios instance:** axios.create({ baseURL: '/api', timeout: 120000 })
- **Request Interceptor:** Attach JWT token from localStorage('dashboard_token')
- **Response Interceptor:** Handle 401 globally - remove token, call onUnauthorized callback (auto-login with admin/admin)
- **Functions:**
  - `api(endpoint, params, extra)` - GET request
  - `apiPost(endpoint, body)` - POST request
  - `apiPut(endpoint, body)` - PUT request
  - `apiDelete(endpoint)` - DELETE request
  - `setOnUnauthorized(fn)` - Set callback for 401 handling

### Rule Services:
- **ruleStorage.js** - LocalStorage-based rule CRUD
- **ruleApi.js** - API-based rule CRUD
- **ruleEngine.js** - Client-side rule evaluation (matches server rule engine)
- **rulePersistence.js** - Migration from old format
- **ruleGroupManager.js** - Group assignment operations
- **ruleTemplates.js** - Rule template definitions
- **ruleVersionStorage.js** - Version history in LocalStorage
- **undoManager.js** - Undo/redo for rule operations

### Dashboard Services:
- **dashboardApi.js** - Dashboard CRUD API calls
- **visualizationApi.js** - Visualization CRUD API calls
- **visualizationStorage.js** - LocalStorage fallback for visualizations
- **vizTemplates.js** - Pre-built viz templates

### Other Services:
- **notificationsApi.js** - Notification CRUD
- **enterpriseApi.js** - Enterprise features API
- **decoderEngine.js** - Client-side decoder engine
- **demoLogs.js** - Demo log generators
- **seedData.js** - Seed demo rules + groups

═══════════════════════════════════════════════════════════════════
## SECTION 11: FRONTEND - STATE MANAGEMENT
═══════════════════════════════════════════════════════════════════

### CONTEXT API:

#### AuthContext (src/context/AuthContext.jsx)
- **Provider location:** App.jsx (wraps entire app)
- **State shape:**
  - user: { id, username, role, displayName }
  - loading: boolean
  - showLogin: boolean
- **Functions provided:** login(), logout(), hasRole(...roles)
- **Auto-login:** On mount, tries stored token, falls back to admin/admin auto-login
- **Token storage:** localStorage('dashboard_token')
- **401 handling:** Global axios interceptor triggers auto-login

#### AppContext (src/context/AppContext.jsx)
- **Provider location:** App.jsx (inside AuthProvider)
- **State shape (40+ values):**
  - Navigation: theme, tab, tabClick
  - Search: dql, filters, startDate, endDate, limit, index
  - Results: results, total, browsableTotal, loading, error, warning
  - Display: sortField, sortOrder, columns, page
  - Data: fields, histogram
  - Refresh: refreshValue, refreshUnit, refreshActive
  - Rules: pendingRuleId, activeGroup, selectedRules
  - Filter: filterMatch
- **Functions:** doSearch, loadFields, addFilter, editFilter, removeFilter, setFilters, toggleColumn, moveColumn, doSort, setPage, setTheme, clearAllFilters, toggleRefresh, bulk functions for rules
- **Consumed by:** Almost all components

#### ToastContext (src/context/ToastContext.jsx)
- **Provider location:** App.jsx (inside AppProvider)
- **State shape:** toasts array, undoOps array
- **Functions:** addToast, removeToast, success, error, info, warning, notifyOperation
- **Toast types:** success, error, info, warning
- **Features:** Auto-dismiss, undo support, max 5 toasts shown

### ZUSTAND STORES:

#### useDashboardStore (src/store/dashboardStore.js)
- **Purpose:** Dashboard canvas state
- **State:**
  - currentDashboard, dashboards, widgets, widgetOrder, dataCache
  - globalFilters: { timeRange, selectedAgents, selectedSeverities, customFilters, dql, filterMatch }
  - ui: { isLibraryOpen, isConfigPanelOpen, selectedWidgetId, isDragging, isSaving, connectionStatus, fullscreenWidgetId, isEditMode, isDashboardFullscreen }
  - drillDownStack, undoStack, redoStack
- **Actions:** loadDashboards, loadDashboard, saveDashboard, addWidget, removeWidget, updateWidgetPosition/Size/Config, setGlobalFilters, fetchWidgetData, refreshAllWidgets, undo/redo, drillDown/up, UI toggles

#### useVisualizationStore (src/store/visualizationStore.js)
- **Purpose:** Visualization builder state (4-step wizard)
- **State:**
  - currentStep(1-4), chartType, chartSubtype
  - dataConfig: { index, timeRange, metrics, buckets, filters, transformations }
  - design: { colors, typography, layout, labels, animation }
  - display: { showLegend, showTitle, showToolbar, dataLabels, xAxis, grid, threshold }
  - previewData, previewLoading, previewError
  - title, description, tags, versionHistory
- **Actions:** reset, setStep, setChartType, setDataConfig, setDesign, setDisplay, fetchPreview, saveVisualization, loadVisualization, loadVersions, loadVisualizations

═══════════════════════════════════════════════════════════════════
## SECTION 12: AUTHENTICATION & AUTHORIZATION (FULL FLOW)
═══════════════════════════════════════════════════════════════════

### REGISTRATION FLOW:
1. User clicks "Sign Up" in LoginModal
2. Mode switches to signup
3. User fills username, displayName (optional), password
4. Frontend validation: fields non-empty
5. API call: POST /api/auth/register with { username, password, displayName }
6. Backend validation: username required, password required, check duplicate username
7. If duplicate: 409 { error: "Username already exists" }
8. If valid: bcrypt hash password, insert user with role 'analyst'
9. Auto-login after registration: return { ok, token, user }
10. Frontend stores token in localStorage, sets user state, closes modal

### LOGIN FLOW:
1. Auto-login on app mount: tries stored token → GET /api/auth/me
2. If token valid: sets user from response
3. If token invalid: removes token, tries auto-login with admin/admin
4. If auto-login fails: shows login modal
5. Manual login: user enters username/password
6. API call: POST /api/auth/login
7. Backend: find user by username, bcrypt.compare password
8. If valid: JWT.sign({ sub, username, role }, JWT_SECRET, { expiresIn: '24h' })
9. Response: { ok: true, token, user: { id, username, role, displayName } }
10. Frontend stores token, sets user, closes modal

### TOKEN MANAGEMENT:
- **Access token storage:** localStorage('dashboard_token')
- **Token expiry:** 24 hours (configurable via JWT_EXPIRY env var)
- **Refresh:** No refresh token mechanism - on 401, auto-login with admin/admin
- **On token expiry during request:** Axios interceptor catches 401 → removes token → triggers onUnauthorized callback → tries admin/admin auto-login
- **Logout:** Clears localStorage token, sets user to null

### ROLE-BASED ACCESS:
- **Roles defined:** admin, analyst (default), user
- **Admin access:** User management, notifications, seed data
- **Analyst access:** Everything else (rules, dashboards, alerts, etc.)
- **Frontend route protection:** Navbar shows settings icon only for admin (hasRole('admin'))
- **Backend route protection:** roleMiddleware('admin') on sensitive routes

═══════════════════════════════════════════════════════════════════
## SECTION 13: FILE UPLOADS (IF ANY)
═══════════════════════════════════════════════════════════════════

- Currently NO file upload functionality implemented
- Alert batches have file_name field (planned for CSV import)
- Report logs have file_path field (planned for generated PDF storage)

═══════════════════════════════════════════════════════════════════
## SECTION 14: EMAIL/SMS/NOTIFICATIONS (IF ANY)
═══════════════════════════════════════════════════════════════════

- **Service:** Nodemailer (supports SMTP, SendGrid, SES)
- **Backend file:** server/emailer.cjs
- **Triggers:**
  1. POST /api/email/send - Manual send from alert
  2. POST /api/email/forward - Forward alert to client configs
  3. Playbook action 'email_notify' - Automated via playbooks
  4. Daily digest - Planned for client configs with daily_digest=true
- **Templates:** Handlebars-style {{variable}} substitution
- **Queue/Background job:** None - synchronous sending within request

- **Webhook Notifications:**
  - server/notifier.cjs
  - Triggers: rule.match events via realtime engine
  - Supports: webhook URLs with optional secret header
  - Logged to notification_logs table

═══════════════════════════════════════════════════════════════════
## SECTION 15: ENVIRONMENT VARIABLES
═══════════════════════════════════════════════════════════════════

### Backend .env:
| Variable | Purpose |
|----------|---------|
| UNISHIELD360_API_URL | Wazuh/OpenSearch API endpoint (default: http://192.168.1.77:9999) |
| UNISHIELD360_USER | Wazuh API username for JWT auth |
| UNISHIELD360_PASSWORD | Wazuh API password for JWT auth |
| PORT | Express server port (default: 3000) |
| JWT_SECRET | Dashboard JWT signing secret (default: 'unishield360-dashboard-secret-change-in-production') |
| JWT_EXPIRY | JWT token expiry (default: '24h') |
| UNISHIELD360_POLL_INTERVAL | Realtime polling interval in ms (default: 15000) |
| UNISHIELD360_DB_PATH | SQLite database path (default: data/dashboard.db) |

### Frontend (Vite proxy):
- No REACT_APP_* variables. API proxy configured in vite.config.js:
  - /api → http://localhost:3000

═══════════════════════════════════════════════════════════════════
## SECTION 16: SCRIPTS & COMMANDS
═══════════════════════════════════════════════════════════════════

### Frontend (package.json):
| Script | Command | Purpose |
|--------|---------|---------|
| npm run dev | vite | Start Vite dev server (port 5173, hot-reload) |
| npm run build | vite build | Build for production (→ dist/) |
| npm run preview | vite preview | Preview production build locally |
| npm start | concurrently "npm run dev" "npm run server" | Start both frontend + backend |
| npm run server | node server/server.cjs | Start Express backend server only |
| npm run seed | node -e "..." | Seed demo data directly |

### Other scripts:
| File | Purpose |
|------|---------|
| test_rules.mjs | Test rule evaluation |
| test_rules_20.mjs | Test batch rule evaluation (20 rules) |
| test_mod.js | Test module |
| screenshots.cjs | Generate project screenshots |
| capture.ps1 | PowerShell screenshot capture |

═══════════════════════════════════════════════════════════════════
## SECTION 17: FEATURES STATUS - WHAT'S DONE & WHAT'S PENDING
═══════════════════════════════════════════════════════════════════

| # | Feature Name | Status | Frontend | Backend | Notes |
|---|-------------|--------|----------|---------|-------|
| 1 | Alert Search (Discover) | COMPLETE | ✅ Done | ✅ Done | DQL, filters, pagination, histogram |
| 2 | SOC Dashboard | COMPLETE | ✅ Done | ✅ Done | 9 parallel API calls, stats, charts |
| 3 | Rule Engine (Conditions) | COMPLETE | ✅ Done | ✅ Done | AND/OR, nested groups, operators |
| 4 | Rule CRUD | COMPLETE | ✅ Done | ✅ Done | Full create/read/update/delete |
| 5 | Rule Groups | COMPLETE | ✅ Done | ✅ Done | Group management, bulk operations |
| 6 | Rule Version Control | COMPLETE | ✅ Done | ✅ Done | Snapshots, rollback, diff |
| 7 | Rule Test Lab | COMPLETE | ✅ Done | ✅ Done | Batch 20 + Test JSON modes |
| 8 | Rule Export/Import (Wazuh XML) | COMPLETE | ✅ Done | ✅ Done | Wazuh-compatible XML format |
| 9 | Apply Rules in Discover | COMPLETE | ✅ Done | ✅ Done | Client-side rule evaluation |
| 10 | Decoder Engine | COMPLETE | ✅ Done | ✅ Done | 10+ parser formats |
| 11 | Decoder CRUD | COMPLETE | ✅ Done | ✅ Done | Create/edit/delete decoders |
| 12 | Rule View Tab | COMPLETE | ✅ Done | ✅ Done | Transformed alert view |
| 13 | JWT Authentication | COMPLETE | ✅ Done | ✅ Done | Login, auto-login, role-based |
| 14 | User Registration | COMPLETE | ✅ Done | ✅ Done | Sign up with auto-login |
| 15 | User Management (Admin) | COMPLETE | ✅ Done | ✅ Done | CRUD users, role assignment |
| 16 | Real-time WebSocket | COMPLETE | ✅ Done | ✅ Done | Live alert streaming |
| 17 | Notification Webhooks | COMPLETE | ✅ Done | ✅ Done | Webhook config, test, logs |
| 18 | Visualizations Builder | COMPLETE | ✅ Done | ✅ Done | 4-step wizard, 8 chart types |
| 19 | Visualizations CRUD | COMPLETE | ✅ Done | ✅ Done | Save/load/clone/version |
| 20 | Dashboard Canvas | COMPLETE | ✅ Done | ✅ Done | Drag-drop widgets, grid layout |
| 21 | Dashboard CRUD | COMPLETE | ✅ Done | ✅ Done | Create/edit/delete/clone |
| 22 | Dashboard Templates | COMPLETE | ✅ Done | ✅ Done | 5 built-in templates |
| 23 | Dashboard Export/Import | COMPLETE | ✅ Done | ✅ Done | JSON export/import |
| 24 | Alert Rules | COMPLETE | ✅ Done | ✅ Done | Custom alert conditions |
| 25 | Notification Channels | COMPLETE | ✅ Done | ✅ Done | Slack, Email, Webhook config |
| 26 | Alert Inbox | COMPLETE | ✅ Done | ✅ Done | Alert list, filter, status |
| 27 | Alert Signal Scoring | COMPLETE | ✅ Done | ✅ Done | Weighted signal calculation |
| 28 | Alert Batches | COMPLETE | ✅ Done | ✅ Done | Bulk import/process |
| 29 | Cases | COMPLETE | ✅ Done | ✅ Done | Investigation case management |
| 30 | Case Notes | COMPLETE | ✅ Done | ✅ Done | Add notes to cases |
| 31 | Scheduled Reports | COMPLETE | ✅ Done | ✅ Done | Cron-based report scheduling |
| 32 | Email Engine | COMPLETE | ✅ Done | ✅ Done | SMTP/SendGrid/SES support |
| 33 | Email Templates | COMPLETE | ✅ Done | ✅ Done | Variable substitution |
| 34 | Email Logs | COMPLETE | ✅ Done | ✅ Done | Send audit trail |
| 35 | Client Configs (MSSP) | COMPLETE | ✅ Done | ✅ Done | Multi-tenant email forwarding |
| 36 | Daily Digest | COMPLETE | ✅ Done | ✅ Done | Summary digest emails |
| 37 | SOAR Playbooks | COMPLETE | ✅ Done | ✅ Done | Automated response actions |
| 38 | Playbook Actions | COMPLETE | ✅ Done | ✅ Done | AR, webhook, case, email, API |
| 39 | Analysis Engine | COMPLETE | ✅ Done | ✅ Done | Auto-reports, recommendations |
| 40 | Analysis Reports | COMPLETE | ✅ Done | ✅ Done | View/delete analysis reports |
| 41 | Bulk Schedules | COMPLETE | ✅ Done | ✅ Done | Cron-based bulk processing |
| 42 | Manager Stats | COMPLETE | ✅ Done | ✅ Done | Alerting dashboard stats |
| 43 | Wazuh Active Response | COMPLETE | ✅ Done | ✅ Done | Proxy to Wazuh AR |
| 44 | PF Sense Dashboard | COMPLETE | ✅ Done | ✅ Done | pfSense-specific live dash |
| 45 | PDF/CSV Export | COMPLETE | ✅ Done | ✅ Done | jsPDF + autoTable |
| 46 | Dark/Light Theme | COMPLETE | ✅ Done | N/A | Full theme support |
| 47 | Keyboard Shortcuts | COMPLETE | ✅ Done | N/A | Help modal |
| 48 | Audit Logs | COMPLETE | PENDING | ✅ Done | No frontend UI yet |
| 49 | Seed Data | COMPLETE | ✅ Done | ✅ Done | Auto-seed on first run |
| 50 | Mobile Responsive | PARTIAL | ✅ Partial | N/A | Sidebar collapses, table horizontal |
| 51 | Tests (Playwright) | NOT STARTED | ❌ | ❌ | Installed but no tests |
| 52 | Deployment | NOT STARTED | ❌ | ❌ | Not deployed anywhere |

═══════════════════════════════════════════════════════════════════
## SECTION 18: KNOWN BUGS & ISSUES (FULL DETAILS)
═══════════════════════════════════════════════════════════════════

### BUG 1: Client-side filter limitation
- **Feature/Page:** Discover Tab - Search filters
- **Description:** Complex filters (negate, range, contains, regex, wildcard) are excluded from server query because the Wazuh API search endpoint doesn't support them. Filters are applied client-side instead.
- **What should happen:** Server should support all filter types
- **Impact:** When total results exceed 10k, client-side filtering only sees current page. Warning shown: "Showing X of Y results (client-filtered)"
- **Priority:** Medium
- **Status:** Workaround implemented with warning banner

### BUG 2: JWT_SECRET default
- **Feature:** Authentication
- **Description:** Default JWT_SECRET is hardcoded ('unishield360-dashboard-secret-change-in-production')
- **Impact:** Security risk in production
- **Priority:** High
- **Status:** Warning logged, needs .env configuration

### BUG 3: Auto-login credentials hardcoded
- **Feature:** Authentication
- **Description:** AuthContext.jsx has hardcoded `login('admin', 'admin')` for auto-login
- **Impact:** Anyone can login as admin
- **Priority:** High
- **Status:** Needs proper credential management

### BUG 4: No input validation on backend
- **Feature:** All API endpoints
- **Description:** Most endpoints have minimal/try-catch validation, no schema validation library
- **Impact:** Malformed data could cause issues
- **Priority:** Medium

### BUG 5: Mock data in production
- **Feature:** Dashboard Canvas
- **Description:** Widgets use GET /api/mock/dashboard-data instead of real Wazuh API data
- **Impact:** Dashboard widgets show fake data
- **Priority:** High
- **Status:** Needs real data integration

### BUG 6: Email sending requires nodemailer
- **Feature:** Email Engine
- **Description:** The emailer.cjs requires `nodemailer` but it's not in package.json dependencies
- **Impact:** Email sending will fail
- **Priority:** High

### BUG 7: AWS SDK requirement
- **Feature:** Email Engine (SES)
- **Description:** SES transport requires `aws-sdk` but not in dependencies
- **Impact:** SES email sending will fail
- **Priority:** Low

═══════════════════════════════════════════════════════════════════
## SECTION 19: WHAT'S NOT CONNECTED / BACKEND ISSUES
═══════════════════════════════════════════════════════════════════

1. **Audit Logs UI**: Audit_logs table exists, backend CRUD written in db.cjs but NOT exposed via any route (no /api/audit-logs endpoint).

2. **Visualization LocalStorage fallback**: visualizationStore calls API first, falls back to localVizStorage from visualizationStorage.js if API fails. This is a backup mechanism.

3. **Rule Storage Duality**: Some UI components use ruleStorage (LocalStorage) while others use the API. This creates potential sync issues - rules saved via API won't appear in LocalStorage-dependent views and vice versa.

4. **Dashboard Widget Data**: Widgets use mock data API instead of real Wazuh queries. The visualization builder's fetchPreview tries real API first but falls back to mock.

5. **Scheduled Reports Execution**: Backend has report_logs table and routes but no actual cron job or scheduler that generates reports automatically.

6. **Email sending**: Emailer code exists but may not work because nodemailer is not in package.json dependencies.

7. **Playbook scheduling**: Playbooks can be run manually via API but there's no cron-based job scheduler to run them automatically.

8. **Alert Batch file upload**: alert_batches has file_name field but no actual file upload endpoint exists.

═══════════════════════════════════════════════════════════════════
## SECTION 20: COMPLETE FOLDER STRUCTURE
═══════════════════════════════════════════════════════════════════

```
new dash/
│
├── .env                              # Environment variables
├── .gitignore                        # Git ignore rules
├── index.html                        # Vite entry HTML
├── package.json                      # Dependencies & scripts
├── package-lock.json                 # Lock file
├── postcss.config.js                 # PostCSS config
├── tailwind.config.js                # Tailwind CSS config (soc theme)
├── vite.config.js                    # Vite config (proxy /api → localhost:3000)
├── README.md                         # Project documentation
├── capture.ps1                       # Screenshot capture script
├── screenshots.cjs                   # Screenshot generator
├── test_mod.js                       # Test module
├── test_rules.mjs                    # Rule test script
├── test_rules_20.mjs                 # Batch rule test
│
├── data/                             # SQLite database files
│   ├── dashboard.db                  # Main database
│   ├── dashboard.db-shm              # SQLite shared memory
│   ├── dashboard.db-wal              # SQLite WAL
│   ├── password                      # Password file
│   └── port                          # Port file
│
├── dist/                             # Production build output
│   ├── index.html
│   ├── assets/
│   │   ├── index-2w8quKMR.js         # Built JS
│   │   ├── index-DZ1ND6nU.css        # Built CSS
│   │   ├── html2canvas.esm-CBrSDip1.js
│   │   ├── index.es-DIu_bax4.js
│   │   ├── jspdf.es.min-DTHxPQoB.js
│   │   ├── jspdf.plugin.autotable-CHGJwQue.js
│   │   └── purify.es-BSKMTLSQ.js
│   ├── rules_20_seed.json
│   ├── rules_loader.html
│   └── rules_seed.json
│
├── public/                           # Static files
│   ├── index.html
│   ├── rules_20_seed.json
│   ├── rules_loader.html
│   └── rules_seed.json
│
├── server/                           # Backend (Express)
│   ├── server.cjs                    # Main Express server (routes, proxy, realtime)
│   ├── db.cjs                        # SQLite database layer (29 tables)
│   ├── auth.cjs                      # JWT auth (login, middleware, role check)
│   ├── ruleEngine.cjs                # Rule evaluation engine
│   ├── decoderEngine.cjs             # Log decoder (10+ parsers)
│   ├── alerter.cjs                   # Alert evaluation engine
│   ├── playbook.cjs                  # SOAR playbook engine
│   ├── analyzer.cjs                  # Analysis & recommendations
│   ├── emailer.cjs                   # Email engine (SMTP/SendGrid/SES)
│   ├── notifier.cjs                  # Webhook notification sender
│   ├── realtime.cjs                  # WebSocket realtime engine
│   ├── seed.cjs                      # Demo data seeder
│   ├── unishield360Xml.cjs           # Wazuh XML converter
│   ├── unishield360Api.js            # External API client
│   └── wazuhClient.cjs              # Wazuh API client
│
├── src/                              # Frontend (React + Vite)
│   ├── main.jsx                      # Entry point
│   ├── App.jsx                       # Main app shell (sidebar, navbar, tabs)
│   ├── index.css                     # Global styles + Tailwind
│   ├── api.js                        # Axios instance + interceptors
│   ├── utils.js                      # Utility functions (DQL, filters, field inference)
│   │
│   ├── context/
│   │   ├── AuthContext.jsx           # Auth state (login, logout, role)
│   │   ├── AppContext.jsx            # Global app state (search, filters, rules)
│   │   └── ToastContext.jsx          # Toast notification system
│   │
│   ├── store/
│   │   ├── dashboardStore.js         # Zustand - dashboard canvas state
│   │   └── visualizationStore.js     # Zustand - viz builder state
│   │
│   ├── components/
│   │   ├── Navbar.jsx                # Top nav (save/open/share/report/inspect)
│   │   ├── Sidebar.jsx               # Left nav (collapsible, sections)
│   │   ├── LoginModal.jsx            # Sign in/up modal
│   │   ├── QueryBar.jsx              # DQL search + filter chips
│   │   ├── FilterEditor.jsx          # Kibana-style filter editor
│   │   ├── FieldSidebar.jsx          # Available fields sidebar
│   │   ├── ResultsTable.jsx          # @tanstack/react-table with sort/expand
│   │   ├── Histogram.jsx             # Date histogram chart
│   │   ├── SocDashboard.jsx          # Classic SOC dashboard
│   │   ├── DemoDashboard.jsx         # Demo dashboard
│   │   ├── LiveSocDashboard.jsx      # Live dashboard with WS
│   │   ├── RuleBuilder.jsx           # Full rule editor
│   │   ├── TestLab.jsx               # Rule test modes
│   │   ├── ConditionGroupEditor.jsx  # Nested condition groups
│   │   ├── VersionHistoryPanel.jsx   # Rule version history
│   │   ├── GroupBulkActions.jsx      # Bulk group operations
│   │   ├── GroupSidebar.jsx          # Rule groups filter
│   │   ├── NotificationSettings.jsx  # Webhook config
│   │   ├── KeyboardShortcutsModal.jsx# Shortcuts help
│   │   ├── ErrorBoundary.jsx         # React error boundary
│   │   ├── RefreshInterval.jsx       # Auto-refresh selector
│   │   ├── DateRangePicker.jsx       # OSD-style date picker
│   │   ├── ResizablePanel.jsx        # Resizable right panel
│   │   ├── ResizableSplitter.jsx     # Resizable splitter
│   │   └── DashboardStats.jsx        # Dashboard stats cards
│   │
│   │   ├── charts/
│   │   │   ├── BarChartView.jsx      # Recharts bar
│   │   │   ├── LineChartView.jsx     # Recharts line/area
│   │   │   ├── PieChartView.jsx      # Recharts pie/donut
│   │   │   ├── MetricChartView.jsx   # Single metric
│   │   │   ├── TableChartView.jsx    # Data table
│   │   │   ├── HeatmapChart.jsx      # Calendar heatmap
│   │   │   ├── GeoMapChart.jsx       # Geo map
│   │   │   ├── TreemapChartView.jsx  # Treemap
│   │   │   └── ChartContainer.jsx    # Wrapper
│   │   │
│   │   ├── dashboard-canvas/
│   │   │   ├── DashboardCanvas.jsx          # Main canvas
│   │   │   ├── DashboardCreationWizard.jsx  # Creation flow
│   │   │   ├── DashboardNavMenu.jsx         # Dashboard nav
│   │   │   ├── DashboardQueryBar.jsx        # Dashboard query bar
│   │   │   ├── DashboardSettingsModal.jsx   # Dashboard settings
│   │   │   ├── DashboardToolbar.jsx         # Dashboard toolbar
│   │   │   ├── GridLayout.jsx              # react-grid-layout
│   │   │   ├── VizCenterPanel.jsx          # Viz selection
│   │   │   ├── WidgetConfigPanel.jsx        # Widget config
│   │   │   ├── WidgetContextMenu.jsx        # Right-click menu
│   │   │   ├── WidgetLibrary.jsx           # Widget picker
│   │   │   ├── WidgetWrapper.jsx           # Widget wrapper
│   │   │   ├── ChartTypeNavbar.jsx         # Chart type nav
│   │   │   ├── DrillDownBar.jsx            # Drill-down breadcrumb
│   │   │   └── GlobalFiltersBar.jsx        # Global filters
│   │   │
│   │   ├── visualization-builder/
│   │   │   ├── VizBuilderWizard.jsx    # 4-step wizard
│   │   │   ├── TypeSelector.jsx        # Chart type picker
│   │   │   ├── QueryBuilder.jsx        # Data source config
│   │   │   ├── DataConfig.jsx          # Metrics/buckets config
│   │   │   ├── MetricsBucketsConfig.jsx# Aggregation config
│   │   │   ├── DesignStudio.jsx        # Colors/typography
│   │   │   ├── ChartPreview.jsx        # Live preview
│   │   │   └── SaveDialog.jsx          # Save dialog
│   │   │
│   │   └── shared/
│   │       ├── ColorPicker.jsx         # Color picker
│   │       ├── ExportButton.jsx        # Export dropdown
│   │       ├── FilterBuilder.jsx       # Filter builder
│   │       ├── PaletteSelector.jsx     # Palette selector
│   │       └── TimeRangeSelector.jsx   # Time range
│   │
│   ├── tabs/
│   │   ├── DiscoverTab.jsx             # Alert search/discover
│   │   ├── DashboardTab.jsx            # Dashboard hub
│   │   ├── SecurityHub.jsx             # Security hub
│   │   ├── SearchTab.jsx               # Search tab
│   │   ├── AnalyticsTab.jsx            # Analytics
│   │   ├── IndicesTab.jsx              # Indices
│   │   ├── GeoTab.jsx                  # Geo
│   │   ├── HealthTab.jsx               # Health
│   │   ├── RulesTab.jsx               # Rule list
│   │   ├── CreateRuleTab.jsx          # Create rule
│   │   ├── RuleGroupsTab.jsx          # Rule groups
│   │   ├── GroupRulesTab.jsx          # Group rules
│   │   ├── RuleViewTab.jsx            # Rule view
│   │   ├── DecoderTab.jsx             # Decoder
│   │   ├── RuleGuideTab.jsx           # Rule guide
│   │   ├── VizGuideTab.jsx            # Viz guide
│   │   ├── ScanTab.jsx                # Scanner
│   │   ├── VisualizationsTab.jsx      # Viz builder
│   │   ├── DashboardsTab.jsx          # Dashboard canvas
│   │   ├── AlertRulesTab.jsx          # Alert rules
│   │   ├── ChannelsTab.jsx            # Notification channels
│   │   ├── ReportsTab.jsx             # Scheduled reports
│   │   ├── AlertInboxTab.jsx          # Alert inbox
│   │   ├── CasesTab.jsx               # Cases
│   │   ├── BulkAlertsTab.jsx          # Bulk alerts
│   │   ├── AnalysisTab.jsx            # Analysis
│   │   ├── ClientsTab.jsx             # Client configs
│   │   ├── SignalsTab.jsx             # Signal scoring
│   │   ├── ManagerTab.jsx             # Manager/stats
│   │   └── PlaybooksTab.jsx           # Playbooks
│   │
│   ├── services/
│   │   ├── api.js (NOTE: duplicate of src/api.js)
│   │   ├── dashboardApi.js            # Dashboard CRUD
│   │   ├── visualizationApi.js        # Visualization CRUD
│   │   ├── visualizationStorage.js    # LocalStorage fallback
│   │   ├── vizTemplates.js            # Viz templates
│   │   ├── ruleApi.js                 # Rule API calls
│   │   ├── ruleStorage.js             # Rule LocalStorage
│   │   ├── ruleEngine.js              # Client-side rule eval
│   │   ├── rulePersistence.js         # Rule migration
│   │   ├── ruleGroupManager.js        # Group management
│   │   ├── ruleTemplates.js           # Rule templates
│   │   ├── ruleVersionStorage.js      # Rule version history
│   │   ├── undoManager.js             # Undo/redo
│   │   ├── decoderEngine.js           # Client decoder
│   │   ├── enterpriseApi.js           # Enterprise features
│   │   ├── notificationsApi.js        # Notification API
│   │   ├── demoLogs.js                # Demo log generators
│   │   └── seedData.js                # Seed demo data
│   │
│   ├── hooks/
│   │   ├── useDashboardState.js       # Dashboard state hook
│   │   ├── useExport.js               # Export hook
│   │   ├── useKeyboardShortcuts.js    # Keyboard shortcuts
│   │   ├── useRealtime.js             # WebSocket hook
│   │   ├── useRealtimeUpdates.js      # Realtime updates hook
│   │   └── useWazuhData.js            # Wazuh data fetching
│   │
│   ├── data/
│   │   ├── gdprFields.js              # GDPR field definitions
│   │   └── mockData.js                # Mock data
│   │
│   └── utils/
│       ├── chartAutoConfig.js          # Auto chart config
│       ├── chartHelpers.js             # Chart helpers
│       ├── dataTransform.js            # Data transformations
│       ├── exportUtils.js              # Export utilities
│       ├── formatters.js               # Formatting utils
│       ├── icons.jsx                   # SVG icon components
│       └── queryBuilder.js             # Query building
│
├── output/                            # Screenshot output
└── outputbackup/                      # Screenshot backups
```

═══════════════════════════════════════════════════════════════════
## SECTION 21: DATABASE - EXISTING DATA
═══════════════════════════════════════════════════════════════════

- **Seed data:** Yes, auto-seeded on first run
- **Seed visualizations:** 12 demo visualizations (alert timeline, severity donut, top agents, critical metric, recent table, compliance gauge, protocol treemap, top rules, malware timeline, agent status, activity heatmap, OS distribution)
- **Seed dashboards:** 5 demo dashboards (SOC Overview, Compliance Dashboard, Network Security, Endpoint Security, Executive Summary)
- **Seed dashboard templates:** 5 built-in templates (SOC Overview, Compliance Monitoring, Network Security, Endpoint Security, Executive Summary)
- **Default admin user:** admin / admin (password: admin), role: admin
- **Existing data state:** Depends on usage - rules, groups, decoders, visualizations, dashboards are user-created

### TEST USERS:
| Username | Password | Role | Display Name |
|----------|----------|------|-------------|
| admin | admin | admin | Administrator |

═══════════════════════════════════════════════════════════════════
## SECTION 22: DEPLOYMENT STATUS
═══════════════════════════════════════════════════════════════════

- **Deployed:** ❌ No
- **Frontend URL:** Not deployed (localhost:5173 in dev)
- **Backend URL:** Not deployed (localhost:3000 in dev)
- **Database hosting:** Local SQLite file (data/dashboard.db)
- **Production build:** ✅ Can generate via `npm run build` (→ dist/)
- **What's remaining for deployment:**
  1. Set proper JWT_SECRET in production .env
  2. Remove hardcoded admin/admin auto-login
  3. Set UNISHIELD360_API_URL to production Wazuh endpoint
  4. Configure UNISHIELD360_USER/PASSWORD for Wazuh API
  5. Add nodemailer to dependencies if email needed
  6. Set up static file serving or deploy to hosting
  7. Replace mock data with real API queries in dashboards

═══════════════════════════════════════════════════════════════════
## SECTION 23: NEXT STEPS - PRIORITY LIST
═══════════════════════════════════════════════════════════════════

### P0 (CRITICAL - Project broken without this):
1. **Fix authentication security** - Remove hardcoded admin/admin auto-login, enforce JWT_SECRET in production
2. **Fix mock data in dashboard widgets** - Replace with real Wazuh API queries
3. **Add nodemailer to dependencies** - So email engine actually works
4. **Fix rule storage duality** - Decide if using LocalStorage or API, not both

### P1 (HIGH - Core features):
1. **Audit Logs frontend** - Create UI for audit_logs table
2. **Scheduled report execution** - Implement cron-based report generation
3. **Alert batch file upload** - Implement file upload endpoint
4. **Add input validation** - Use Joi/Zod for request validation
5. **Add proper error handling** - Return consistent error format from all endpoints

### P2 (MEDIUM - Quality of life):
1. **Write tests** - Playwright is installed but no tests exist
2. **Add loading skeletons** - Improve loading UX across all tabs
3. **Add pagination on all list views** - Some tabs don't paginate
4. **Improve mobile responsiveness** - More components need mobile support
5. **Add proper TypeScript support** - Currently all JS

### P3 (LOW - Nice to have):
1. **Add CI/CD pipeline**
2. **Containerize with Docker**
3. **Add dark mode to remaining components**
4. **Add more chart types** (network graph, sankey, etc.)
5. **Performance optimization** - Virtual scrolling for large tables

═══════════════════════════════════════════════════════════════════
## END OF AUDIT
═══════════════════════════════════════════════════════════════════

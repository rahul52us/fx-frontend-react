# FX Management Platform — Product Showcase & Website Context

> **Purpose of this document:** This file provides complete product context, feature details, workflows, and messaging highlights for building the official website product showcase page for the **FX Management Tool**.

---

## 1. Product Overview

The **FX Management Platform** is an enterprise-grade **Foreign Exchange (FX) Treasury, Exposure, and Hedging Management System** built for exporters, importers, corporate treasury teams, and FX advisory firms.

It replaces fragmented spreadsheets with a centralized, audit-ready platform that tracks the entire lifecycle of foreign exchange exposures—from initial orders and shipments to forward hedging, PCFC/EEFC utilization, daily settlements, Mark-to-Market (MTM) valuations, Risk Management Policy (RMP) compliance, and maker-checker approvals.

### Who It Is For
- **Corporate Treasury & Finance Teams** managing multi-currency, multi-bank, and multi-business-unit FX exposures.
- **Export & Import Businesses** tracking shipments, confirmed orders, forecasts, LC/BC bills, and PCFC/EEFC accounts.
- **FX Advisors & Treasury Admins** overseeing multiple client entities or business units with consolidated dashboards and policy-driven hedging analytics.

### Key Value Propositions (What to Highlight on the Website)
1. **End-to-End FX Lifecycle in One Place:** Exports, Imports, Forwards, Forward Cancellations, PCFC, EEFC, Daily Exposure Settlements, MTM, and RP under one unified workspace.
2. **Real-Time Risk & Hedging Visibility:** Live KPIs for Export, Import, and Net Exposure Hedge Status %, Forward MTM in INR, 15-day upcoming maturities, and unhedged exposure charts.
3. **Policy-Driven Compliance (RMP):** Built-in Risk Management Policy tracking comparing *Current Hedging %* against *Prescribed Hedging %* (Gross or Net basis, Consolidated or Standalone) to surface hedging gaps immediately.
4. **Excel-Friendly Bulk Workflows:** Download sample `.xlsx` templates, bulk-upload register entries with row-by-row error reporting, and export full filtered datasets to Excel.
5. **Maker-Checker Approvals & Audit Trail:** Side-by-side field-level comparison (`Original Value` vs. `New Value`) before any edit is approved or rejected.
6. **Multi-Tenant Hierarchy & Granular RBAC:** Super Admin → Admin → User hierarchy with Business Unit, Bank/Margin, Policy, and per-module CRUD (`View`, `Add`, `Edit`, `Delete`) permissions.

---

## 2. Recommended Website Page Structure

A high-converting product showcase page can be structured into the following sections:

1. **Hero Section:**
   - Headline focus: *Complete FX Exposure, Hedging & Treasury Management—Simplified.*
   - Subheadline: Track exports, imports, forward contracts, PCFC, EEFC, settlements, and live MTM valuations with policy-driven analytics and maker-checker governance.
   - Primary CTA: *Request a Demo* / *Explore Features*.
2. **Executive Dashboard & Analytics Preview:**
   - Highlight the live KPI cards, Financial (USD) Summary, Hedging Gap charts, 15-Day Maturity Tracker, and Currency Distribution visualizations.
3. **Core FX Registers (Interactive Tabs or Grid):**
   - Export Register, Import Register, Forward Register, Forward Cancellation, PCFC, EEFC Register.
4. **Settlements, MTM & Summaries:**
   - Daily Exposure Settlement (Spot, Forward, EEFC, PCFC Repayment), MTM Valuation, RP Forms, Conversion Summary, and USD Summary.
5. **Productivity & Excel Automation:**
   - Smart auto-calculating forms, sample template downloads, bulk Excel uploads with validation modal, and one-click Excel exports.
6. **Governance, Approvals & Role Management:**
   - Maker-Checker Data Approvals with field-level diffing, Super Admin entity/policy setup, and Admin user/permission management.

---

## 3. Detailed Feature Breakdown

### A. Executive Dashboards & Analytics
The platform provides both a **Modern Analytics Dashboard (`New Dashboard`)** and a **Role-Specific Classic Dashboard**:

- **Top-Level KPI Cards:**
  - **Export Hedge Status (%):** Shows hedged export percentage and total hedged forward amount.
  - **Import Hedge Status (%):** Shows hedged import percentage and total hedged forward amount.
  - **Net Exposure Hedge Status (%):** Shows net hedged percentage and net exposure value.
  - **Forward MTM (INR):** Displays total Mark-to-Market valuation in INR across active forward contracts.
- **Financial Summary (USD Summary Section):**
  - Filterable by **User/Entity** (for Admins), **Currency**, **Business Unit**, **Bank**, **Calendar Year**, or **Financial Year (FY)** (with one-click toggle between Year and FY).
  - Displays dynamic KPI cards for exposure totals and weighted rates.
- **Hedging Summary Table & RMP Compliance:**
  - Supports **Gross** and **Net** basis depending on the entity's Risk Management Policy (RMP).
  - Compares **Current Hedging %**, **Prescribed Hedging % (as per RMP)**, and **Hedging Gap** across months, with interactive drill-down charts.
- **Visual Analytics & Charts:**
  - **Exposure Chart** & **Unhedged Exposure Chart**
  - **Currency Distribution Charts**
  - **Transactions Within 15 Days** (upcoming maturity alerts)
  - **Forward MTM Summary** (currency-wise MTM in INR, closing balances & closing rates, and total PCFC outstanding & drawdown rate)
- **Quick-Access Module Cards:**
  - Direct navigation cards for every register showing live **Total**, **Pending**, **Approved**, and **Rejected** record counts.

---

### B. Core FX Registers

#### 1. Export Register
- **Exposure Types:** `Shipment`, `Confirmed Order`, and `Forecast`.
- **Key Capabilities:**
  - PO Number lookup with live **Remaining PO Balance** validation.
  - **Due Date Synchronization** and forecast exposure fields.
  - **Multi-Hedge Deal Linking:** Attach multiple forward/hedge deals to an export exposure and inspect them via a dedicated **Hedge Deals Drawer** and **Amount Settled List**.
  - Advanced filtering by **Start Date**, **End Date**, **Exposure Type**, and text search.

#### 2. Import Register
- **Exposure Types:** `Shipment`, `Confirmed Order`, plus import-specific forward linkages (`DA/DP`, `LC/BC Shifting`, `LC/BC Direct`).
- **Key Capabilities:**
  - Full import exposure lifecycle tracking, hedging status, settlement tracking, validation, and date/type filtering.

#### 3. Forward Register
- **Purpose:** Manage all booked forward contracts for both `Export` and `Import` exposures.
- **Key Capabilities:**
  - **Exposure Reference Selector:** Link forward contracts directly to underlying export/import exposure reference numbers.
  - Automatic **Hedge Rate** calculation.
  - Track **Settled List** and **Cancelled List** per forward contract, plus outstanding balances.

#### 4. Forward Cancellation
- **Purpose:** Record full or partial cancellations of active forward contracts.
- **Key Capabilities:**
  - Fetches active **Forward Deal IDs** with auto-populated bank, currency, business unit, booked rate, outstanding amount, delivery dates, and bank margin.
  - **Auto-Calculation Engine:** Computes cancellation P&L and net rates using `Cancellation Amount`, `Spot Booked`, `Forward Premium`, `Cash/Tom Spot`, and `Wash Rate` (automatically set to `1` for INR pairs).

#### 5. PCFC (Packing Credit in Foreign Currency)
- **Purpose:** Track pre-shipment foreign currency credit drawdowns, utilization, and repayments.
- **Key Capabilities:**
  - Dual **Mode of Conversion** switches:
    - **Spot Conversion** (auto-applies bank margin from master configuration)
    - **Forward Conversion** (links to hedge deal ref no., hedge rate, forward premium, cash/tom spot, and net settlement rate)
  - **Hedge Deal Selector**, **Form Auto-Calculator**, and **PCFC Settlement View Drawer**.

#### 6. EEFC Register (Exchange Earners' Foreign Currency)
- **Purpose:** Track EEFC foreign currency account credits, debits, and balances.
- **Key Capabilities:**
  - Captures Business Unit, Exposure Reference Number, Exposure Type (`Export` / `Import`), Settlement Date, Bank, Currency, Amount, **Reference Rate**, **Closing Balance**, **Weighted Average Rate**, and **Closing Balance in INR**.

---

### C. Exposure Settlement (Daily Exposure Sheet)
A unified settlement engine for settling export and import exposures across multiple settlement mechanisms simultaneously:
- **Supported Conversion / Settlement Types:**
  - **Spot Conversion**
  - **EEFC** (separate flows for `EEFC Exports` and `EEFC Imports`)
  - **PCFC Repayment** (for exports)
  - **Forward Contract**
- **Smart Automation:**
  - **Exposure Auto-Populate Watcher** pulls exposure details automatically.
  - **Spot/Forward Auto-Calculator** computes settlement rates and amounts in real time.
  - **Exposure Settlement View Drawer** provides a complete breakdown of every settled transaction.

---

### D. MTM (Mark-to-Market) & RP (Regulatory / Rate Position)

#### 1. MTM (Mark-to-Market) Valuation
- Displays live MTM valuation across all active forward deals:
  - `Booking Date`, `Deal Ref No.`, `Exposure Type`, `Bank`, `Business Unit`, `Currency`, `O/S Amount`, `Rate Booked`, `Delivery Date From`, `Delivery Date To`, `Current Fwd. Rate`, and `MTM in INR`.
- Includes one-click **Full Data Excel Export** (`Download Data`).

#### 2. RP (Rate / Risk Position Forms)
- Dynamic multi-currency position and rate table (e.g., `USDINR`, `EURINR`, `GBPINR`, `JPYINR`, etc.).
- Supports **Date Search Filtering**, **Excel File Upload**, and **Excel Download** with automatic flattening and formatting of nested currency rate data.

---

### E. Summaries & Reporting

#### 1. Conversion Summary & MTM Conversion Summary
- Filter by **User**, **Exposure Type** (`Export`, `Import`, `Total`), **Currency**, **Business Unit**, **Bank**, and **Year / Financial Year**.
- Displays structured summary tables with a **Summary Details Drawer** for granular inspection.

#### 2. USD Summary
- Standardized USD-equivalent reporting across all currencies, business units, and banks, giving leadership a single normalized view of total exposure, hedged volume, and effective rates.

---

### F. Smart Forms & Excel Bulk Operations

#### 1. Dynamic Forms & Validation
- Built with **Formik** and **Yup** validation schemas.
- Dependent dropdowns: Selecting a **Business Unit** automatically filters available **Banks** and **Bank Margins/Spreads**.
- Real-time auto-calculations across Forward, Forward Cancellation, PCFC, and Daily Exposure Settlement forms.

#### 2. Bulk Excel Upload, Sample Templates & Export
Available across core registers (`Export Register`, `Import Register`, `Daily Exposure`, `PCFC`, `Forward Register`, `Forward Cancellation`, `EEFC`, `MTM`, `RP`):
- **Download Sample (`.xlsx`):** Generates a pre-formatted sample Excel template so teams always upload the right columns.
- **Bulk Upload (`.xlsx`):** Parses Excel sheets, normalizes dates, validates rows, and displays a **Bulk Upload Status Modal** summarizing:
  - Total **Successes**
  - Total **Failures**
  - **Row-by-Row Error Details** so users can fix and re-upload effortlessly.
- **Download Data (`.xlsx`):** Exports complete register datasets (not just the current page) to Excel.

---

### G. Approvals & Maker-Checker Governance
- **Centralized Approvals Console** (for Admins) with **Pending**, **Approved**, and **Rejected** tabs and live badge counters.
- **Side-by-Side Comparison Drawer:**
  - Displays `Field`, `Original Value`, and `New Value` in a structured grid.
  - Highlights modified fields in orange, strikes through old values in red, and highlights new values in green.
  - Supports **recursive comparison** for nested objects and arrays (such as `hedgeDeals` lists).
- **One-Click Actions:** Approve or Reject pending changes directly from the comparison drawer, plus dedicated **Export Approvals** view.

---

### H. Admin Creation, User Creation & Role-Based Access Control (RBAC)

#### 1. Super Admin — Admin & Organization Setup
Super Admins can create, view, edit, and delete **Admins (Client Organizations / Treasury Heads)** and configure their complete FX environment:
- **Basic Details:** Name, Email, Designation, Contact, Credentials.
- **Business Units & Banks Setup:** Define multiple Business Units (`unitCode`), and under each unit configure multiple **Banks** with `Bank Name`, `Currency`, `Margin`, and `Bank Spread`.
- **Risk Management Policy (RMP) Criteria:**
  - Scope: `Consolidated` or `Standalone` (per Business Unit).
  - Basis: `Gross` or `Net`.
  - Min/Max hedging rules for Export, Import, or Net exposures.
- **12-Month Tenure Configuration:** Configure 12-month tenure criteria for Export and Import hedging benchmarks.

#### 2. Admin — User Creation & Granular Permissions
Admins can create, view, edit, and delete **Users** under their organization:
- **Business Unit & Bank Assignment:** Assign specific Business Units and Banks from the Admin's configured pool to each user.
- **Module-Level CRUD Permissions:** Granular checkboxes for `View`, `Add`, `Edit`, and `Delete` across every FX module:
  - `Dashboard`
  - `Export Register`
  - `Import Register`
  - `Daily Exposure` (Exposure Settlement)
  - `Forward Register`
  - `Forward Cancellation`
  - `PCFC`
  - `EEFC Register`
  - `MTM`
  - `RP`
- **View-As-User Switching:** Admins can switch their active dashboard/summary context to inspect any managed user's data seamlessly.

---

## 4. Supported Currencies & Technical Highlights

- **20+ Supported Currency Pairs:** `USDINR`, `EURINR`, `CNYINR`, `GBPINR`, `JPYINR`, `CHFINR`, `RUBINR`, `AEDINR`, `SEKINR`, `SGDINR`, `BRLINR`, `CADINR`, `INRKRW`, `AUDINR`, `TRYINR`, `INRIDR`, `ZARINR`, `INRARS`, `SARINR`, `MXNINR`.
- **Technology Stack (for technical/architecture badges if needed):**
  - Frontend: **React 18**, **TypeScript**, **Chakra UI**, **MobX** state management.
  - Data Visualization: **Chart.js** (`react-chartjs-2`) & **Recharts**.
  - Forms & Validation: **Formik**, **Yup**, **React Hook Form**.
  - Excel & PDF Processing: **ExcelJS**, **SheetJS (`xlsx`)**, **jsPDF**.

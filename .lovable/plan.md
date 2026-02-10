

# Internal Weekly Reporting System — Tax Payments

## Overview
A professional, finance-oriented internal web system for tracking tax payment records, managing statuses, and generating weekly reports. Built with Supabase for authentication and data storage.

---

## 1. Authentication
- Simple email/password login page with clean corporate styling
- Protected routes — all pages require login
- No role management (single-user system)

---

## 2. Tax Payments — Main Page (Default Landing)

### Sticky Top Summary Cards
Three summary cards always visible at the top:
- **Total entries for the year**
- **Total completed entries for the year**
- **Total Approved Amount for the year**

These update dynamically based on active filters and selected week.

### Filters & Controls Bar
- **Status filter**: In Progress, Challenge, Completed (multi-select)
- **Search**: By Vendor Name or Vendor Code
- **Week selector**: Date range picker for manual week selection
- **Add New Record** button
- **Export buttons**: Excel and PDF

### Main Data Table
- Sortable columns: Invoice Date, Company, Vendor Name, Vendor Code, Requested Amount, Approved Amount, Deducted Amount, Status, PO Number
- Color-coded status indicators:
  - 🟡 Yellow — In Progress
  - 🔴 Red — Challenge
  - 🟢 Green — Completed
- Click a row to view/edit the record
- Pagination for handling 100-1000 records

---

## 3. Add / Edit Record Form (Dialog/Modal)

### Fields
-**Entry Date** — automatic
- **Invoice Date** — date picker
- **Company** — dropdown (Dialog, Airtel)
- **Entity, District, Area Manager** — text fields
- **Vendor Name, Vendor Code** — text fields
- **Requested Amount** — number input (mandatory)
- **Approved Amount** — number input (mandatory, cannot exceed Requested Amount)
- **Deducted Amount** — auto-calculated (Requested − Approved), read-only
- **Status** — dropdown (In Progress, Challenge, Completed)
- **Status Change Date** — auto-logged on status change
- **Completed Date** — auto-logged when status = Completed
- **Cheque Number** — visible only when status = Completed
- **Remarks / Comments** — text field

### Validation Rules
- Approved Amount ≤ Requested Amount
- Cheque Number required when Completed
- Deducted Amount auto-calculated

---

## 4. Weekly Reporting

- User selects a week via date range picker
- On-screen report view:
  - Summary totals (Requested, Approved, Deducted)
  - Records grouped by Status
- Export options:
  - **Excel** download
  - **PDF** download

---

## 5. Database (Supabase)
- **tax_payments** table storing all record fields
- Row Level Security ensuring only authenticated users can access data
- Status change dates tracked automatically

---

## 6. UI/UX Design
- Clean corporate finance aesthetic with professional typography
- Sticky summary section that stays visible while scrolling
- Color-coded status badges throughout
- Responsive layout optimized for desktop use
- Fast data entry with smart defaults and auto-calculations


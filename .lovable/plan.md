

# GTM Hub — UI/UX and Functional Improvements

## Overview
Transform the existing "Tax Payment Tracker" into "GTM Hub" with a redesigned login, profile menu, sidebar navigation, updated RLS for shared visibility, and several UX improvements.

---

## 1. Login Page Redesign

Split the login screen into two halves:
- **Left (50%)**: Professional red background with "Welcome to GTM Hub" text in clean white typography
- **Right (50%)**: Existing login form with improved corporate styling — better spacing, subtle borders, refined inputs

---

## 2. Profiles Table (Database)

Create a `profiles` table to store user display names (for "Created By" column):

```text
profiles
  - id (UUID, references auth.users)
  - display_name (TEXT)
  - created_at, updated_at
```

- Add a database trigger on `auth.users` insert to auto-create a profile row (using email prefix as default display_name)
- RLS: all authenticated users can read all profiles; users can update only their own

---

## 3. RLS Policy Changes (Record Visibility Fix)

Current SELECT policy restricts records to only the creator. Update to:
- **SELECT**: All authenticated users can see ALL records (`USING (true)` for authenticated role)
- **UPDATE/DELETE**: Only the creator can modify/delete (`USING (auth.uid() = user_id)`) — unchanged
- **INSERT**: Only creator can insert their own records — unchanged

---

## 4. Header — Profile Menu

Replace the "Sign Out" button with:
- A profile icon + user display name (from profiles table or email fallback)
- Dropdown menu with:
  - **Profile** — navigates to `/profile`
  - **Log Out** — signs out and redirects to `/auth`

---

## 5. Profile Page

New `/profile` route displaying:
- User email
- Display name
- Account creation date
- View-only for now (no edit functionality)

---

## 6. Title Change

Change "Tax Payment Tracker" to "GTM Hub" in the header.

---

## 7. Left Sidebar Navigation

Add a sidebar using the existing Shadcn sidebar component:
- **Tax Payments** (active, loads current page content)
- **Merchandising** (placeholder — shows "Coming Soon")
- **Other Projects** (placeholder — shows "Coming Soon")

Wrap the layout with `SidebarProvider`. The sidebar should be collapsible.

---

## 8. "Created By" Column

- Display the creator's display name as the first column in the records table
- Fetch profiles data to resolve `user_id` to display names
- This is NOT a form field — it's automatically set from the logged-in user

---

## 9. Column Order Update

New table column order:
1. Created By
2. Invoice Date
3. Company
4. Vendor Name
5. Vendor Code
6. Requested Amount
7. Approved Amount
8. Deducted Amount
9. Status
10. PO Number (renamed to "PayDD Case ID")
11. Actions

---

## 10. Row Action Buttons

Add an "Actions" column on the right side of each row:
- **View** — visible to all users (opens record in read-only mode)
- **Edit** — visible only to the record creator (opens edit form)
- **Delete** — visible only to the record creator (with confirmation dialog)

Row click will no longer open edit mode directly.

---

## 11. "All Work" / "My Work" Filter

Add a toggle filter at the top of the Tax Payments section:
- **All Work** (default) — shows all records
- **My Work** — shows only records where `user_id` matches the logged-in user

---

## 12. Modal Behavior Fix

Set the Add/Edit Record dialog to NOT close when clicking outside:
- Set `onInteractOutside` to prevent default on the Dialog
- Modal closes only via Close button, Cancel button, or successful submission

---

## 13. Field Rename: "PO Number" to "PayDD Case ID"

- Rename the label in the form and table
- Make it mandatory only when Status = "Completed" (currently it was cheque_number that was conditional — now both cheque_number AND PayDD Case ID are conditional on Completed status)

---

## Technical Summary

### Database Migration
- Create `profiles` table with trigger for auto-creation
- Update SELECT RLS policy on `tax_payments` to allow all authenticated users to read all records

### New Files
- `src/pages/Profile.tsx` — Profile page
- `src/components/AppSidebar.tsx` — Sidebar navigation
- `src/components/AppLayout.tsx` — Layout wrapper with sidebar + header

### Modified Files
- `src/pages/Auth.tsx` — Split-screen login redesign
- `src/pages/Index.tsx` — Add "All Work"/"My Work" filter, integrate sidebar layout, update header
- `src/components/tax/PaymentsTable.tsx` — Add "Created By" column, action buttons (View/Edit/Delete), reorder columns, rename PO Number
- `src/components/tax/PaymentFormDialog.tsx` — Rename "PO Number" to "PayDD Case ID", prevent outside click close, add conditional mandatory logic for PayDD Case ID
- `src/App.tsx` — Add profile route, wrap with sidebar provider
- `src/hooks/useAuth.tsx` — Optionally fetch profile display name


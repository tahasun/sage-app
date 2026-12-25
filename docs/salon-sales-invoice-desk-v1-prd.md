# Salon Sales & Invoice Desk – v1 PRD

## 1. Product Overview

- **Product name**: Salon Sales & Invoice Desk (working name)
- **Platform**: Desktop application, installed and used at the in‑salon reception desk
- **Version**: v1 (this PRD); v2 planned for admin mobile view and payment integration
- **Primary users (v1)**: Receptionists/front‑desk staff
- **Secondary stakeholders**: Salon owner/manager, accountant/bookkeeper

The PRD defines the behavior, purpose, and key features of the product so agents are aligned during development.

---

## 2. Problem and Goals

The salon needs a simple, reliable way to record sales at reception, including bundled "Package N" services with seasonal limited‑time pricing, generate customer invoices, and view sales trends (daily, weekly, monthly) without relying on ad‑hoc spreadsheets or paper notes.

**Goals for v1:**

- Enable reception to log each sale (single services and bundled "Package N" services) with essential fields (service type or package, stylist, time) and generate printable customer and owner invoice copies.
- Support seasonal, limited‑time offer pricing for "Package N" bundles, so reception can accurately record changing prices.
- Provide basic trend views (daily, weekly, monthly) from the desktop app.
- Prepare the data foundation for v2 features (admin mobile dashboard, payment integration, permissions, multi‑language).

---

## 3. Scope

### 3.1 In‑Scope (v1)

- Desktop application for in‑salon use.
- Manual sales entry with fields: service type OR bundled package ("Package N"), stylist, time.
- Support for seasonal bundled services ("Package N") with limited‑time offer pricing (price can change by season or promotion).
- Invoice generation and printing for each sale (service or package), including a **customer copy** and an **owner copy**.
- Daily, weekly, and monthly sales trend views, including packages.
- Language: Bangla for the full UI and printed invoices.

Including package and limited‑time pricing support in v1 ensures accurate sales recording for promotions.

### 3.2 Out‑of‑Scope for v1 (Planned for v2)

- Admin mobile dashboard view.
- Integration with payment system(s).
- Users and permissions (roles, access control).
- English language support (Bangla + English).
- Detailed tax rate handling and invoice tax configuration (pending actual invoice example).

---

## 4. Functional Requirements (v1)

### 4.1 Sales Entry (Services and Packages)

- **FR1.1**: The system shall allow the receptionist to create a new sale record.
- **FR1.2**: Each sale shall include at minimum:
  - Service type *or* bundled package ("Package N") selectable from a configurable list.
  - Stylist (selectable from a list of active stylists).
  - Time of service (auto‑captured with ability to adjust).
- **FR1.3**: The system shall support marking a sale item as a "Package N" bundle rather than a single service, using predefined package definitions.
- **FR1.4**: For each "Package N" bundle, the system shall allow configuration of bundle name, included services (for internal reference), and current price.
- **FR1.5**: The system shall save each sale to a persistent data store for later reporting.

This extends core transaction flow to cover both individual services and bundled offers.

### 4.2 Catalog Management (Services & Packages)

#### 4.2.1 Service Management

- **FR2.1**: The system shall provide a dedicated catalog management screen accessible from the main navigation.
- **FR2.2**: The system shall allow creating a new service with the following fields:
  - Name (text, required)
  - Category (selectable from predefined categories, required)
  - Base price (numeric, required)
- **FR2.3**: The system shall allow editing an existing service's name, category, and base price.
- **FR2.4**: The system shall support soft-deleting a service (marking as inactive) rather than hard-deleting, to preserve historical sales references.
- **FR2.5**: Soft-deleted services shall not appear in the UI; they are retained in the backend only to preserve referential integrity with historical sales data.

#### 4.2.2 Package Management

- **FR2.6**: The system shall allow creating a package by grouping one or more services together.
- **FR2.7**: Each package shall have:
  - Name (text, required)
  - Included services (one or more, required)
  - Package price (flat numeric value, required, input by admin)
- **FR2.8**: A service may belong to multiple packages.
- **FR2.9**: The system shall display packages with both the package price and the original price (sum of included services' base prices) shown with strikethrough, to highlight the discount.
- **FR2.10**: The system shall allow editing an existing package's name, included services, and price.
- **FR2.11**: The system shall support soft-deleting a package; soft-deleted packages are retained in the backend only to preserve referential integrity with historical sales data.

#### 4.2.3 Price History

- **FR2.12**: The system shall store the effective price used at the time of each sale, so trend reports and invoices remain accurate even if service or package prices change later.

This catalog management approach gives the salon flexibility to maintain their service offerings and create promotional packages without requiring scheduled pricing.

### 4.3 Invoice Generation and Printing

- **FR3.1**: Upon saving a sale, the system shall be able to generate invoice documents for both a **customer copy** and an **owner copy**.
- **FR3.2**: Each invoice copy shall display, at minimum:
  - Salon name.
  - Date/time.
  - Service type *or* package name ("Package N").
  - Stylist.
  - Price fields (structure refined once actual invoice and tax details are available).
- **FR3.3**: The invoice content (labels and static text) shall be in Bangla on both copies.
- **FR3.4**: The **customer copy** is the receipt handed to the customer and shall be clearly labeled as the customer copy (e.g., "গ্রাহক কপি").
- **FR3.5**: The **owner copy** is retained by the salon for internal records and shall be clearly labeled as the owner copy (e.g., "মালিক কপি"). It may include the same sale details as the customer copy; any additional owner-only fields will be refined once the actual invoice format is available.
- **FR3.6**: The system shall support printing both copies on a connected printer via a single action (e.g., "Print Invoice" button), producing one customer copy and one owner copy per sale.

This covers invoicing for both regular services and bundled packages, with dual-copy printing for customer handoff and salon record-keeping.

### 4.4 Trend Views (Daily, Weekly, Monthly)

- **FR4.1**: The system shall provide a daily sales view showing:
  - List of sales for a selected day.
  - Aggregates such as count of sales by service type, package ("Package N"), and stylist.
- **FR4.2**: The system shall provide a weekly sales view summarizing sales over a selected week, with aggregates by service type, package, and stylist.
- **FR4.3**: The system shall provide a monthly sales view summarizing sales over a selected month, with aggregates by service type, package, and stylist.
- **FR4.4**: Trend views shall be accessible from the desktop app via simple navigation (e.g., tabs or menu items "Daily", "Weekly", "Monthly").

Tracking packages separately allows you to see how seasonal bundles perform over time.

### 4.5 Language Requirements

- **FR5.1**: All user interface text in v1 (menus, buttons, labels, error messages) shall be presented in Bangla.
- **FR5.2**: All text on generated invoices shall be presented in Bangla.
- **FR5.3**: The system architecture shall anticipate future support for English and language switching in v2, but v1 will not expose language selection to users.

---

## 5. Non‑Functional Requirements (v1)

- **NFR1**: The desktop app must be usable on standard in‑salon hardware (e.g., Windows PC or specified OS), with acceptable performance (primary screens load within ~2 seconds under normal conditions).
- **NFR2**: The app must be usable entirely within the salon network; internet connectivity is optional depending on deployment.
- **NFR3**: Data must be stored reliably so daily/weekly/monthly trend views can be generated without loss of records.
- **NFR4**: Printing must work with typical salon receipt or A4 printers and reliably produce both a customer copy and an owner copy per sale; the exact format will be refined based on the actual invoice sample.

---

## 6. Assumptions

- **A1**: Receptionists will enter sales immediately after each service, so timestamps reflect actual service times closely.
- **A2**: A single receptionist workstation is used per salon for v1; multi‑station synchronization can be considered in later versions.
- **A3**: Seasonal "Package N" definitions and prices will be maintained by salon management outside the app and updated in the app when they change (v1 does not include marketing campaign management).

Documenting assumptions clarifies how seasonal packages will be operated in practice.

---

## 7. Open Questions (For Future Versions / Design)

- **OQ1**: Exact invoice layout and tax fields for customer and owner copies, pending receipt of the current invoice format used by the salon.
- **OQ2**: Detailed requirements for the admin mobile dashboard (metrics, filters, notifications) in v2.
- **OQ3**: Payment system(s) to integrate with in v2 and specific data flows (transaction IDs, reconciliation logic).
- **OQ4**: Role definitions and permission rules for v2 (e.g., receptionist, stylist, manager, owner).
- **OQ5**: Exact hardware and OS targets for the desktop app (to finalize performance and deployment constraints).
- **OQ6**: Whether package definitions and seasonal validity dates should be editable directly in the app UI by managers, and if so, which safeguards are needed.

Capturing these questions guides future discovery and v2 enhancements.

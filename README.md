# QKPI Studio

Version 3.3.3

Independent visualization extension for Qlik Sense Enterprise on Windows.
Independent source and documentation are provided under the MIT License.
Embedded Lucide icons and Noto Sans Hebrew fonts retain their respective
third-party notices.

## Download

[QKPI Studio 3.3.3 — installable QMC ZIP](dist/QKPI_Studio_3.3.3_QMC.zip)

## Features
- Responsive KPI cards with up to 12 measures and two dimensions.
- Centralized KPI Manager: draft, review, undo/redo, save.
- Master-item and existing-object import, secondary values, targets and
  progress indicators, tooltips, conditional presentation and local filters.
- Local searchable icon library, Hebrew RTL and English interfaces.
- No remote CDN assets are required.

## Installation and testing
1. Import the ZIP into an isolated Qlik Sense DEV site in the QMC.
2. Add QKPI Studio from the extension list, then open KPI Manager in settings.
3. Configure a measure such as Sum([Sales]) in a fictional test application.
   Optionally set Num(Sum([Profit])/Sum([Sales]), '0.0%') as the second value.
4. Test selection changes, dimensions, master items, responsive layout, targets,
   save/cancel/reopen and the zero/null cases before deploying.
5. An existing MultiKpiBar installation has the same technical extension ID.
   QMC Replace affects all its objects on that Qlik site, not just a copied app.
   This rebrand deliberately preserves that ID and saved property schema.

## Diagnostics
Compare test measures to native Qlik KPIs on an invented dataset. A secondary
value is not the same as a target. A hidden card does not enforce data access.
The extension uses the current Qlik session; Qlik's access controls still apply.
Do not share exports, screenshots or diagnostics containing real data,
expressions, app identifiers or field names. Exported design names are user input.

## Validation
The original archive reported simulated checks; this distribution has been
reviewed statically and syntax-checked. Live Qlik validation is still required.
No claim is made about all Qlik versions or about Qlik endorsement.

## Build the QMC archive

From the repository root, package the JavaScript, QEXT, README, MIT license and both third-party notices into a ZIP at the root level (no nested directory).

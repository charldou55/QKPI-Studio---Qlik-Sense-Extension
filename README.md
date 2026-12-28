# QKPI Studio

**Build richer KPI dashboards in Qlik Sense with one integrated KPI Manager.**

MIT licensed · v3.4.4 · English & Hebrew (RTL) · Offline icon library

QKPI Studio is an independent, open-source visualization extension for Qlik Sense Enterprise on Windows. It helps developers build compact, consistent, responsive KPI cards without having to configure a separate chart for every metric.

[Download the installable QMC ZIP](dist/QKPI_Studio_3.4.4_QMC.zip) · [View license](LICENSE)

![QKPI Studio dashboard showing fictional sales KPIs and regional targets](docs/screenshots/dashboard.png)

*Screenshots illustrate the existing interface, rendered from version 3.4.3 in a simulated Qlik session using entirely fictional data; they are not screenshots from a production environment.*

## Why QKPI Studio?

| Capability | What it enables |
| --- | --- |
| **KPI Manager** | Configure measures, titles, formulas and styles in one place; edit a draft, save directly or optionally review before saving. |
| **Multi-metric layouts** | Display up to 12 measures and two dimensions, using responsive grids, rows or grouped cards. |
| **Secondary values** | Show a comparison or rate next to or below the main value. |
| **Targets and progress** | Display status, a target marker, progress bars or circular gauges. |
| **Flexible appearance** | Configure colors, spacing, typography, rules, tooltips and supported CSS declarations. |
| **Searchable icons** | Browse 8,644 local icons, with outline and filled collections and no remote CDN. |
| **Qlik integration** | Import supported master measures or measures from existing objects, and configure object-level filters. |
| **Language** | English by default; Hebrew labels and RTL layout are supported. |

## What's new in 3.4.4

- Checks effective linked-master column identities and the master object identity before reusing settings.
- Keeps linked secondary values and targets when the formula editor is empty; unlinking is explicit, or a non-empty local formula replaces the link.
- Rechecks linked status when saving and disables editing for objects whose identity cannot be verified.
- New charts default to Automatic direction (Hebrew → RTL); explicit direction overrides are retained and the editor grid and preview follow the card.
- Disables unavailable value settings for objects without measures and hides editing controls during print/export.
- 26 Node regression suites passed with mocked Qlik models. Real Qlik DEV validation remains required.

[Previous version 3.4.3](dist/QKPI_Studio_3.4.3_QMC.zip).

## What's new in 3.4.3

- Refreshes properties on every paint; concurrent identical-layout requests can share a pending read. No completed cache across paints, avoiding stale expression recalculation.
- Linked visualization rendering falls back from effective properties to the verified master object without permitting edits to linked instances.
- Retains the four-category KPI Manager, edit-only launch button, master measure expression insertion/linking and RTL improvements from 3.4.2.
- All 8,644 offline icons and existing saved configurations remain supported. 25 automated suites and 3 Chromium smoke tests passed; real Qlik validation is required before production.

## What's new in 3.3.6

- **8,644 offline icons**: all 1,549 existing icons plus 7,095 Tabler icons (5,719 outline and 1,376 filled), pinned to [Tabler Icons v3.61.0](https://github.com/tabler/tabler-icons/tree/v3.61.0).
- One picker for all collections, with collection and category filters, English/French/Hebrew keyword search, and 30 icons per page.
- Backward compatible with existing saved icon keys, global defaults and per-measure icons. New dynamic icon keys include `tabler:home` and `tabler-filled:home`.
- All 24 simulated regression suites passed, including tests of every icon key and the unified picker. Live Qlik testing is still required.

Previous packages: [3.3.6](dist/QKPI_Studio_3.3.6_QMC.zip), [3.3.5](dist/QKPI_Studio_3.3.5_QMC.zip) and [3.3.3](dist/QKPI_Studio_3.3.3_QMC.zip).

## What's new in 3.3.5

- Measure-only KPI cards show the measure title inside the card, with per-card title placement and sizing.
- The Single value assistant accepts a full Qlik expression directly (ƒx), or a standard aggregation and field. It previews the custom expression through a temporary Qlik hypercube.
- A narrowly scoped diagnostic recalculates a single local dimensionless `Aggr()` measure when its saved cube returns zero; a genuine zero is preserved. Live Qlik validation of this behavior is still required.
- Includes 3.3.4's direct Save action, optional draft review and clearer validation feedback.

## KPI Manager

The integrated editor is organized into four categories and can be opened from the object in edit mode or from its properties. It includes measure settings, a card preview, secondary values, design, icons, tooltips, targets, rules, groups, dimensions, filters, imports and diagnostics.

![KPI Manager with measure editor and card preview using fictional revenue data](docs/screenshots/kpi-manager.png)

## Icon library

Search by name, category, or collection and choose an icon for individual measures or as an object default. Lucide, Tabler outline, Tabler filled and classic are bundled locally. The screenshot below shows the collection filters and search.

![Searchable icon library showing chart icons](docs/screenshots/icon-library.png)

## Quick start

1. Download the [QMC ZIP](dist/QKPI_Studio_3.4.4_QMC.zip).
2. Import it into an isolated Qlik Sense DEV site's QMC.
3. Add QKPI Studio from the extension list.
4. Open **KPI Manager** from the object's properties and add a measure.
5. Test the configuration using fictional example fields such as `Sum([Sales])` and a secondary measure like `Num(Sum([Profit])/Sum([Sales]), '0.0%')`.

The technical extension name remains `MultiKpiBar` to maintain the existing object-property identity. A QMC Replace affects all objects using that extension on the site; a copied application on the same site does not isolate the replacement.

## Compatibility and validation

The target platform is Qlik Sense Enterprise on Windows. The package has passed static JavaScript syntax checks and simulated engine/DOM regression tests; real server compatibility, calculations, selections, master items, and save/reopen behavior must be tested before production use. No claim is made about all Qlik releases or Qlik Cloud support.

Qlik's access controls still apply. Conditional card visibility is a display feature, not an access-control mechanism. Avoid sharing exports or diagnostics containing real data, expressions, app IDs or field names.

## Build from source

Place `MultiKpiBar.js`, `MultiKpiBar.qext`, a README, `LICENSE`, `LICENSE-LUCIDE.txt`, `LICENSE-NOTO.txt`, and `LICENSE-TABLER.txt` at the root of a ZIP archive and import on an isolated DEV site.

## License

The project is licensed under [MIT](LICENSE). The embedded icons and fonts retain their respective [Lucide](LICENSE-LUCIDE.txt), [Tabler](LICENSE-TABLER.txt) and [Noto](LICENSE-NOTO.txt) notices. Brand marks remain the property of their respective holders.

QKPI Studio is an independent project and is not affiliated with or endorsed by Qlik.

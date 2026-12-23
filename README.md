# QKPI Studio

**Build richer KPI dashboards in Qlik Sense with one integrated KPI Manager.**

MIT licensed · v3.3.5 · English & Hebrew (RTL) · Offline icon library

QKPI Studio is an independent, open-source visualization extension for Qlik Sense Enterprise on Windows. It helps developers build compact, consistent, responsive KPI cards without having to configure a separate chart for every metric.

[Download the installable QMC ZIP](dist/QKPI_Studio_3.3.5_QMC.zip) · [View license](LICENSE)

![QKPI Studio dashboard showing fictional sales KPIs and regional targets](docs/screenshots/dashboard.png)

*Screenshots are rendered from the actual extension code in a simulated Qlik session using entirely fictional data; they are not screenshots from a production environment.*

## Why QKPI Studio?

| Capability | What it enables |
| --- | --- |
| **KPI Manager** | Configure measures, titles, formulas and styles in one place; edit a draft, save directly or optionally review before saving. |
| **Multi-metric layouts** | Display up to 12 measures and two dimensions, using responsive grids, rows or grouped cards. |
| **Secondary values** | Show a comparison or rate next to or below the main value. |
| **Targets and progress** | Display status, a target marker, progress bars or circular gauges. |
| **Flexible appearance** | Configure colors, spacing, typography, rules, tooltips and supported CSS declarations. |
| **Searchable icons** | Browse more than 1,500 local icons without using a remote CDN. |
| **Qlik integration** | Import supported master measures or measures from existing objects, and configure object-level filters. |
| **Language** | English by default; Hebrew labels and RTL layout are supported. |

## What's new in 3.3.5

- Measure-only KPI cards show the measure title inside the card, with per-card title placement and sizing.
- The Single value assistant accepts a full Qlik expression directly (ƒx), or a standard aggregation and field. It previews the custom expression through a temporary Qlik hypercube.
- A narrowly scoped diagnostic recalculates a single local dimensionless `Aggr()` measure when its saved cube returns zero; a genuine zero is preserved. Live Qlik validation of this behavior is still required.
- Includes 3.3.4's direct Save action, optional draft review and clearer validation feedback.

The previous [3.3.3 package](dist/QKPI_Studio_3.3.3_QMC.zip) remains available for rollback.

## KPI Manager

The integrated editor includes measure settings, a card preview, secondary values, design, icons, tooltips, targets, rules, groups, dimensions, filters, imports and diagnostics.

![KPI Manager with measure editor and card preview using fictional revenue data](docs/screenshots/kpi-manager.png)

## Icon library

Search by name or topic and choose an icon for individual measures or as an object default.

![Searchable icon library showing chart icons](docs/screenshots/icon-library.png)

## Quick start

1. Download the [QMC ZIP](dist/QKPI_Studio_3.3.5_QMC.zip).
2. Import it into an isolated Qlik Sense DEV site's QMC.
3. Add QKPI Studio from the extension list.
4. Open **KPI Manager** from the object's properties and add a measure.
5. Test the configuration using fictional example fields such as `Sum([Sales])` and a secondary measure like `Num(Sum([Profit])/Sum([Sales]), '0.0%')`.

The technical extension name remains `MultiKpiBar` to maintain the existing object-property identity. A QMC Replace affects all objects using that extension on the site; a copied application on the same site does not isolate the replacement.

## Compatibility and validation

The target platform is Qlik Sense Enterprise on Windows. The package has passed static JavaScript syntax checks and simulated engine/DOM regression tests; real server compatibility, calculations, selections, master items, and save/reopen behavior must be tested before production use. No claim is made about all Qlik releases or Qlik Cloud support.

Qlik's access controls still apply. Conditional card visibility is a display feature, not an access-control mechanism. Avoid sharing exports or diagnostics containing real data, expressions, app IDs or field names.

## Build from source

Place `MultiKpiBar.js`, `MultiKpiBar.qext`, a README, `LICENSE`, `LICENSE-LUCIDE.txt`, and `LICENSE-NOTO.txt` at the root of a ZIP archive and import on an isolated DEV site.

## License

The project is licensed under [MIT](LICENSE). The embedded Lucide icons and Noto Sans Hebrew fonts retain their respective [Lucide](LICENSE-LUCIDE.txt) and [Noto](LICENSE-NOTO.txt) license notices.

QKPI Studio is an independent project and is not affiliated with or endorsed by Qlik.

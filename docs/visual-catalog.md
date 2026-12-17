# Catalog of native Power BI visuals

Status values are operational only: implemented, pending, host-only,
technical limitation, not applicable, or untested. “In scope” does not mean
tested in Power BI Desktop.

| Visual | Category | Status | Implementation |
|---|---|---|---|
| Clustered column | Basic | Implemented (untested) | BarAndColumnVisual |
| Stacked column | Basic | Implemented (untested) | BarAndColumnVisual |
| 100% stacked column | Basic | Implemented (untested) | BarAndColumnVisual |
| Clustered bar | Basic | Implemented (untested) | BarAndColumnVisual |
| Stacked bar | Basic | Implemented (untested) | BarAndColumnVisual |
| 100% stacked bar | Basic | Implemented (untested) | BarAndColumnVisual |
| Line | Basic | Implemented (untested) | LineAreaVisual |
| Area | Basic | Implemented (untested) | LineAreaVisual |
| Stacked area | Basic | Implemented (untested) | LineAreaVisual |
| 100% stacked area | Basic | Implemented (untested) | LineAreaVisual |
| Line and stacked column | Combo | Implemented (untested) | ComboVisual; last series is line |
| Line and clustered column | Combo | Implemented (untested) | ComboVisual; last series is line |
| Ribbon chart | Other | Implemented (untested) | RibbonVisual; category ranks |
| Waterfall | Other | Implemented (untested) | SummaryVisual; sequential deltas, no subtotal roles yet |
| Funnel | Other | Implemented (untested) | SummaryVisual; categories sorted by value |
| Scatter | Basic | Implemented (untested) | CircleVisual; one measure maps to vertical position |
| Bubble | Basic | Implemented (untested) | CircleVisual; value controls bubble area |
| Pie | Basic | Implemented (untested) | CircleVisual |
| Donut | Basic | Implemented (untested) | CircleVisual |
| Treemap | Other | Implemented (untested) | TreemapVisual; binary area partition |
| Map | Map | Pending | geocoding/provider integration |
| Filled map | Map | Pending | geocoding/provider integration |
| Azure map | Map | Host-only | proprietary Microsoft/Azure service |
| Shape map | Map | Technical limitation | custom TopoJSON packaging and host policy |
| ArcGIS maps | Map | Host-only | ESRI/Premium service integration |
| Gauge | Gauge | Implemented (untested) | SummaryVisual; configured min/max and value arc |
| Card | Other | Implemented (untested) | SummaryVisual; one value and category |
| Multi-row card | Other | Implemented (untested) | SummaryVisual; responsive value grid |
| KPI | Other | Partial (untested) | SummaryVisual; value tiles, target/trend roles pending |
| Table | Table | Partial (untested) | TableMatrixVisual; category/series/value; virtualization pending |
| Matrix | Table | Partial (untested) | TableMatrixVisual; category by series; hierarchy/totals pending |
| Slicer | Filter | Implemented (untested) | Category values; multi-select, clear, paging and BasicFilter API |
| Key influencers | AI | Host-only | proprietary analysis service/API |
| Decomposition tree | AI | Host-only | proprietary analysis and host behavior |
| Smart narrative | AI | Host-only | proprietary narrative service |
| Q&A | AI | Host-only | proprietary natural-language service |
| Python visual | R/Python | Technical limitation | sandbox/runtime and package policy |
| R visual | R/Python | Technical limitation | sandbox/runtime and package policy |
| Power Apps visual | Integration | Host-only | host iframe/proprietary integration |
| Power Automate for Power BI | Integration | Host-only | host action/service |
| Paginated report | Integration | Host-only | Reporting Services/host integration |
| Radar chart | AppSource/other | Not applicable | not native core visual |
| Sankey chart | AppSource/other | Not applicable | AppSource visual |

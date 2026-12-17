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
| Line and stacked column | Combo | Pending | separate layered scales |
| Line and clustered column | Combo | Pending | separate layered scales |
| Ribbon chart | Other | Pending | rank and ribbon geometry |
| Waterfall | Other | Pending | cumulative segments and connectors |
| Funnel | Other | Pending | tapered sequence |
| Scatter | Basic | Implemented (untested) | CircleVisual |
| Bubble | Basic | Pending | size field and legend |
| Pie | Basic | Implemented (untested) | CircleVisual |
| Donut | Basic | Implemented (untested) | CircleVisual |
| Treemap | Other | Implemented (untested) | TreemapVisual; binary area partition |
| Map | Map | Pending | geocoding/provider integration |
| Filled map | Map | Pending | geocoding/provider integration |
| Azure map | Map | Host-only | proprietary Microsoft/Azure service |
| Shape map | Map | Technical limitation | custom TopoJSON packaging and host policy |
| ArcGIS maps | Map | Host-only | ESRI/Premium service integration |
| Gauge | Gauge | Pending | SVG arc and needle |
| Card | Other | Pending | single-value layout |
| Multi-row card | Other | Pending | card grid |
| KPI | Other | Pending | indicator, trend, target |
| Table | Table | Pending | virtualization and conditional formatting |
| Matrix | Table | Pending | hierarchy, totals and drill |
| Slicer | Filter | Pending | dedicated filter state |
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

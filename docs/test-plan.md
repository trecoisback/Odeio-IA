# Test plan

## Automated

- Data mapping for categories, series and highlights
- Empty and malformed data
- Solid and gradient paint generation
- Positive and negative 100% stacked data normalization
- Treemap area conservation and zero-value handling
- Funnel order and proportional widths
- Waterfall cumulative positive and negative changes
- Gauge range clamping
- Ribbon rank ordering by category
- Table/matrix response to missing cells and reduced viewport
- Slicer filter target, multi-selection values, and restored filter state
- Animation configuration and stagger
- Stable element identity during updates
- Catalog and matrix existence

## Power BI Desktop

Run each visual in the reference Desktop build and record:

- Category, series and measure roles
- Single and multiple measures
- Multiple categories and large data reductions
- Native formatting properties
- Conditional formatting
- Tooltips
- Keyboard and screen-reader behavior
- Selection, cross-filter and cross-highlight
- Drill-down and drill-up
- Sorting
- Filter state updates
- Entry, exit and update animations
- Positive, negative and mixed-sign stacked data
- Responsive resizing
- Object persistence
- Performance and frame time

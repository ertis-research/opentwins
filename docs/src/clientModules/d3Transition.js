// Mermaid imports `select` from "d3", and d3/d3-selection are marked
// "sideEffects": false, so webpack tree-shakes d3-transition, whose side effect
// patches `selection.prototype.transition`. Without it, hovering a flowchart node
// throws "tooltipElem.transition is not a function". Import it explicitly.
import 'd3-transition';

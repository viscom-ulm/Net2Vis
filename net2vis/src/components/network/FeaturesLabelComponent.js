import React from "react";
import PropTypes from "prop-types";

import * as paths from "../../paths";

const FeaturesLabelComponent = ({
  features,
  x,
  layer_height,
  extreme_dimensions,
  layer,
  edges,
  glyphBottom,
}) => {
  const y = glyphBottom ??
    paths.calculateGlyphBottom(extreme_dimensions, layer_height, layer, edges);
  return (
    <text textAnchor="middle" x={x} y={y + 5 + 12} fontSize="12">
      {features}
    </text>
  );
};

// Proptypes of ToggleBurttons
FeaturesLabelComponent.propTypes = {
  features: PropTypes.number.isRequired,
  x: PropTypes.number.isRequired,
  layer_height: PropTypes.array.isRequired,
  extreme_dimensions: PropTypes.object.isRequired,
  layer: PropTypes.object.isRequired,
  edges: PropTypes.array.isRequired,
  glyphBottom: PropTypes.number,
};

export default FeaturesLabelComponent;

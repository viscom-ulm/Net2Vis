import React from "react";
import PropTypes from "prop-types";

import * as paths from "../../paths";

const NameLabelComponent = ({
  name,
  x,
  layer_height,
  extreme_dimensions,
  layer,
  edges,
  glyphBottom,
  features_above,
  rotate = false,
}) => {
  let y = glyphBottom ??
    paths.calculateGlyphBottom(extreme_dimensions, layer_height, layer, edges);
  y = features_above ? y + 12 + 5 : y;
  const label_y = y + 5 + (rotate ? 0 : 12);
  return (
    <text
      textAnchor={rotate ? "start" : "middle"}
      x={x}
      y={label_y}
      fontSize="12"
      transform={rotate ? `rotate(90 ${x} ${label_y})` : undefined}
    >
      {name}
    </text>
  );
};

// Proptypes of ToggleBurttons
NameLabelComponent.propTypes = {
  name: PropTypes.string.isRequired,
  x: PropTypes.number.isRequired,
  layer_height: PropTypes.array.isRequired,
  extreme_dimensions: PropTypes.object.isRequired,
  layer: PropTypes.object.isRequired,
  edges: PropTypes.array.isRequired,
  glyphBottom: PropTypes.number,
  features_above: PropTypes.bool.isRequired,
  rotate: PropTypes.bool,
};

export default NameLabelComponent;

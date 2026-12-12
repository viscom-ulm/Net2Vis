import React from "react";
import { connect } from "react-redux";
import PropTypes from "prop-types";

import { updateLayerTypes } from "../../actions";
import InputField from "../input/InputField";

const LayerShapeField = ({
  layerTypes,
  selected,
  network,
  id,
  generationMode,
  update,
}) => (
  <InputField
    value={layerTypes[selected].rectangular === true}
    type="switch"
    description="Rectangular Layer Shape"
    action={(event) =>
      update(
        {
          ...layerTypes,
          [selected]: {
            ...layerTypes[selected],
            rectangular: event.target.checked,
          },
        },
        network,
        id,
        generationMode
      )
    }
  />
);

LayerShapeField.propTypes = {
  layerTypes: PropTypes.object.isRequired,
  selected: PropTypes.string.isRequired,
  network: PropTypes.object.isRequired,
  id: PropTypes.string.isRequired,
  generationMode: PropTypes.string.isRequired,
  update: PropTypes.func.isRequired,
};

export default connect(
  (state) => ({
    layerTypes: state.layer_types_settings,
    selected: state.selected_legend_item,
    network: state.network,
    id: state.id,
    generationMode: state.color_mode.generation,
  }),
  { update: updateLayerTypes }
)(LayerShapeField);

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LOAD_PREFERENCES_SUCCESS } from "../../actions/types";
import preferencesReducer from "../../reducers/PreferencesReducer";
import NameLabelComponent from "./NameLabelComponent";

const renderName = (rotate) => {
  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(
    <svg>
      <NameLabelComponent
        name="convolution_layer"
        x={100}
        layer_height={[50, 50]}
        extreme_dimensions={{ max_size: 50 }}
        layer={{ layer: { properties: { input: [0], output: [0] } } }}
        edges={[]}
        features_above={false}
        rotate={rotate}
      />
    </svg>
  );
  return container.querySelector("text");
};

it("keeps names horizontal for saved networks without a rotation preference", () => {
  const preferences = preferencesReducer(undefined, {
    type: LOAD_PREFERENCES_SUCCESS,
    preferences: {},
  });
  expect(preferences.rotate_name_labels.value).toBe(false);
  const label = renderName(preferences.rotate_name_labels.value);
  expect(label.getAttribute("transform")).toBeNull();
  expect(label.getAttribute("text-anchor")).toBe("middle");
  expect(label.getAttribute("y")).toBe("67");
});

it("uses the saved rotation preference to place names below their layers", () => {
  const preferences = preferencesReducer(undefined, {
    type: LOAD_PREFERENCES_SUCCESS,
    preferences: { rotate_name_labels: { value: true } },
  });
  const label = renderName(preferences.rotate_name_labels.value);
  expect(label.getAttribute("transform")).toBe("rotate(90 100 55)");
  expect(label.getAttribute("text-anchor")).toBe("start");
  expect(label.textContent).toBe("convolution_layer");
});

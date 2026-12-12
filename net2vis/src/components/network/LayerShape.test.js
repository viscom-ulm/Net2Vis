import React from "react";
import ReactDOM from "react-dom";
import { act } from "react-dom/test-utils";
import { Provider } from "react-redux";
import { applyMiddleware, createStore } from "redux";
import thunk from "redux-thunk";

import { setColorGenerationMode } from "../../actions";
import LayerTypesApi from "../../api/LayerTypesApi";
import rootReducer from "../../reducers";
import initialState from "../../reducers/initialState";
import Preferences from "../preferences/PreferencesComponent";
import Layer from "./LayerComponent";

jest.mock("./TooltipComponent", () => () => null);

const node = {
  x: 100,
  y: 50,
  width: 20,
  layer: {
    id: 3,
    name: "Concatenate",
    properties: {
      input: [1, 2],
      output: [4],
      dimensions: { in: [3, 4], out: [2, 8] },
      properties: {},
    },
  },
};

const connection = (v, w, y) => ({
  v,
  w,
  points: { points: [{ x: 0, y }, { x: 1, y }] },
});

const edges = [
  connection("1", "3", 20),
  connection("2", "3", 70),
  connection("3", "4", 95),
];

const makeStore = (settings = {}, groups = []) =>
  createStore(
    rootReducer,
    {
      ...initialState,
      id: "example",
      network: { layers: [node.layer] },
      groups,
      preferences_mode: "color",
      selected_legend_item: node.layer.name,
      layer_types_settings: {
        Concatenate: { alias: "Concatenate", color: "#008000", hidden: false, ...settings },
        Dense: { alias: "Dense", color: "#808080" },
      },
      preferences: {
        ...initialState.preferences,
        layer_display_max_height: { value: 50 },
        show_name: { value: true },
        no_colors: { value: true },
      },
      layer_extreme_dimensions: {
        ...initialState.layer_extreme_dimensions,
        min_size: 1,
        max_size: 3,
      },
    },
    applyMiddleware(thunk)
  );

const renderGlyph = (store) => {
  const container = document.createElement("div");
  act(() => {
    ReactDOM.render(
      <Provider store={store}>
        <svg>
          <Layer
            layer={node}
            settings={store.getState().layer_types_settings.Concatenate}
            edges={edges}
          />
        </svg>
      </Provider>,
      container
    );
  });
  const markup = container.cloneNode(true);
  act(() => {
    ReactDOM.unmountComponentAtNode(container);
  });
  return markup;
};

it("encloses all three connections in the rectangle and places labels below it", () => {
  const automatic = renderGlyph(makeStore());
  expect(automatic.querySelector("path").getAttribute("d")).toMatch(/^M 20 /);

  const rectangle = renderGlyph(makeStore({ rectangular: true }));
  expect(rectangle.querySelector("path").getAttribute("d")).toBe(
    "M 0 -30 L 20 -30 V 90 L 0 90 V -30 z"
  );
  const labelPositions = Array.from(rectangle.querySelectorAll("text"), (label) =>
    label.getAttribute("y")
  );
  expect(labelPositions).toEqual(["107", "124"]);
});

it.each([
  ["layer type", []],
  ["group", [{ name: "Concatenate", active: true }]],
])("saves and clears the rectangle for a selected %s", async (_, groups) => {
  const store = makeStore({}, groups);
  const previous = store.getState().layer_types_settings;
  const save = jest.spyOn(LayerTypesApi, "updateLayerTypes")
    .mockImplementation((settings) => Promise.resolve(JSON.stringify(settings)));
  const container = document.createElement("div");

  try {
    act(() => {
      ReactDOM.render(
        <Provider store={store}>
        <Preferences />
      </Provider>,
        container
      );
    });
    const label = Array.from(container.querySelectorAll("label")).find(
      (element) => element.textContent === "Rectangular Layer Shape"
    );
    expect(label).toBeDefined();
    const checkbox = label.querySelector("input");
    expect(checkbox.checked).toBe(false);

    await act(async () => {
      checkbox.click();
    });
    expect(save).toHaveBeenLastCalledWith(
      { ...previous, Concatenate: { ...previous.Concatenate, rectangular: true } },
      "example"
    );
    expect(store.getState().layer_types_settings.Concatenate.rectangular).toBe(true);
    expect(previous.Concatenate.rectangular).toBeUndefined();

    await act(async () => {
      checkbox.click();
    });
    expect(store.getState().layer_types_settings.Concatenate.rectangular).toBe(false);
  } finally {
    act(() => {
      ReactDOM.unmountComponentAtNode(container);
    });
    save.mockRestore();
  }
});

it("keeps the rectangle when regenerating colors", async () => {
  const store = makeStore({ rectangular: true });
  const save = jest.spyOn(LayerTypesApi, "updateLayerTypes")
    .mockImplementation((settings) => Promise.resolve(JSON.stringify(settings)));
  try {
    const { layer_types_settings, network, id } = store.getState();
    await store.dispatch(setColorGenerationMode("Palette", layer_types_settings, network, id));
    expect(store.getState().layer_types_settings.Concatenate.rectangular).toBe(true);
  } finally {
    save.mockRestore();
  }
});

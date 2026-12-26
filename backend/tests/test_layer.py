"""Tests for the layer objects."""
from tensorflow import keras
from translate.layer import Layer


def test_from_keras_uses_first_of_several_outputs():
    inputs = keras.layers.Input((5, 3))
    lstm = keras.layers.LSTM(4, return_state=True)
    lstm(inputs)

    layer = Layer.from_keras('LSTM', lstm.name, lstm)

    assert layer.dimensions == {'in': [5, 3], 'out': [4]}

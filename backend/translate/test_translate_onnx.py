"""Run from backend/ with: python -m unittest translate.test_translate_onnx"""
import os
import tempfile
import unittest

import onnx
from onnx import TensorProto, helper

from translate.translate_onnx import translate_onnx


def value_info(name):
    return helper.make_tensor_value_info(name, TensorProto.FLOAT, [1, 4])


class TranslateOnnxTest(unittest.TestCase):
    def test_unnamed_nodes_are_linked_by_their_tensors(self):
        nodes = [helper.make_node('Relu', ['x'], ['a']),
                 helper.make_node('Sigmoid', ['a'], ['b']),
                 helper.make_node('Tanh', ['b'], ['y'])]
        onnx_graph = helper.make_graph(
            nodes, 'chain', [value_info('x')], [value_info('y')])
        with tempfile.TemporaryDirectory() as directory:
            path = os.path.join(directory, 'model.onnx')
            onnx.save(helper.make_model(onnx_graph), path)
            graph = translate_onnx(path)
        links = [(layer.type, [out.type for out in layer.output])
                 for layer in graph.layers]
        self.assertEqual(
            links, [('Relu', ['Sigmoid']), ('Sigmoid', ['Tanh']), ('Tanh', [])])


if __name__ == '__main__':
    unittest.main()

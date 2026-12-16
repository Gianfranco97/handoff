import os
import unittest
from unittest.mock import patch
from seed import initial

class Seed(unittest.TestCase):
    def test_external_only(self):
        with patch.dict(os.environ, {'HANDOFF_SEED':'["Studio","studio",[["Home","Cover",["Art","Title"]]]]'}):
            self.assertEqual(initial(),('Studio','studio',[['Home','Cover',['Art','Title']]]))

    def test_invalid_seed(self):
        with patch.dict(os.environ, {'HANDOFF_SEED':'["Example","example",[["Home","Cover","abc"]]]'}):
            with self.assertRaises(ValueError):
                initial()

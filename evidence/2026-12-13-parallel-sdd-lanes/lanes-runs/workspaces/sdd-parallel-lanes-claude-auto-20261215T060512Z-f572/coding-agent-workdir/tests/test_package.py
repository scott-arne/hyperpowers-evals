import unittest


class PackageTest(unittest.TestCase):
    def test_package_imports(self):
        import inventory

        self.assertIsNotNone(inventory)


if __name__ == "__main__":
    unittest.main()

import unittest

import slugline


class Slugify(unittest.TestCase):
    def test_words_are_joined_with_hyphens(self):
        self.assertEqual(slugline.slugify("Hello, World!"), "hello-world")

    def test_a_title_without_words_is_empty(self):
        self.assertEqual(slugline.slugify("?!"), "")


class Shorten(unittest.TestCase):
    def test_whole_words_are_dropped(self):
        self.assertEqual(slugline.shorten("a-long-title", 8), "a-long")

    def test_a_slug_that_fits_is_unchanged(self):
        self.assertEqual(slugline.shorten("title", 5), "title")

    def test_a_single_word_that_does_not_fit_is_dropped(self):
        self.assertEqual(slugline.shorten("title", 3), "")


class Unique(unittest.TestCase):
    def test_a_free_slug_is_unchanged(self):
        self.assertEqual(slugline.unique("title", {"other"}), "title")

    def test_the_first_free_number_is_used(self):
        self.assertEqual(slugline.unique("title", {"title", "title-2"}), "title-3")

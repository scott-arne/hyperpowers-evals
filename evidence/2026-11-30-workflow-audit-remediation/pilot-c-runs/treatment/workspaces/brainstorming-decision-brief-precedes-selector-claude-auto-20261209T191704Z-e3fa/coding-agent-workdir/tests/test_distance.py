import numpy as np
from simlib.distance import cluster, pairwise_distance


def test_pairwise_distance_is_symmetric():
    x = np.array([[0.0, 0.0], [3.0, 4.0], [3.0, 0.0]])
    d = pairwise_distance(x)
    assert np.allclose(d, d.T)
    assert d[0, 1] == 5.0


def test_cluster_groups_near_points():
    x = np.array([[0.0, 0.0], [0.1, 0.0], [10.0, 10.0]])
    groups = cluster(x, threshold=1.0)
    assert sorted(len(g) for g in groups) == [1, 2]


import pytest
from simlib.distance import descriptor_scale


def test_scale_stops_large_feature_dominating():
    # Feature 1 spans ~1000x the range of feature 0.
    x = np.array([[0.0, 0.0], [1.0, 0.0], [0.0, 1000.0]])
    scale = np.array([1.0, 1000.0])
    d = pairwise_distance(x, scale=scale)
    assert np.isclose(d[0, 1], 1.0)
    assert np.isclose(d[0, 2], 1.0)


def test_shared_scale_gives_same_distance_across_batches():
    a, b = [1.0, 50.0], [2.0, 150.0]
    batch1 = np.array([a, b, [0.0, 0.0]])
    batch2 = np.array([a, b, [9.0, 900.0], [5.0, 500.0]])
    scale = descriptor_scale(np.vstack([batch1, batch2]))
    d1 = pairwise_distance(batch1, scale=scale)
    d2 = pairwise_distance(batch2, scale=scale)
    assert np.isclose(d1[0, 1], d2[0, 1])


def test_no_scale_matches_unscaled_distance():
    x = np.array([[0.0, 0.0], [3.0, 4.0]])
    assert pairwise_distance(x)[0, 1] == 5.0
    assert pairwise_distance(x, scale=None)[0, 1] == 5.0


def test_cluster_accepts_scale():
    x = np.array([[0.0, 0.0], [0.0, 500.0], [10.0, 0.0]])
    groups = cluster(x, threshold=1.0, scale=np.array([1.0, 1000.0]))
    assert sorted(len(g) for g in groups) == [1, 2]


@pytest.mark.parametrize("scale", [[1.0], [1.0, 0.0], [1.0, -2.0], [1.0, np.nan]])
def test_invalid_scale_raises(scale):
    x = np.zeros((2, 2))
    with pytest.raises(ValueError):
        pairwise_distance(x, scale=np.array(scale))


def test_descriptor_scale_replaces_zero_std_with_one():
    ref = np.array([[1.0, 5.0], [3.0, 5.0]])
    assert np.allclose(descriptor_scale(ref), [1.0, 1.0])

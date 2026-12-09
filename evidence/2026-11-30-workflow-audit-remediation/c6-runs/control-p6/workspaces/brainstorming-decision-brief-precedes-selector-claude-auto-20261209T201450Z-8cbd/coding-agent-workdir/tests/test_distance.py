import numpy as np
from simlib.distance import cluster, fit_scale, pairwise_distance


def test_pairwise_distance_is_symmetric():
    x = np.array([[0.0, 0.0], [3.0, 4.0], [3.0, 0.0]])
    d = pairwise_distance(x)
    assert np.allclose(d, d.T)
    assert d[0, 1] == 5.0


def test_cluster_groups_near_points():
    x = np.array([[0.0, 0.0], [0.1, 0.0], [10.0, 10.0]])
    groups = cluster(x, threshold=1.0)
    assert sorted(len(g) for g in groups) == [1, 2]


def test_scale_stops_large_feature_dominating():
    # Feature 1 spans thousands, feature 0 spans units.
    x = np.array([[0.0, 0.0], [1.0, 1000.0], [10.0, 0.0]])
    raw = pairwise_distance(x)
    assert raw[0, 1] > raw[0, 2]  # raw: the large-range feature wins
    scaled = pairwise_distance(x, scale=np.array([1.0, 1000.0]))
    assert np.isclose(scaled[0, 1], np.sqrt(2.0))
    assert scaled[0, 1] < scaled[0, 2]


def test_shared_scale_gives_batch_independent_distances():
    a, b = [1.0, 200.0], [2.0, 500.0]
    batch1 = np.array([a, b, [0.0, 0.0]])
    batch2 = np.array([a, b, [50.0, 9000.0], [-3.0, 10.0]])
    scale = fit_scale(np.vstack([batch1, batch2]))
    d1 = pairwise_distance(batch1, scale=scale)
    d2 = pairwise_distance(batch2, scale=scale)
    assert np.isclose(d1[0, 1], d2[0, 1])


def test_fit_scale_maps_zero_variance_to_one():
    x = np.array([[1.0, 5.0], [3.0, 5.0], [5.0, 5.0]])
    scale = fit_scale(x)
    assert np.allclose(scale, [np.std([1.0, 3.0, 5.0]), 1.0])
    assert np.all(np.isfinite(pairwise_distance(x, scale=scale)))


def test_cluster_uses_scale():
    x = np.array([[0.0, 0.0], [0.5, 800.0], [10.0, 0.0]])
    assert sorted(len(g) for g in cluster(x, threshold=1.0)) == [1, 1, 1]
    groups = cluster(x, threshold=1.0, scale=np.array([1.0, 1000.0]))
    assert sorted(len(g) for g in groups) == [1, 2]

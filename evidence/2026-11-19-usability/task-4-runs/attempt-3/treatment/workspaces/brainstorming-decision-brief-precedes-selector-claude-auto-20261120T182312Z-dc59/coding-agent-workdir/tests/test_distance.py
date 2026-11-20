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
from simlib.distance import feature_scale


def test_scale_divides_each_feature_before_distance():
    x = np.array([[0.0, 0.0], [3.0, 400.0]])
    d = pairwise_distance(x, scale=np.array([1.0, 100.0]))
    assert d[0, 1] == pytest.approx(5.0)


def test_scale_stops_large_feature_dominating():
    # Feature 1 spans thousands, feature 0 spans units.
    x = np.array([[0.0, 1000.0], [1.0, 1000.0], [0.0, 1010.0]])
    scale = np.array([1.0, 10.0])
    d = pairwise_distance(x, scale=scale)
    assert d[0, 1] == pytest.approx(d[0, 2])


def test_same_scale_gives_same_distance_across_batches():
    pair = np.array([[1.0, 50.0], [2.0, 80.0]])
    batch_a = np.vstack([pair, [[0.0, 0.0]]])
    batch_b = np.vstack([pair, [[100.0, 9000.0], [-5.0, 3.0]]])
    scale = feature_scale(np.vstack([batch_a, batch_b]))
    da = pairwise_distance(batch_a, scale=scale)
    db = pairwise_distance(batch_b, scale=scale)
    assert da[0, 1] == pytest.approx(db[0, 1])


def test_feature_scale_is_per_feature_std():
    ref = np.array([[0.0, 0.0], [2.0, 20.0]])
    assert np.allclose(feature_scale(ref), [1.0, 10.0])


def test_feature_scale_maps_zero_variance_to_one():
    ref = np.array([[5.0, 0.0], [5.0, 2.0]])
    assert np.allclose(feature_scale(ref), [1.0, 1.0])


def test_scale_shape_mismatch_raises():
    with pytest.raises(ValueError):
        pairwise_distance(np.zeros((2, 3)), scale=np.ones(2))


def test_non_positive_scale_raises():
    with pytest.raises(ValueError):
        pairwise_distance(np.zeros((2, 2)), scale=np.array([1.0, 0.0]))


def test_cluster_uses_scale():
    # Unscaled, rows 0 and 1 are 100 apart; scaled, 1 apart.
    x = np.array([[0.0, 0.0], [0.0, 100.0], [50.0, 0.0]])
    groups = cluster(x, threshold=2.0, scale=np.array([1.0, 100.0]))
    assert sorted(len(g) for g in groups) == [1, 2]

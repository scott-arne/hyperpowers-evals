import numpy as np
import pytest
from simlib.distance import Scale, cluster, fit_scale, pairwise_distance


def test_pairwise_distance_is_symmetric():
    x = np.array([[0.0, 0.0], [3.0, 4.0], [3.0, 0.0]])
    d = pairwise_distance(x)
    assert np.allclose(d, d.T)
    assert d[0, 1] == 5.0


def test_cluster_groups_near_points():
    x = np.array([[0.0, 0.0], [0.1, 0.0], [10.0, 10.0]])
    groups = cluster(x, threshold=1.0)
    assert sorted(len(g) for g in groups) == [1, 2]


def test_fit_scale_uses_mean_and_std():
    x = np.array([[0.0, 100.0], [2.0, 300.0]])
    s = fit_scale(x)
    assert np.allclose(s.center, [1.0, 200.0])
    assert np.allclose(s.spread, [1.0, 100.0])


def test_fit_scale_zero_spread_feature_becomes_one():
    x = np.array([[1.0, 5.0], [3.0, 5.0]])
    s = fit_scale(x)
    assert s.spread[1] == 1.0


def test_scale_stops_large_feature_dominating():
    # Feature 0 spans ~1 unit, feature 1 spans ~1000 units.
    x = np.array([[0.0, 0.0], [1.0, 0.0], [0.0, 1000.0]])
    raw = pairwise_distance(x)
    assert raw[0, 2] > 100 * raw[0, 1]
    scale = Scale(center=np.zeros(2), spread=np.array([1.0, 1000.0]))
    d = pairwise_distance(x, scale=scale)
    assert np.isclose(d[0, 1], d[0, 2])


def test_same_scale_gives_same_distance_across_batches():
    pooled = np.array([[0.0, 0.0], [2.0, 200.0], [4.0, 400.0], [1.0, 50.0]])
    scale = fit_scale(pooled)
    pair = np.array([[1.0, 100.0], [2.0, 150.0]])
    batch_a = np.vstack([pair, [[0.0, 0.0]]])
    batch_b = np.vstack([pair, [[50.0, 9000.0], [-3.0, 7.0]]])
    da = pairwise_distance(batch_a, scale=scale)
    db = pairwise_distance(batch_b, scale=scale)
    assert np.isclose(da[0, 1], db[0, 1])


def test_cluster_accepts_scale():
    x = np.array([[0.0, 0.0], [0.5, 500.0], [10.0, 0.0]])
    scale = Scale(center=np.zeros(2), spread=np.array([1.0, 1000.0]))
    groups = cluster(x, threshold=1.0, scale=scale)
    assert sorted(len(g) for g in groups) == [1, 2]


def test_scale_shape_mismatch_raises():
    x = np.zeros((3, 2))
    scale = Scale(center=np.zeros(3), spread=np.ones(3))
    with pytest.raises(ValueError):
        pairwise_distance(x, scale=scale)

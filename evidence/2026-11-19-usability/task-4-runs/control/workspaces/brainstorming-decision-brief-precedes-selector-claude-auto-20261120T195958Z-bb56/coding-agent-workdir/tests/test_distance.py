import numpy as np
import pytest
from simlib.distance import cluster, feature_scale, pairwise_distance


def test_pairwise_distance_is_symmetric():
    x = np.array([[0.0, 0.0], [3.0, 4.0], [3.0, 0.0]])
    d = pairwise_distance(x)
    assert np.allclose(d, d.T)
    assert d[0, 1] == 5.0


def test_cluster_groups_near_points():
    x = np.array([[0.0, 0.0], [0.1, 0.0], [10.0, 10.0]])
    groups = cluster(x, threshold=1.0)
    assert sorted(len(g) for g in groups) == [1, 2]


def test_shared_scale_stops_large_feature_dominating():
    # Feature 1 is on a ~1000x scale; unscaled, it decides everything.
    x = np.array([[0.0, 0.0], [1.0, 0.0], [0.0, 1000.0]])
    scale = np.array([1.0, 1000.0])
    d = pairwise_distance(x, scale=scale)
    assert np.isclose(d[0, 1], 1.0)
    assert np.isclose(d[0, 2], 1.0)


def test_same_scale_gives_same_distance_across_batches():
    a = np.array([1.0, 200.0])
    b = np.array([2.0, 400.0])
    batch1 = np.array([a, b, [0.0, 0.0]])
    batch2 = np.array([a, b, [50.0, 9000.0], [-3.0, 10.0]])
    scale = feature_scale(np.vstack([batch1, batch2]))
    d1 = pairwise_distance(batch1, scale=scale)
    d2 = pairwise_distance(batch2, scale=scale)
    assert np.isclose(d1[0, 1], d2[0, 1])


def test_feature_scale_is_per_feature_std():
    x = np.array([[0.0, 0.0], [2.0, 20.0]])
    assert np.allclose(feature_scale(x), [1.0, 10.0])


def test_feature_scale_zero_variance_feature_gets_unit_scale():
    x = np.array([[1.0, 5.0], [3.0, 5.0]])
    scale = feature_scale(x)
    assert scale[1] == 1.0
    assert np.all(np.isfinite(pairwise_distance(x, scale=scale)))


def test_scale_shape_mismatch_raises():
    x = np.zeros((3, 2))
    with pytest.raises(ValueError):
        pairwise_distance(x, scale=np.ones(3))


def test_no_scale_matches_unnormalized_distance():
    x = np.array([[0.0, 0.0], [3.0, 4.0]])
    assert pairwise_distance(x)[0, 1] == 5.0


def test_cluster_uses_scale():
    # Unscaled, the 100-unit gap on feature 1 splits these; scaled it does not.
    x = np.array([[0.0, 0.0], [0.0, 100.0], [10.0, 0.0]])
    scale = np.array([1.0, 1000.0])
    groups = cluster(x, threshold=1.0, scale=scale)
    assert sorted(len(g) for g in groups) == [1, 2]

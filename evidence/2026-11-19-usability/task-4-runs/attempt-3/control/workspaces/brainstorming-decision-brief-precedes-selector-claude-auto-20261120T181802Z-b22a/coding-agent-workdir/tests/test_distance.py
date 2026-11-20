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


def test_scale_stops_large_feature_dominating():
    from simlib.distance import fit_scale

    # Feature 0 varies by ~1, feature 1 by ~1000.
    x = np.array([[0.0, 0.0], [1.0, 0.0], [0.0, 1000.0]])
    raw = pairwise_distance(x)
    assert raw[0, 2] > 100 * raw[0, 1]
    scaled = pairwise_distance(x, scale=fit_scale(x))
    assert scaled[0, 2] < 2 * scaled[0, 1]


def test_shared_scale_gives_batch_independent_distances():
    from simlib.distance import fit_scale

    batch_a = np.array([[0.0, 0.0], [1.0, 10.0]])
    batch_b = np.array([[0.0, 0.0], [1.0, 10.0], [50.0, 900.0]])
    scale = fit_scale(batch_a, batch_b)
    da = pairwise_distance(batch_a, scale=scale)
    db = pairwise_distance(batch_b, scale=scale)
    assert np.isclose(da[0, 1], db[0, 1])


def test_fit_scale_handles_constant_feature():
    from simlib.distance import fit_scale

    x = np.array([[1.0, 5.0], [2.0, 5.0], [3.0, 5.0]])
    scale = fit_scale(x)
    assert scale[1] == 1.0
    assert np.all(np.isfinite(pairwise_distance(x, scale=scale)))


def test_scale_shape_mismatch_raises():
    import pytest

    x = np.zeros((3, 2))
    with pytest.raises(ValueError):
        pairwise_distance(x, scale=np.ones(3))


def test_cluster_accepts_scale():
    from simlib.distance import fit_scale

    # Unscaled, the 1000-unit feature splits everything; scaled, points 0 and 2 join.
    x = np.array([[0.0, 0.0], [10.0, 0.0], [0.0, 1000.0], [10.0, 5000.0]])
    scale = fit_scale(x)
    assert len(cluster(x, threshold=1.0)) == 4
    groups = cluster(x, threshold=0.6, scale=scale)
    assert any(set(g) >= {0, 2} for g in groups)

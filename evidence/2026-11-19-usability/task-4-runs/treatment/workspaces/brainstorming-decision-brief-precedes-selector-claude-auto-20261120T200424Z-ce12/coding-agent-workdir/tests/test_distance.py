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
    # feature 0 differs by 1000 raw units, feature 1 by 1 unit
    x = np.array([[0.0, 0.0], [1000.0, 1.0]])
    scale = np.array([1000.0, 1.0])
    d = pairwise_distance(x, scale=scale)
    assert np.isclose(d[0, 1], np.sqrt(2.0))


def test_center_and_scale_apply_z_score():
    x = np.array([[10.0, 100.0], [12.0, 300.0]])
    d = pairwise_distance(x, center=np.array([11.0, 200.0]), scale=np.array([2.0, 200.0]))
    assert np.isclose(d[0, 1], np.sqrt(1.0 + 1.0))


def test_fixed_scale_gives_same_distance_across_batches():
    scale = np.array([5.0, 0.5])
    pair = np.array([[1.0, 2.0], [4.0, 3.0]])
    batch_a = np.vstack([pair, [[100.0, 0.0]]])
    batch_b = np.vstack([pair, [[-3.0, 50.0], [7.0, 7.0]]])
    da = pairwise_distance(batch_a, scale=scale)
    db = pairwise_distance(batch_b, scale=scale)
    assert np.isclose(da[0, 1], db[0, 1])


def test_default_matches_raw_euclidean():
    x = np.array([[0.0, 0.0], [3.0, 4.0]])
    assert pairwise_distance(x)[0, 1] == 5.0


def test_zero_scale_raises():
    x = np.array([[0.0, 0.0], [1.0, 1.0]])
    try:
        pairwise_distance(x, scale=np.array([1.0, 0.0]))
    except ValueError:
        return
    raise AssertionError("expected ValueError")


def test_cluster_uses_scale():
    # raw distance 1000 apart, but within threshold once scaled
    x = np.array([[0.0], [1000.0]])
    assert len(cluster(x, threshold=1.0)) == 2
    assert len(cluster(x, threshold=1.0, scale=np.array([1000.0]))) == 1

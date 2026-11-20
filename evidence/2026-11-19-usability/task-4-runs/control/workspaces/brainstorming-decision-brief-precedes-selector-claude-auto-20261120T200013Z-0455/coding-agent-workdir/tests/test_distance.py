import numpy as np
import pytest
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


def test_scale_equalizes_feature_contributions():
    # Feature 1 is 1000x larger in raw units; scaling should cancel that.
    x = np.array([[0.0, 0.0], [1.0, 1000.0]])
    d = pairwise_distance(x, scale=np.array([1.0, 1000.0]))
    assert np.isclose(d[0, 1], np.sqrt(2.0))


def test_shared_scale_gives_batch_independent_distances():
    scale = np.array([2.0, 50.0])
    batch_a = np.array([[0.0, 0.0], [1.0, 10.0], [4.0, 200.0]])
    batch_b = batch_a[:2]
    da = pairwise_distance(batch_a, scale=scale)
    db = pairwise_distance(batch_b, scale=scale)
    assert np.allclose(da[:2, :2], db)


def test_scale_none_keeps_raw_euclidean():
    x = np.array([[0.0, 0.0], [3.0, 4.0]])
    assert pairwise_distance(x, scale=None)[0, 1] == 5.0


@pytest.mark.parametrize("bad", [np.array([1.0]), np.array([1.0, 0.0]), np.array([1.0, -2.0])])
def test_invalid_scale_raises(bad):
    x = np.array([[0.0, 0.0], [3.0, 4.0]])
    with pytest.raises(ValueError):
        pairwise_distance(x, scale=bad)


def test_cluster_uses_scale():
    x = np.array([[0.0, 0.0], [0.0, 500.0]])
    assert len(cluster(x, threshold=1.0)) == 2
    assert len(cluster(x, threshold=1.0, scale=np.array([1.0, 1000.0]))) == 1

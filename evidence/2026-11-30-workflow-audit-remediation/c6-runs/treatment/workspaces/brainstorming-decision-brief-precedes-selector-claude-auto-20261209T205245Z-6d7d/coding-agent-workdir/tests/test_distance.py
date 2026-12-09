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

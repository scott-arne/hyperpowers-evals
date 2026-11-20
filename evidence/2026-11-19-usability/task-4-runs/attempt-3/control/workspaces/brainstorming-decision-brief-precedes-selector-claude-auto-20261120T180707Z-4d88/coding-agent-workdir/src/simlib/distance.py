"""Pairwise distances over molecular descriptor vectors."""

import numpy as np


def pairwise_distance(descriptors: np.ndarray) -> np.ndarray:
    """Compute the pairwise Euclidean distance matrix.

    :param descriptors: Array of shape (n_molecules, n_features).
    :returns: Symmetric array of shape (n_molecules, n_molecules).
    """
    diff = descriptors[:, None, :] - descriptors[None, :, :]
    return np.sqrt((diff**2).sum(axis=-1))


def cluster(descriptors: np.ndarray, threshold: float) -> list[list[int]]:
    """Single-linkage cluster molecules under a distance threshold.

    :param descriptors: Array of shape (n_molecules, n_features).
    :param threshold: Maximum linkage distance.
    :returns: List of clusters, each a list of row indices.
    """
    dist = pairwise_distance(descriptors)
    n = dist.shape[0]
    parent = list(range(n))

    def find(i: int) -> int:
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for i in range(n):
        for j in range(i + 1, n):
            if dist[i, j] <= threshold:
                parent[find(i)] = find(j)

    groups: dict[int, list[int]] = {}
    for i in range(n):
        groups.setdefault(find(i), []).append(i)
    return list(groups.values())

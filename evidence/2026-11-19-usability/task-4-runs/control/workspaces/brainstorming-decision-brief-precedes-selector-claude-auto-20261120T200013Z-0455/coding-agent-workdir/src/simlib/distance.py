"""Pairwise distances over molecular descriptor vectors."""

import numpy as np


def pairwise_distance(
    descriptors: np.ndarray, scale: np.ndarray | None = None
) -> np.ndarray:
    """Compute the pairwise Euclidean distance matrix.

    Each feature is divided by its entry in ``scale`` before distances are
    computed, so features measured in large units do not dominate. Compute
    ``scale`` once (e.g. per-feature std over a reference set or all batches
    pooled) and pass the same array for every batch; scaling each batch by its
    own statistics would make distances incomparable across batches.

    :param descriptors: Array of shape (n_molecules, n_features).
    :param scale: Optional positive array of shape (n_features,). ``None``
        computes raw Euclidean distance.
    :returns: Symmetric array of shape (n_molecules, n_molecules).
    :raises ValueError: If ``scale`` has the wrong shape or non-positive entries.
    """
    if scale is not None:
        scale = np.asarray(scale, dtype=float)
        if scale.shape != (descriptors.shape[1],):
            raise ValueError(
                f"scale must have shape ({descriptors.shape[1]},), got {scale.shape}"
            )
        if not np.all(scale > 0):
            raise ValueError("scale entries must be positive")
        descriptors = descriptors / scale
    diff = descriptors[:, None, :] - descriptors[None, :, :]
    return np.sqrt((diff**2).sum(axis=-1))


def cluster(
    descriptors: np.ndarray, threshold: float, scale: np.ndarray | None = None
) -> list[list[int]]:
    """Single-linkage cluster molecules under a distance threshold.

    :param descriptors: Array of shape (n_molecules, n_features).
    :param threshold: Maximum linkage distance, in scaled units if ``scale``
        is given.
    :param scale: Optional per-feature scale; see :func:`pairwise_distance`.
    :returns: List of clusters, each a list of row indices.
    """
    dist = pairwise_distance(descriptors, scale)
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

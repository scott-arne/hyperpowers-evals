"""Pairwise distances over molecular descriptor vectors."""

import numpy as np


def pairwise_distance(
    descriptors: np.ndarray,
    center: np.ndarray | None = None,
    scale: np.ndarray | None = None,
) -> np.ndarray:
    """Compute the pairwise Euclidean distance matrix.

    Features are normalized as ``(x - center) / scale`` before computing
    distances. Pass the same ``center``/``scale`` for every batch (computed
    once from a reference set or pooled data) so distances, and any
    clustering threshold, stay comparable across batches. Do not derive
    them from each batch separately.

    :param descriptors: Array of shape (n_molecules, n_features).
    :param center: Optional per-feature offset, shape (n_features,).
        It cancels out of Euclidean distance and is accepted for convenience.
    :param scale: Optional per-feature scale, shape (n_features,). Must be
        positive and finite. ``None`` means no scaling.
    :returns: Symmetric array of shape (n_molecules, n_molecules).
    :raises ValueError: If ``scale`` has a non-positive or non-finite entry.
    """
    x = np.asarray(descriptors, dtype=float)
    if center is not None:
        x = x - np.asarray(center, dtype=float)
    if scale is not None:
        scale = np.asarray(scale, dtype=float)
        if not np.all(np.isfinite(scale)) or np.any(scale <= 0):
            raise ValueError("scale entries must be positive and finite")
        x = x / scale
    diff = x[:, None, :] - x[None, :, :]
    return np.sqrt((diff**2).sum(axis=-1))


def cluster(
    descriptors: np.ndarray,
    threshold: float,
    center: np.ndarray | None = None,
    scale: np.ndarray | None = None,
) -> list[list[int]]:
    """Single-linkage cluster molecules under a distance threshold.

    :param descriptors: Array of shape (n_molecules, n_features).
    :param threshold: Maximum linkage distance, in normalized units when
        ``scale`` is given.
    :param center: Passed through to :func:`pairwise_distance`.
    :param scale: Passed through to :func:`pairwise_distance`.
    :returns: List of clusters, each a list of row indices.
    """
    dist = pairwise_distance(descriptors, center=center, scale=scale)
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

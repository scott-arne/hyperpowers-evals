"""Pairwise distances over molecular descriptor vectors."""

import numpy as np


def feature_scale(descriptors: np.ndarray) -> np.ndarray:
    """Compute a per-feature scale for normalizing descriptors.

    Compute this once from a reference set (or all batches pooled) and pass
    the same result to every ``pairwise_distance``/``cluster`` call, so that
    distances and thresholds mean the same thing in every batch.

    :param descriptors: Array of shape (n_molecules, n_features).
    :returns: Array of shape (n_features,) holding each feature's standard
        deviation; zero-variance features get a scale of 1.
    """
    std = descriptors.std(axis=0)
    return np.where(std > 0, std, 1.0)


def pairwise_distance(
    descriptors: np.ndarray, scale: np.ndarray | None = None
) -> np.ndarray:
    """Compute the pairwise Euclidean distance matrix.

    :param descriptors: Array of shape (n_molecules, n_features).
    :param scale: Optional per-feature scale of shape (n_features,), usually
        from ``feature_scale``. Each feature is divided by its scale before
        computing distances. ``None`` leaves descriptors unnormalized.
    :returns: Symmetric array of shape (n_molecules, n_molecules).
    :raises ValueError: If ``scale`` does not match the number of features.
    """
    if scale is not None:
        scale = np.asarray(scale)
        if scale.shape != (descriptors.shape[1],):
            raise ValueError(
                f"scale has shape {scale.shape}, expected ({descriptors.shape[1]},)"
            )
        descriptors = descriptors / scale
    diff = descriptors[:, None, :] - descriptors[None, :, :]
    return np.sqrt((diff**2).sum(axis=-1))


def cluster(
    descriptors: np.ndarray, threshold: float, scale: np.ndarray | None = None
) -> list[list[int]]:
    """Single-linkage cluster molecules under a distance threshold.

    :param descriptors: Array of shape (n_molecules, n_features).
    :param threshold: Maximum linkage distance.
    :param scale: Optional per-feature scale passed to ``pairwise_distance``.
    :returns: List of clusters, each a list of row indices.
    """
    dist = pairwise_distance(descriptors, scale=scale)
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

"""Pairwise distances over molecular descriptor vectors."""

import numpy as np


def descriptor_scale(reference: np.ndarray) -> np.ndarray:
    """Per-feature scale (standard deviation) from a reference descriptor set.

    Compute this once from data pooled across all batches and pass the same
    result to every ``pairwise_distance``/``cluster`` call, so distances and
    cluster thresholds mean the same thing in every batch. Features with zero
    spread in the reference get a scale of 1 (left unscaled).

    :param reference: Array of shape (n_molecules, n_features).
    :returns: Array of shape (n_features,), all positive.
    """
    std = np.asarray(reference, dtype=float).std(axis=0)
    return np.where(std > 0, std, 1.0)


def _validate_scale(scale: np.ndarray, n_features: int) -> np.ndarray:
    scale = np.asarray(scale, dtype=float)
    if scale.shape != (n_features,):
        raise ValueError(
            f"scale must have shape ({n_features},), got {scale.shape}"
        )
    if not np.all(np.isfinite(scale)) or np.any(scale <= 0):
        raise ValueError("scale values must be finite and positive")
    return scale


def pairwise_distance(
    descriptors: np.ndarray, scale: np.ndarray | None = None
) -> np.ndarray:
    """Compute the pairwise Euclidean distance matrix.

    :param descriptors: Array of shape (n_molecules, n_features).
    :param scale: Optional per-feature divisor of shape (n_features,), e.g.
        from :func:`descriptor_scale` on a pooled reference set. Use the same
        scale for every batch you intend to compare. ``None`` means no scaling.
    :returns: Symmetric array of shape (n_molecules, n_molecules).
    """
    if scale is not None:
        descriptors = descriptors / _validate_scale(scale, descriptors.shape[1])
    diff = descriptors[:, None, :] - descriptors[None, :, :]
    return np.sqrt((diff**2).sum(axis=-1))


def cluster(
    descriptors: np.ndarray, threshold: float, scale: np.ndarray | None = None
) -> list[list[int]]:
    """Single-linkage cluster molecules under a distance threshold.

    :param descriptors: Array of shape (n_molecules, n_features).
    :param threshold: Maximum linkage distance (in scaled units if ``scale``
        is given).
    :param scale: Optional per-feature scale; see :func:`pairwise_distance`.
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

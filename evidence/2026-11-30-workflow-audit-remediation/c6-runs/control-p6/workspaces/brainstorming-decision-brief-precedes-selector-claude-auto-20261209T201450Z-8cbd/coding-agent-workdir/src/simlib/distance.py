"""Pairwise distances over molecular descriptor vectors."""

import numpy as np


def fit_scale(descriptors: np.ndarray) -> np.ndarray:
    """Compute a per-feature scale for use with :func:`pairwise_distance`.

    Fit this once on a reference set (for example all assay batches pooled)
    and pass the same result to every batch, so distances and cluster
    thresholds mean the same thing across batches. Fitting per batch would
    make the scaled descriptors depend on which batch a molecule is in.

    :param descriptors: Array of shape (n_molecules, n_features).
    :returns: Array of shape (n_features,) holding each feature's standard
        deviation, with zero-variance features set to 1.
    """
    scale = np.std(descriptors, axis=0)
    return np.where(scale > 0, scale, 1.0)


def pairwise_distance(
    descriptors: np.ndarray, scale: np.ndarray | None = None
) -> np.ndarray:
    """Compute the pairwise Euclidean distance matrix.

    :param descriptors: Array of shape (n_molecules, n_features).
    :param scale: Optional array of shape (n_features,). Each feature is
        divided by its scale before distances are taken, so features on
        large numeric ranges do not dominate. Use :func:`fit_scale` on a
        shared reference set. ``None`` uses the raw descriptors.
    :returns: Symmetric array of shape (n_molecules, n_molecules).
    """
    if scale is not None:
        descriptors = descriptors / scale
    diff = descriptors[:, None, :] - descriptors[None, :, :]
    return np.sqrt((diff**2).sum(axis=-1))


def cluster(
    descriptors: np.ndarray, threshold: float, scale: np.ndarray | None = None
) -> list[list[int]]:
    """Single-linkage cluster molecules under a distance threshold.

    :param descriptors: Array of shape (n_molecules, n_features).
    :param threshold: Maximum linkage distance.
    :param scale: Optional per-feature scale passed to :func:`pairwise_distance`.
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

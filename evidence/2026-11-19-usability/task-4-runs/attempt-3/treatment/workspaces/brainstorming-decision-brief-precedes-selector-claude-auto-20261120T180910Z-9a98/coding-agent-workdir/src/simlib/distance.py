"""Pairwise distances over molecular descriptor vectors."""

from typing import NamedTuple

import numpy as np


class Scale(NamedTuple):
    """Per-feature normalization: features become ``(x - center) / spread``.

    Fit once on reference data (e.g. all batches pooled) with :func:`fit_scale`
    and pass the same instance for every batch, so distances and cluster
    thresholds mean the same thing across batches.
    """

    center: np.ndarray
    spread: np.ndarray


def fit_scale(descriptors: np.ndarray) -> Scale:
    """Compute a z-score :class:`Scale` from reference descriptors.

    Features with zero standard deviation get a spread of 1.

    :param descriptors: Array of shape (n_molecules, n_features).
    :returns: Scale with per-feature mean and standard deviation.
    """
    center = descriptors.mean(axis=0)
    spread = descriptors.std(axis=0)
    spread = np.where(spread == 0, 1.0, spread)
    return Scale(center=center, spread=spread)


def pairwise_distance(
    descriptors: np.ndarray, scale: Scale | None = None
) -> np.ndarray:
    """Compute the pairwise Euclidean distance matrix.

    :param descriptors: Array of shape (n_molecules, n_features).
    :param scale: Optional per-feature normalization applied before computing
        distances. Use the same scale for every batch you intend to compare.
        If omitted, raw descriptor values are used.
    :returns: Symmetric array of shape (n_molecules, n_molecules).
    :raises ValueError: If the scale does not match the number of features.
    """
    if scale is not None:
        n_features = descriptors.shape[1]
        if scale.center.shape != (n_features,) or scale.spread.shape != (n_features,):
            raise ValueError(
                f"scale has shape center={scale.center.shape}, "
                f"spread={scale.spread.shape}; expected ({n_features},)"
            )
        descriptors = (descriptors - scale.center) / scale.spread
    diff = descriptors[:, None, :] - descriptors[None, :, :]
    return np.sqrt((diff**2).sum(axis=-1))


def cluster(
    descriptors: np.ndarray, threshold: float, scale: Scale | None = None
) -> list[list[int]]:
    """Single-linkage cluster molecules under a distance threshold.

    :param descriptors: Array of shape (n_molecules, n_features).
    :param threshold: Maximum linkage distance, in scaled units if ``scale``
        is given.
    :param scale: Optional normalization passed to :func:`pairwise_distance`.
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

# Where these files came from

| File | Origin | Terms |
|---|---|---|
| `human-brain.bin.gz` | Adapted from **Brain for Blender** by Anderson Winkler, https://brainder.org/brain-for-blender | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| `digital-net.bin.gz` | Outline points taken from the same model | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) |
| `imperfect-architect-echoes.mp3` | *The Imperfect Architect: Echoes*. Original instrumental generated for this project with ChatGPT, from a general brief with no third-party reference | Project asset |
| `brain-outer.webp`, `brain-section.webp` | Original drawings made by `tools/synapse_art.py` | Project asset |
| `seal.svg` | Original artwork | Project asset |

## The 3D human brain

It is one real person's brain, reconstructed by its author from 12 averaged MRI volumes and published openly without identifying details. It is not a patient record, and it was not collected by this project.

- Source files: `pial_DK_mz3.tar.bz2` (6,207,513 bytes, SHA-256 `bd75e17c39e035fdee6dd8ce187624a9593e6f91dab24137e68c8f96d6c9965f`) and `subcortical_mz3.tar.bz2` (2,614,503 bytes, SHA-256 `107ba6ff18b7036ddce28b85628f54ae9910d7aa9f2030421ecd9d9c15f18b5f`), downloaded 26 December 2026.
- Region borders come from the author's files, which use the Desikan-Killiany atlas and FreeSurfer's automatic labels.
- Changes made by `tools/human_brain.py`: single missing triangles along region borders filled, areas grouped, the surface reduced from about 812,000 to 42,030 triangles, groove depth baked in as shading, then moved and scaled.
- "Prefrontal cortex" here is a group of eight atlas areas: superior frontal, rostral middle frontal, the three inferior frontal parts, lateral and medial orbitofrontal, and frontal pole. The atlas's superior frontal area reaches a little further back than prefrontal cortex does.
- "Ventral striatum" is shown by the atlas's accumbens area, which is its main part but not all of it.

The author does not endorse this page. Anyone may reuse the two `.bin.gz` files under the same licence. That licence covers those two files, not the rest of the site.

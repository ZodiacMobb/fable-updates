# 3D models (Meshy exports)

The restaurant scene (`web/diner3d.js`, three.js r128) loads rigged people listed in `web/models.js`.
Anything missing or failing to load falls back to the built-in shapes, so the game never breaks.

## Adding a person
1. In Meshy: generate the character, **Rig** it (humanoid), add the **Walking** animation, export **GLB**.
   Any Meshy humanoid works: the game expects bones named `Hips`, `Spine01`, `Spine02`, `Head`,
   `LeftArm`/`RightArm`, `LeftForeArm`/`RightForeArm`, `LeftUpLeg`/`RightUpLeg`, `LeftLeg`/`RightLeg`, `LeftFoot`/`RightFoot`.
2. Shrink it (Meshy exports are ~40 MB, mostly 4K textures). From the repo root:
   `npm i -g @gltf-transform/cli` once, then
   `gltf-transform resize in.glb tmp.glb --width 1024 --height 1024 && gltf-transform jpeg tmp.glb out.glb`
   (or use `tools/slim-model.mjs in.glb out.glb`, which also drops the normal and roughness maps). Aim for about 1 MB.
3. Save it as `web/assets/people/<short-name>.glb` (lowercase, dashes) and add a line to `people` in `web/models.js`.
4. Run `python3 desktop/sync.py` so the PC app gets it too.

Optional fields per person: `scale` (1 = auto height of 1.72 m), `walk` (clip name if not "Walking").

## How the motions work
- **Walking** plays the model's own clip (hip drift removed so they stay on their path).
- **Sitting, reading the menu, waving, eating, paying, chatting, arms crossed, writing an order,
  carrying plates, placing food and wiping** are posed on the skeleton in code (`poseDeltas` in `diner3d.js`),
  blended in and out, so every Meshy humanoid gets them without extra exports.
- If you export more Meshy clips (for example a sitting or waving animation), they can replace the coded poses later.

## Props
`props` in `web/models.js` maps a placeholder key (table, chair, booth, counter, oven, plant, ...) to a GLB.
Keep 1 unit = 1 meter, origin at the floor in the middle of the object, front facing +Z.

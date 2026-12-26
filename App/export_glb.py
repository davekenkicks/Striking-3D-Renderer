"""Turn the Blender file into fighter.glb, the format three.js loads.

    python export_glb.py fighter_orthodox.blend fighter.glb      (needs: pip install bpy)

By hand in Blender it is File > Export > glTF 2.0 (.glb), with the fighter selected and
"Selected Objects" ticked.
"""
import sys

import bpy

source, target = sys.argv[-2:]
bpy.ops.wm.open_mainfile(filepath=source)

# Only the fighter goes along. The page makes its own floor, lights and camera.
for obj in bpy.data.objects:
    obj.select_set(obj.name in ("Body", "Fighter_Rig"))

bpy.ops.export_scene.gltf(
    filepath=target,
    export_format="GLB",
    use_selection=True,
    export_def_bones=True,       # leave out the posing handles, which only work in Blender
    export_animations=True,      # the stance travels as a one-frame animation
    export_force_sampling=True,  # work out where the handles put each bone, and save that
    export_optimize_animation_size=False,
)

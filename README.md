# Fighter viewer

- `App/index.html`: the page
- `App/app.js`: the three.js code, in seven numbered parts
- `App/fighter.glb`: the fighter, exported from Blender
- `App/export_glb.py`: makes `fighter.glb` from the Blender file
- `Models/fighter.blend`: the original Blender file

## Run it on your computer

Browsers won't load a 3D file from a page you open by double-clicking, so start a small local server.
With [Node.js](https://nodejs.org) installed, open a terminal in this folder:

    cd App
    npx --yes http-server -p 8000 -a 127.0.0.1 -c-1

Then open http://127.0.0.1:8000. You need to be online, because three.js loads from the web.

If you have Python instead, `python -m http.server 8000` works too (on a Mac, use `python3`).

## After changing the fighter in Blender

Inside the `App` folder:

    pip install bpy
    python export_glb.py ../Models/fighter.blend fighter.glb

Then reload the page. `pip install bpy` needs Python 3.13.

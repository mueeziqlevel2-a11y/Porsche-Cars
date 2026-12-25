# Porsche Showcase — Optional High-Poly `.glb` 3D Model Upgrade

Every Porsche model in this app works out of the box with custom procedural Three.js geometry (including X-Ray GLSL shader, Exploded View, animated Engine internals, Interior cockpit, and Cutaway clipping plane).

To upgrade any model to an ultra-high-poly CAD / Sketchfab `.glb` mesh automatically, place the file in:

```
public/models/gt3rs.glb
public/models/turbo-s.glb
public/models/taycan-gt.glb
public/models/gt4-rs.glb
public/models/918-spyder.glb
```

The viewport automatically checks `/models/{carId}.glb`, normalizes scale to the car's real wheelbase/length, grounds it flush on the studio floor, and enables shadows and reflections.

Prototype made by **Mueez Ahmed** (FAST NUCES Software Engineering).

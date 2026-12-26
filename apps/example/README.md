# Example

Demo app for the packages in this repository, also used for the [device checks](../../Contributing.md#device-checks).

From the repository root:

```sh
npm install
npm run example
```

Run `npm run prebuild --workspace apps/example` after changing a config plugin, and `npm run build` after changing TypeScript in a package.

## Screens

- **Spatial UI**: depth, material, a 3D model, rotation and a subwindow
- **Dynamic JS**: swaps UI code while the app is running

## DynamicBundleHost

`src/dynamic/` loads a CommonJS or JSX bundle from a string or URL and mounts it. A failed load keeps the previous bundle on screen.

It evaluates code with `new Function` and has no sandbox. The import allowlist is not a security boundary, so only run code you trust. Development use only.

## Credits

`assets/models/fox.glb` is [Fox](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Fox) from the Khronos glTF sample assets, unmodified: model by PixelMannen ([CC0](https://creativecommons.org/publicdomain/zero/1.0/legalcode)), rigging and animation by tomkranis, and conversion to glTF by @AsoboStudio and @scurest (both [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/legalcode)).

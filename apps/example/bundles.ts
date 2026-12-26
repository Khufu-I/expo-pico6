/** Raw JSX, transformed on the device. Brings its own Host, which DynamicBundleHost flattens. */
export const jsxBundle = (n: number) => `
import { Host, Column, Text } from '@expo/ui/jetpack-compose';
import { paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { Material, backgroundMaterial, zOffset } from '@expo-pico6/ui';

export default function Card() {
  return (
    <Host matchContents>
      <Column modifiers={[zOffset(${12 + (n % 4) * 8}), backgroundMaterial(true, Material.Thick), paddingAll(24)]}>
        <Text>Dynamic JSX bundle #${n}</Text>
      </Column>
    </Host>
  );
}
`;

/** Already transpiled CommonJS: nothing to transform on the device. */
export const jsBundle = (n: number) => `
const { jsx, jsxs } = require('react/jsx-runtime');
const { Column, Text } = require('@expo/ui/jetpack-compose');
const { paddingAll } = require('@expo/ui/jetpack-compose/modifiers');
const { Material, backgroundMaterial, zOffset } = require('@expo-pico6/ui');
module.exports = () => jsx(Column, {
  modifiers: [zOffset(${12 + (n % 4) * 8}), backgroundMaterial(true, Material.Regular), paddingAll(24)],
  children: jsx(Text, { children: 'Dynamic JS bundle #${n}' }),
});
`;

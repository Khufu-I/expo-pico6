import { Button, Column, Host, Row, Text } from "@expo/ui/jetpack-compose";
import {
  fillMaxSize,
  paddingAll,
  size,
} from "@expo/ui/jetpack-compose/modifiers";
import {
  backgroundMaterial,
  type LoadedModel,
  Material,
  MaterialHighlight,
  Model,
  NormalizedPoint3D,
  offset,
  Resizability,
  Rotation3D,
  RotationAxis3D,
  rotate3D,
  SpatialModelView,
  Subwindow,
  TabBar,
} from "@expo-pico6/ui";
import { useRef, useState } from "react";
import { StyleSheet, View } from "react-native";

import { jsBundle, jsxBundle } from "./bundles";
import {
  DynamicBundleHost,
  type DynamicBundleHostRef,
} from "./src/dynamic/DynamicBundleHost";

const MODEL =
  "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Fox/glTF-Binary/Fox.glb";

function StaticScreen() {
  const [status, setStatus] = useState("Loading model…");
  const [model, setModel] = useState<LoadedModel>();

  const onSuccess = (loaded: LoadedModel) => {
    const player = loaded.animationPlayer;
    const clips = player.getAnimationResources();
    if (clips[0]) player.playAnimation(clips[0].repeat(-1));
    setModel(loaded);
    setStatus(
      `Loaded, clips: ${clips.map((clip) => clip.getName()).join(", ") || "none"}`,
    );
  };

  return (
    <Host style={styles.fill}>
      <Column
        modifiers={[fillMaxSize(), paddingAll(32)]}
        verticalArrangement={{ spacedBy: 16 }}
      >
        <Column
          modifiers={[
            offset(24),
            backgroundMaterial(true, Material.Thick, MaterialHighlight.Visible),
            paddingAll(16),
          ]}
        >
          <Text>Interactive 3D Preview</Text>
          <Text>{status}</Text>
          <SpatialModelView
            source={{ uri: MODEL }}
            resizability={Resizability.FitInside}
            onSuccess={onSuccess}
            onError={(reason) => setStatus(`Failed: ${reason}`)}
            modifiers={[size(240, 240)]}
          >
            {model && <Model model={model} />}
          </SpatialModelView>
        </Column>
        {/* Negative degree around Y swings the right edge towards the viewer. Positive would swing it behind the window. */}
        <Row
          modifiers={[
            rotate3D(-20, RotationAxis3D.Y, NormalizedPoint3D.Left),
            backgroundMaterial(true, Material.Thick, MaterialHighlight.Visible),
            paddingAll(16),
          ]}
        >
          <Text>Rotated -20° around Y</Text>
        </Row>
      </Column>
      <Subwindow
        placement="Default"
        offset={24}
        rotation3D={Rotation3D(-12, RotationAxis3D.Y, NormalizedPoint3D.Left)}
      >
        <Column modifiers={[paddingAll(24)]}>
          <Text>Inspector Panel</Text>
        </Column>
      </Subwindow>
    </Host>
  );
}

const nextFrame = () => new Promise(requestAnimationFrame);

function DynamicScreen() {
  const host = useRef<DynamicBundleHostRef>(null);
  const count = useRef(1);
  const [log, setLog] = useState("");

  // Gate 3: 50 swaps, reporting JS-side time from load() to the next frame.
  const stress = async () => {
    const times: number[] = [];
    for (let i = 0; i < 50; i++) {
      const start = performance.now();
      await host.current?.load({ code: jsBundle(++count.current) });
      await nextFrame();
      times.push(performance.now() - start);
    }
    const mean = times.reduce((a, b) => a + b, 0) / times.length;
    setLog(
      `50 swaps: mean ${mean.toFixed(1)} ms, max ${Math.max(...times).toFixed(1)} ms`,
    );
  };

  const swap = async (code: string, format: "js" | "jsx") => {
    try {
      setLog(`Revision ${await host.current?.load({ code, format })}`);
    } catch (e) {
      setLog(String(e));
    }
  };

  return (
    <View style={styles.fill}>
      <Host style={styles.controls}>
        <Column modifiers={[paddingAll(16)]}>
          <Row horizontalArrangement={{ spacedBy: 12 }}>
            <Button onClick={() => swap(jsBundle(++count.current), "js")}>
              <Text>Swap JS</Text>
            </Button>
            <Button onClick={() => swap(jsxBundle(++count.current), "jsx")}>
              <Text>Swap JSX</Text>
            </Button>
            <Button onClick={() => swap(`require('fs')`, "js")}>
              <Text>Blocked import</Text>
            </Button>
            <Button onClick={stress}>
              <Text>50 swaps</Text>
            </Button>
          </Row>
          <Text>{log}</Text>
        </Column>
      </Host>
      <DynamicBundleHost
        ref={host}
        style={styles.fill}
        source={{ code: jsxBundle(1), format: "jsx" }}
        fallback={<Text>No bundle</Text>}
        onError={(e) => setLog(String(e))}
      />
    </View>
  );
}

export default function App() {
  const [tab, setTab] = useState("static");
  return (
    <View style={styles.fill}>
      <Host matchContents>
        <TabBar
          items={[
            { key: "static", title: "Spatial UI" },
            { key: "dynamic", title: "Dynamic JS" },
          ]}
          selectedKey={tab}
          onSelect={setTab}
        />
      </Host>
      {tab === "static" ? <StaticScreen /> : <DynamicScreen />}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  controls: { height: 140 },
});

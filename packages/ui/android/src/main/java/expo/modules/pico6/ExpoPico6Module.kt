package expo.modules.pico6

import android.net.Uri
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.foundation.effect3d.rotate3D
import com.pico.spatial.ui.foundation.effect3d.scale3D
import com.pico.spatial.ui.foundation.layout.offset
import com.pico.spatial.ui.foundation.material.backgroundMaterial
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.recordFromMap
import expo.modules.ui.ExpoUIView
import expo.modules.ui.ModifierRegistry

private val MODIFIERS = listOf("offsetZ", "backgroundMaterial", "rotate3D", "scale3D")

class ExpoPico6Module : Module() {
  private val context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("ExpoPico6")

    OnCreate {
      ModifierRegistry.register("offsetZ") { map, _, ctx, _ ->
        val record = recordFromMap<ZOffsetRecord>(map, ctx)
        // Exported as offset in JS. Registered as "offsetZ" because @expo/ui already registers "offset" for x and y.
        Modifier.offset(z = record.z.dp)
      }
      ModifierRegistry.register("backgroundMaterial") { map, _, ctx, _ ->
        val record = recordFromMap<BackgroundMaterialRecord>(map, ctx)
        Modifier.backgroundMaterial(
          enable = record.enable,
          style = record.toMaterial(),
          highlight = record.toHighlight()
        )
      }
      ModifierRegistry.register("rotate3D") { map, _, ctx, _ ->
        val record = recordFromMap<Rotate3DRecord>(map, ctx)
        Modifier.rotate3D(degree = record.degree, axis = record.axis(), pivot = record.pivot())
      }
      ModifierRegistry.register("scale3D") { map, _, ctx, _ ->
        val record = recordFromMap<Scale3DRecord>(map, ctx)
        Modifier.scale3D(record.scaleX, record.scaleY, record.scaleZ, record.pivot())
      }
    }

    OnDestroy {
      MODIFIERS.forEach(ModifierRegistry::unregister)
    }

    AsyncFunction("cacheAsset") Coroutine { url: String ->
      Uri.fromFile(SpatialAssetCache.resolve(context, url)).toString()
    }

    AsyncFunction("clearAssetCache") {
      SpatialAssetCache.clear(context)
    }

    spatialMathFunctions()

    ExpoUIView<SpatialModelViewProps>("SpatialModelView") {
      val onLoad by Event<Unit>()
      val onSuccess by Event<ModelLoadedEvent>()
      val onError by Event<ErrorEvent>()
      Content { props ->
        SpatialModelViewContent(props, { onLoad(Unit) }, { onSuccess(it) }, { onError(it) })
      }
    }

    ExpoUIView<StereoImageProps>("StereoImage") {
      val onError by Event<ErrorEvent>()
      Content { props -> StereoImageContent(props) { onError(it) } }
    }

    ExpoUIView<SubwindowProps>("Subwindow") {
      Content { props -> SubwindowContent(props) }
    }

    ExpoUIView<ToolbarProps>("Toolbar") {
      Content { props -> ToolbarContent(props) }
    }

    ExpoUIView<SpatialPopupProps>("SpatialPopup") {
      val onDismissRequest by Event<Unit>()
      Content { props -> SpatialPopupContent(props) { onDismissRequest(Unit) } }
    }

    ExpoUIView<TabBarProps>("TabBar") {
      val onSelect by Event<TabSelectedEvent>()
      Content { props -> TabBarContent(props) { onSelect(it) } }
    }
  }
}

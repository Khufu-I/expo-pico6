package expo.modules.pico6

import android.net.Uri
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.pico.spatial.core.ecs.animation.AnimationPlaybackController
import com.pico.spatial.ui.foundation.effect3d.rotate3D
import com.pico.spatial.ui.foundation.effect3d.scale3D
import com.pico.spatial.ui.foundation.layout.offset
import com.pico.spatial.ui.foundation.material.backgroundMaterial
import expo.modules.kotlin.classcomponent.ClassComponentBuilder
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.recordFromMap
import expo.modules.ui.ExpoUIView
import expo.modules.ui.ModifierRegistry

private val MODIFIERS = listOf("offsetZ", "backgroundMaterial", "rotate3D", "scale3D")

private fun ClassComponentBuilder<AnimationPlaybackControllerRef>.command(
  name: String,
  action: AnimationPlaybackController.() -> Unit
) = Function(name) { ref: AnimationPlaybackControllerRef -> ref.post(action) }

private inline fun <reified T> ClassComponentBuilder<AnimationPlaybackControllerRef>.getter(
  name: String,
  default: T,
  noinline getter: AnimationPlaybackController.() -> T
) = AsyncFunction(name) { ref: AnimationPlaybackControllerRef -> ref.withController(default, getter) }.runOnQueue(Queues.MAIN)

class ExpoPico6Module : Module() {
  private val context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  private val pendingModels = PendingModels()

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

    Function("takeLoadedModel") { id: Int -> pendingModels.take(id) }

    Class<LoadedModelRef>("LoadedModel") {
      Function("resizable") { model: LoadedModelRef, resizability: ResizabilityName ->
        model.ref.resizable(resizability.toPico())
        Unit
      }
      Function("playAnimation") {
          model: LoadedModelRef, owner: LoadedModelRef, index: Int, repeats: List<Int>, config: AnimationPlayConfigRecord? ->
        model.playAnimation(owner, index, repeats, config ?: AnimationPlayConfigRecord(), appContext.mainQueue)
      }
    }

    Class<AnimationPlaybackControllerRef>("AnimationPlaybackController") {
      // Required by Expo. `playAnimation` creates the ones that control something.
      Constructor { AnimationPlaybackControllerRef(appContext.mainQueue) }
      command("pause") { pause() }
      command("resume") { resume() }
      command("stop") { stop() }
      Function("setSpeed") { ref: AnimationPlaybackControllerRef, speed: Float -> ref.post { setSpeed(speed) } }
      Function("setTime") { ref: AnimationPlaybackControllerRef, time: Float -> ref.post { setTime(time) } }
      command("close") { close() }
      getter("isValid", false) { valid }
      getter("isPlaying", false) { isPlaying() }
      getter("isComplete", false) { isComplete() }
      getter("isPaused", false) { isPaused() }
      getter("isStopped", false) { isStopped() }
      getter("getSpeed", 0f) { getSpeed() }
      getter("getDuration", 0f) { getDuration() }
      getter("getTime", 0f) { getTime() }
    }

    spatialMathFunctions()

    ExpoUIView<SpatialModelViewProps>("SpatialModelView") {
      val onLoad by Event<Unit>()
      val onSuccess by Event<ModelLoadedEvent>()
      val onError by Event<ErrorEvent>()
      Content { props ->
        SpatialModelViewContent(props, pendingModels, { onLoad(Unit) }, { onSuccess(it) }, { onError(it) })
      }
    }

    ExpoUIView<ModelProps>("Model") {
      Content { props -> ModelContent(props) }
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

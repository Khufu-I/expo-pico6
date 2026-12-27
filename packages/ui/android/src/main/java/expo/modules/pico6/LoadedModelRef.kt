package expo.modules.pico6

import com.pico.spatial.core.ecs.animation.AnimationPlayConfig
import com.pico.spatial.core.ecs.animation.AnimationPlaybackController
import com.pico.spatial.core.ecs.animation.AnimationTransitionMode
import com.pico.spatial.core.ecs.resource.AnimationResource
import com.pico.spatial.ui.foundation.content.LoadedModel
import expo.modules.kotlin.classcomponent.ClassComponentBuilder
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.sharedobjects.SharedObject
import expo.modules.kotlin.sharedobjects.SharedRef
import expo.modules.kotlin.types.Enumerable
import expo.modules.kotlin.types.OptimizedRecord
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.atomic.AtomicInteger
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** Lets JS hold a [LoadedModel]. PICO's animation APIs, and so everything here, need the main thread. */
class LoadedModelRef(model: LoadedModel) : SharedRef<LoadedModel>(model) {
  override val nativeRefType = "model"

  // The view props that refer to it are applied after JS lets go of it.
  override val releasesAfterPendingViewUpdates = true

  private var clips = emptyList<AnimationResource>()
  private var isUnloaded = false

  /** Reads the names off the main thread, because PICO blocks on another thread for each of them. */
  suspend fun loadAnimationNames(): List<String> {
    val resources = ref.animationPlayer.getAnimationResources()
    clips = resources
    return withContext(Dispatchers.Default) {
      // Reading the name of a clip that was unloaded in the meantime throws.
      resources.map { clip -> runCatching { clip.getName() }.getOrDefault("") }
    }
  }

  fun playAnimation(
    owner: LoadedModelRef,
    index: Int,
    repeats: List<Int>,
    config: AnimationPlayConfigRecord,
    mainQueue: CoroutineScope
  ) = AnimationPlaybackControllerRef(mainQueue).also { result ->
    mainQueue.launch {
      val clip = owner.clips.getOrNull(index)
      if (isUnloaded || clip?.valid != true) return@launch
      result.controller = ref.animationPlayer.playAnimation(repeats.fold(clip, AnimationResource::repeat), config.toPico())
    }
  }

  fun onUnload() {
    isUnloaded = true
    clips = emptyList()
  }
}

/** Returned to JS before the animation starts. Calls run on the main thread in order, so none get ahead of it. */
class AnimationPlaybackControllerRef(private val mainQueue: CoroutineScope) : SharedObject() {
  internal var controller: AnimationPlaybackController? = null

  fun post(action: AnimationPlaybackController.() -> Unit) {
    mainQueue.launch { withController(Unit, action) }
  }

  /** Needs the main thread. Returns [default] while nothing plays, or once the model is unloaded. */
  fun <T> withController(default: T, block: AnimationPlaybackController.() -> T): T =
    controller?.takeIf { it.valid }?.block() ?: default
}

/** Models that JS was told about, but didn't take yet: the payload of a view event can't contain shared objects. */
class PendingModels {
  private val nextId = AtomicInteger()
  private val models = ConcurrentHashMap<Int, LoadedModelRef>()

  fun add(model: LoadedModelRef): Int = nextId.incrementAndGet().also { models[it] = model }

  fun take(id: Int): LoadedModelRef? = models.remove(id)

  fun remove(model: LoadedModelRef) {
    models.values.remove(model)
  }
}

enum class TransitionModeName(val value: String) : Enumerable {
  DEFAULT("DEFAULT"),
  CROSSFADE("CROSSFADE"),
  COMPOSE("COMPOSE"),
  STOP_AND_CROSSFADE("STOP_AND_CROSSFADE"),
  UNKNOWN("UNKNOWN");

  fun toPico() = when (this) {
    DEFAULT -> AnimationTransitionMode.DEFAULT
    CROSSFADE -> AnimationTransitionMode.CROSSFADE
    COMPOSE -> AnimationTransitionMode.COMPOSE
    STOP_AND_CROSSFADE -> AnimationTransitionMode.STOP_AND_CROSSFADE
    UNKNOWN -> AnimationTransitionMode.UNKNOWN
  }
}

@OptimizedRecord
data class AnimationPlayConfigRecord(
  @Field val transitionDuration: Float = 0f,
  @Field val transitionMode: TransitionModeName = TransitionModeName.DEFAULT,
  @Field val blendLayer: Int = -1,
  @Field val blendWeight: Float = 1f
) : Record {
  fun toPico() = AnimationPlayConfig(transitionDuration, transitionMode.toPico(), blendLayer, blendWeight)
}

private fun ClassComponentBuilder<AnimationPlaybackControllerRef>.command(
  name: String,
  action: AnimationPlaybackController.() -> Unit
) = Function(name) { ref: AnimationPlaybackControllerRef -> ref.post(action) }

private inline fun <reified T> ClassComponentBuilder<AnimationPlaybackControllerRef>.getter(
  name: String,
  default: T,
  noinline getter: AnimationPlaybackController.() -> T
) = AsyncFunction(name) { ref: AnimationPlaybackControllerRef -> ref.withController(default, getter) }.runOnQueue(Queues.MAIN)

internal fun ModuleDefinitionBuilder.loadedModelClass(
  pendingModels: PendingModels,
  mainQueue: () -> CoroutineScope
) {
  Function("takeLoadedModel") { id: Int -> pendingModels.take(id) }

  Class<LoadedModelRef>("LoadedModel") {
    Function("resizable") { model: LoadedModelRef, resizability: ResizabilityName ->
      model.ref.resizable(resizability.toPico())
      Unit
    }
    Function("playAnimation") {
        model: LoadedModelRef, owner: LoadedModelRef, index: Int, repeats: List<Int>, config: AnimationPlayConfigRecord? ->
      model.playAnimation(owner, index, repeats, config ?: AnimationPlayConfigRecord(), mainQueue())
    }
  }
}

internal fun ModuleDefinitionBuilder.animationPlaybackControllerClass(mainQueue: () -> CoroutineScope) {
  Class<AnimationPlaybackControllerRef>("AnimationPlaybackController") {
    // Required by Expo. `playAnimation` creates the ones that control something.
    Constructor { AnimationPlaybackControllerRef(mainQueue()) }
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
}

package expo.modules.pico6.ui.foundation.content

import com.pico.spatial.core.ecs.resource.AnimationResource
import com.pico.spatial.ui.foundation.content.LoadedModel
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.sharedobjects.SharedRef
import expo.modules.pico6.core.ecs.animation.AnimationPlayConfigRecord
import expo.modules.pico6.core.ecs.animation.AnimationPlaybackControllerRef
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
      result.controller =
        ref.animationPlayer.playAnimation(
          repeats.fold(clip, AnimationResource::repeat),
          config.toPico()
        )
    }
  }

  fun onUnload() {
    isUnloaded = true
    clips = emptyList()
  }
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
        model: LoadedModelRef,
        owner: LoadedModelRef,
        index: Int,
        repeats: List<Int>,
        config: AnimationPlayConfigRecord?
      ->
      model.playAnimation(owner, index, repeats, config ?: AnimationPlayConfigRecord(), mainQueue())
    }
  }
}

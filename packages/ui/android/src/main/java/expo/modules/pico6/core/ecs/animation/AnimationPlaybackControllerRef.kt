package expo.modules.pico6.core.ecs.animation

import com.pico.spatial.core.ecs.animation.AnimationPlaybackController
import expo.modules.kotlin.classcomponent.ClassComponentBuilder
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.sharedobjects.SharedObject
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch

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

private fun ClassComponentBuilder<AnimationPlaybackControllerRef>.command(
  name: String,
  action: AnimationPlaybackController.() -> Unit
) = Function(name) { ref: AnimationPlaybackControllerRef -> ref.post(action) }

private inline fun <reified T> ClassComponentBuilder<AnimationPlaybackControllerRef>.getter(
  name: String,
  default: T,
  noinline getter: AnimationPlaybackController.() -> T
) = AsyncFunction(name) { ref: AnimationPlaybackControllerRef ->
  ref.withController(default, getter)
}.runOnQueue(Queues.MAIN)

internal fun ModuleDefinitionBuilder.animationPlaybackControllerClass(
  mainQueue: () -> CoroutineScope
) {
  Class<AnimationPlaybackControllerRef>("AnimationPlaybackController") {
    // Required by Expo. `playAnimation` creates the ones that control something.
    Constructor { AnimationPlaybackControllerRef(mainQueue()) }
    command("pause") { pause() }
    command("resume") { resume() }
    command("stop") { stop() }
    Function("setSpeed") { ref: AnimationPlaybackControllerRef, speed: Float ->
      ref.post { setSpeed(speed) }
    }
    Function("setTime") { ref: AnimationPlaybackControllerRef, time: Float ->
      ref.post { setTime(time) }
    }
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

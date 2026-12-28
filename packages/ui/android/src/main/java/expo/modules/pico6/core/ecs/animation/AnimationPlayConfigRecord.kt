package expo.modules.pico6.core.ecs.animation

import com.pico.spatial.core.ecs.animation.AnimationPlayConfig
import com.pico.spatial.core.ecs.animation.AnimationTransitionMode
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.Enumerable
import expo.modules.kotlin.types.OptimizedRecord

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
  fun toPico() =
    AnimationPlayConfig(transitionDuration, transitionMode.toPico(), blendLayer, blendWeight)
}

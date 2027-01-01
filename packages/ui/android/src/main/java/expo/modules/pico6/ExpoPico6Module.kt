package expo.modules.pico6

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.pico6.core.ecs.animation.animationPlaybackControllerClass
import expo.modules.pico6.core.math.quatFunctions
import expo.modules.pico6.core.platform.spatialBuildFunctions
import expo.modules.pico6.core.unit.sizeFunctions
import expo.modules.pico6.ui.design.calendar.calendarFunctions
import expo.modules.pico6.ui.design.stereoImage.stereoImageView
import expo.modules.pico6.ui.design.tokens.motionTokensFunctions
import expo.modules.pico6.ui.design.windows.coachmarkViews
import expo.modules.pico6.ui.design.windows.sheetViews
import expo.modules.pico6.ui.design.windows.spatialPopupView
import expo.modules.pico6.ui.design.windows.subwindowView
import expo.modules.pico6.ui.design.windows.tabBarView
import expo.modules.pico6.ui.design.windows.toolbarView
import expo.modules.pico6.ui.foundation.content.PendingModels
import expo.modules.pico6.ui.foundation.content.loadedModelClass
import expo.modules.pico6.ui.foundation.content.modelView
import expo.modules.pico6.ui.foundation.content.spatialModelView
import expo.modules.pico6.ui.foundation.content.viewPointFunctions
import expo.modules.pico6.ui.foundation.effect3d.ROTATE_3D_MODIFIER
import expo.modules.pico6.ui.foundation.effect3d.SCALE_3D_MODIFIER
import expo.modules.pico6.ui.foundation.effect3d.registerRotate3DModifier
import expo.modules.pico6.ui.foundation.effect3d.registerScale3DModifier
import expo.modules.pico6.ui.foundation.geometry.rotation3DFunctions
import expo.modules.pico6.ui.foundation.haptic.CONTROLLER_HAPTIC_FEEDBACK_MODIFIER
import expo.modules.pico6.ui.foundation.haptic.registerControllerHapticFeedbackModifier
import expo.modules.pico6.ui.foundation.hover.DISABLE_SPATIAL_HOVER_EFFECT_MODIFIER
import expo.modules.pico6.ui.foundation.hover.cubicBezierFunctions
import expo.modules.pico6.ui.foundation.hover.registerDisableSpatialHoverEffectModifier
import expo.modules.pico6.ui.foundation.layout.ALIGN_DEPTH_MODIFIER
import expo.modules.pico6.ui.foundation.layout.DEPTH_MODIFIERS
import expo.modules.pico6.ui.foundation.layout.OFFSET_Z_MODIFIER
import expo.modules.pico6.ui.foundation.layout.PADDING_3D_MODIFIER
import expo.modules.pico6.ui.foundation.layout.box3DView
import expo.modules.pico6.ui.foundation.layout.registerAlignDepthModifier
import expo.modules.pico6.ui.foundation.layout.registerDepthModifiers
import expo.modules.pico6.ui.foundation.layout.registerOffsetModifier
import expo.modules.pico6.ui.foundation.layout.registerPadding3DModifier
import expo.modules.pico6.ui.foundation.material.BACKGROUND_MATERIAL_MODIFIER
import expo.modules.pico6.ui.foundation.material.registerBackgroundMaterialModifier
import expo.modules.pico6.ui.foundation.vibrant.VIBRANT_EFFECT_MODIFIER
import expo.modules.pico6.ui.foundation.vibrant.registerVibrantEffectModifier
import expo.modules.pico6.ui.geometry.offset3DFunctions
import expo.modules.pico6.ui.graphics.colorFunctions
import expo.modules.pico6.ui.platform.containers.colorScaleFunctions
import expo.modules.pico6.ui.platform.lengthConversionFunctions
import expo.modules.ui.ModifierRegistry

private val MODIFIERS = listOf(
  OFFSET_Z_MODIFIER,
  *DEPTH_MODIFIERS.toTypedArray(),
  PADDING_3D_MODIFIER,
  ALIGN_DEPTH_MODIFIER,
  BACKGROUND_MATERIAL_MODIFIER,
  VIBRANT_EFFECT_MODIFIER,
  CONTROLLER_HAPTIC_FEEDBACK_MODIFIER,
  ROTATE_3D_MODIFIER,
  DISABLE_SPATIAL_HOVER_EFFECT_MODIFIER,
  SCALE_3D_MODIFIER
)

class ExpoPico6Module : Module() {
  private val pendingModels = PendingModels()

  override fun definition() = ModuleDefinition {
    Name("ExpoPico6")

    OnCreate {
      registerOffsetModifier()
      registerDepthModifiers()
      registerPadding3DModifier()
      registerAlignDepthModifier()
      registerBackgroundMaterialModifier()
      registerVibrantEffectModifier()
      registerControllerHapticFeedbackModifier()
      registerRotate3DModifier()
      registerDisableSpatialHoverEffectModifier()
      registerScale3DModifier()
    }

    OnDestroy {
      MODIFIERS.forEach(ModifierRegistry::unregister)
    }

    loadedModelClass(pendingModels) { appContext.mainQueue }
    animationPlaybackControllerClass { appContext.mainQueue }

    viewPointFunctions()
    calendarFunctions()
    quatFunctions()
    spatialBuildFunctions()
    sizeFunctions()
    colorFunctions()
    colorScaleFunctions()
    motionTokensFunctions()
    cubicBezierFunctions()
    rotation3DFunctions()
    offset3DFunctions()
    lengthConversionFunctions()

    spatialModelView(pendingModels)
    modelView()
    box3DView()
    stereoImageView()
    subwindowView()
    toolbarView()
    spatialPopupView()
    sheetViews()
    coachmarkViews()
    tabBarView()
  }
}

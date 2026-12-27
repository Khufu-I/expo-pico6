package expo.modules.pico6

import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.stereoImage.DeviceCrop
import com.pico.spatial.ui.design.stereoImage.TextureLayout
import com.pico.spatial.ui.design.windows.SubwindowPlacement
import com.pico.spatial.ui.foundation.content.Resizability
import com.pico.spatial.ui.foundation.effect3d.rotate3D
import com.pico.spatial.ui.foundation.effect3d.scale3D
import com.pico.spatial.ui.foundation.geometry.DpOffset3D
import com.pico.spatial.ui.foundation.geometry.NormalizedPoint3D
import com.pico.spatial.ui.foundation.geometry.Rotation3D
import com.pico.spatial.ui.foundation.geometry.RotationAxis3D
import com.pico.spatial.ui.foundation.layout.offset
import com.pico.spatial.ui.foundation.material.backgroundMaterial
import com.pico.spatial.ui.platform.Material
import com.pico.spatial.ui.platform.MaterialHighlight
import com.pico.spatial.ui.platform.ViewPoint
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.records.recordFromMap
import expo.modules.kotlin.types.Enumerable
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.ui.ModifierRegistry

internal const val OFFSET_Z_MODIFIER = "offsetZ"
internal const val BACKGROUND_MATERIAL_MODIFIER = "backgroundMaterial"
internal const val ROTATE_3D_MODIFIER = "rotate3D"
internal const val SCALE_3D_MODIFIER = "scale3D"

/** The TypeScript wrappers normalize named axes and pivots to plain coordinates. */
@OptimizedRecord
data class Vector3Record(
  @Field val x: Float = 0f,
  @Field val y: Float = 0f,
  @Field val z: Float = 0f
) : Record

@OptimizedRecord
data class ZOffsetRecord(
  @Field val z: Float = 0f
) : Record

internal fun registerOffsetModifier() {
  ModifierRegistry.register(OFFSET_Z_MODIFIER) { map, _, ctx, _ ->
    val record = recordFromMap<ZOffsetRecord>(map, ctx)
    // Exported as offset in JS. Registered as "offsetZ" because @expo/ui already registers "offset" for x and y.
    Modifier.offset(z = record.z.dp)
  }
}

@OptimizedRecord
data class Rotate3DRecord(
  @Field val degree: Float = 0f,
  @Field val axis: Vector3Record = Vector3Record(y = 1f),
  @Field val pivot: Vector3Record? = null
) : Record {
  fun axis() = RotationAxis3D(axis.x, axis.y, axis.z)
  fun pivot() = pivot?.let { NormalizedPoint3D(it.x, it.y, it.z) } ?: NormalizedPoint3D.Center
  fun toRotation3D() = Rotation3D(degree, axis(), pivot())
}

internal fun registerRotate3DModifier() {
  ModifierRegistry.register(ROTATE_3D_MODIFIER) { map, _, ctx, _ ->
    val record = recordFromMap<Rotate3DRecord>(map, ctx)
    Modifier.rotate3D(degree = record.degree, axis = record.axis(), pivot = record.pivot())
  }
}

@OptimizedRecord
data class Scale3DRecord(
  @Field val scaleX: Float = 1f,
  @Field val scaleY: Float = 1f,
  @Field val scaleZ: Float = 1f,
  @Field val pivot: Vector3Record? = null
) : Record {
  fun pivot() = pivot?.let { NormalizedPoint3D(it.x, it.y, it.z) } ?: NormalizedPoint3D.Center
}

internal fun registerScale3DModifier() {
  ModifierRegistry.register(SCALE_3D_MODIFIER) { map, _, ctx, _ ->
    val record = recordFromMap<Scale3DRecord>(map, ctx)
    Modifier.scale3D(record.scaleX, record.scaleY, record.scaleZ, record.pivot())
  }
}

enum class MaterialStyle(val value: String) : Enumerable {
  NONE("None"),
  THIN("Thin"),
  REGULAR("Regular"),
  THICK("Thick"),
  THICKEST("Thickest");

  fun toPico() = when (this) {
    NONE -> Material.None
    THIN -> Material.Thin
    REGULAR -> Material.Regular
    THICK -> Material.Thick
    THICKEST -> Material.Thickest
  }
}

enum class HighlightStyle(val value: String) : Enumerable {
  AUTOMATIC("Automatic"),
  HIDDEN("Hidden"),
  VISIBLE("Visible");

  fun toPico() = when (this) {
    AUTOMATIC -> MaterialHighlight.Automatic
    HIDDEN -> MaterialHighlight.Hidden
    VISIBLE -> MaterialHighlight.Visible
  }
}

@OptimizedRecord
data class BackgroundMaterialRecord(
  @Field val enable: Boolean = true,
  @Field val style: MaterialStyle = MaterialStyle.REGULAR,
  @Field val highlight: HighlightStyle = HighlightStyle.AUTOMATIC
) : Record

internal fun registerBackgroundMaterialModifier() {
  ModifierRegistry.register(BACKGROUND_MATERIAL_MODIFIER) { map, _, ctx, _ ->
    val record = recordFromMap<BackgroundMaterialRecord>(map, ctx)
    Modifier.backgroundMaterial(
      enable = record.enable,
      style = record.style.toPico(),
      highlight = record.highlight.toPico()
    )
  }
}

enum class ViewPointName(val value: String) : Enumerable {
  FRONT("Front"),
  RIGHT("Right"),
  BACK("Back"),
  LEFT("Left");

  fun toPico() = when (this) {
    FRONT -> ViewPoint.Front
    RIGHT -> ViewPoint.Right
    BACK -> ViewPoint.Back
    LEFT -> ViewPoint.Left
  }
}

fun List<ViewPointName>?.toViewPoints(): Set<ViewPoint> =
  this?.mapTo(mutableSetOf()) { it.toPico() } ?: ViewPoint.All

enum class PlacementName(val value: String) : Enumerable {
  DEFAULT("Default"),
  LEFT("Left"),
  RIGHT("Right");

  fun toPico() = when (this) {
    DEFAULT -> SubwindowPlacement.Default
    LEFT -> SubwindowPlacement.Left
    RIGHT -> SubwindowPlacement.Right
  }
}

fun Vector3Record.toDpOffset3D() = DpOffset3D(x.dp, y.dp, z.dp)

@OptimizedRecord
data class RectRecord(
  @Field val left: Float = 0f,
  @Field val top: Float = 0f,
  @Field val right: Float = 0f,
  @Field val bottom: Float = 0f
) : Record {
  fun toRect() = Rect(left, top, right, bottom)
}

@OptimizedRecord
data class DeviceCropRecord(
  @Field val cornerBounds: RectRecord = RectRecord(),
  @Field val clipBounds: RectRecord = RectRecord(),
  @Field val radius: Float = 0f
) : Record {
  fun toDeviceCrop() = DeviceCrop(cornerBounds.toRect(), clipBounds.toRect(), radius.dp)
}

enum class TextureLayoutName(val value: String) : Enumerable {
  NONE("None"),
  SIDE_BY_SIDE("SideBySide"),
  TOP_AND_BOTTOM("TopAndBottom");

  fun toPico() = when (this) {
    NONE -> TextureLayout.None
    SIDE_BY_SIDE -> TextureLayout.SideBySide
    TOP_AND_BOTTOM -> TextureLayout.TopAndBottom
  }
}

enum class ResizabilityName(val value: String) : Enumerable {
  NONE("None"),
  FIT_INSIDE("FitInside"),
  FIT_OUTSIDE("FitOutside"),
  FILL_BOUNDS("FillBounds");

  fun toPico() = when (this) {
    NONE -> Resizability.None
    FIT_INSIDE -> Resizability.FitInside
    FIT_OUTSIDE -> Resizability.FitOutside
    FILL_BOUNDS -> Resizability.FillBounds
  }
}

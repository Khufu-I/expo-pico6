package expo.modules.pico6.ui.foundation.material

import androidx.compose.ui.Modifier
import com.pico.spatial.ui.foundation.material.backgroundMaterial
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.records.recordFromMap
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.pico6.ui.platform.HighlightStyle
import expo.modules.pico6.ui.platform.MaterialStyle
import expo.modules.ui.ModifierRegistry

internal const val BACKGROUND_MATERIAL_MODIFIER = "backgroundMaterial"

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

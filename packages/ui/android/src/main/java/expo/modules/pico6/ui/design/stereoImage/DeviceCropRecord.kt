package expo.modules.pico6.ui.design.stereoImage

import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.design.stereoImage.DeviceCrop
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.pico6.ui.foundation.geometry.RectRecord

@OptimizedRecord
data class DeviceCropRecord(
  @Field val cornerBounds: RectRecord = RectRecord(),
  @Field val clipBounds: RectRecord = RectRecord(),
  @Field val radius: Float = 0f
) : Record {
  fun toDeviceCrop() = DeviceCrop(cornerBounds.toRect(), clipBounds.toRect(), radius.dp)
}

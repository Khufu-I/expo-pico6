package expo.modules.pico6.ui.foundation.geometry

import androidx.compose.ui.unit.dp
import com.pico.spatial.ui.foundation.geometry.DpOffset3D
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord

/** The TypeScript wrappers normalize named axes and pivots to plain coordinates. */
@OptimizedRecord
data class Vector3Record(
  @Field val x: Float = 0f,
  @Field val y: Float = 0f,
  @Field val z: Float = 0f
) : Record

fun Vector3Record.toDpOffset3D() = DpOffset3D(x.dp, y.dp, z.dp)

package expo.modules.pico6

import com.pico.spatial.core.math.Quat
import com.pico.spatial.ui.foundation.geometry.Rotation3D
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord

@OptimizedRecord
data class QuatRecord(
  @Field val x: Float = 0f,
  @Field val y: Float = 0f,
  @Field val z: Float = 0f,
  @Field val w: Float = 1f
) : Record {
  fun toPico() = Quat(x, y, z, w)
}

private fun Quat.toRecord() = QuatRecord(x, y, z, w)

private fun Rotation3D.toRecord() = Rotate3DRecord(
  degree = degree,
  axis = Vector3Record(axis.x, axis.y, axis.z),
  pivot = Vector3Record(pivot.x, pivot.y, pivot.z)
)

/** Forwards to PICO's [Quat]. */
internal fun ModuleDefinitionBuilder.quatFunctions() {
  Function("Quat") { x: Float, y: Float, z: Float, w: Float -> Quat(x, y, z, w).toRecord() }
  Function("Quat.identity") { -> Quat.identity().toRecord() }
}

/** Forwards to PICO's [Rotation3D]. */
internal fun ModuleDefinitionBuilder.rotation3DFunctions() {
  Function("Rotation3D.identity") { -> Rotation3D.identity().toRecord() }
  Function("Rotation3D.fromQuaternion") { quat: QuatRecord ->
    Rotation3D.fromQuaternion(quat.toPico()).toRecord()
  }
  Function("Rotation3D.toQuaternion") { rotation: Rotate3DRecord ->
    rotation.toRotation3D().toQuaternion().toRecord()
  }
  Function("Rotation3D.rotateBy") { rotation: Rotate3DRecord, other: Rotate3DRecord ->
    rotation.toRotation3D().rotateBy(other.toRotation3D()).toRecord()
  }
  Function("Rotation3D.rotateByQuat") { rotation: Rotate3DRecord, quat: QuatRecord ->
    rotation.toRotation3D().rotateBy(quat.toPico()).toRecord()
  }
}

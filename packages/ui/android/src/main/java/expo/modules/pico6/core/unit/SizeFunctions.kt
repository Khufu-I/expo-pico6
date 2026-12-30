package expo.modules.pico6.core.unit

import com.pico.spatial.core.unit.Size
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord

@OptimizedRecord
data class SizeRecord(
  @Field val width: Int = Size.UNSPECIFIED_SIZE,
  @Field val height: Int = Size.UNSPECIFIED_SIZE,
  @Field val depth: Int = Size.UNSPECIFIED_SIZE
) : Record {
  fun toPico() = Size(width, height, depth)
}

private fun Size.toRecord() = SizeRecord(width, height, depth)

/** Forwards to PICO's [Size]. `src/core/unit/Size.ts` calls these functions by name. */
internal fun ModuleDefinitionBuilder.sizeFunctions() {
  Function("Size.fromString") { string: String -> Size.fromString(string).toRecord() }
  Function("Size.fromArray") { array: List<Int> -> Size.fromArray(array.toIntArray()).toRecord() }
  Function("Size.toArray") { size: SizeRecord -> size.toPico().toArray().toList() }
}

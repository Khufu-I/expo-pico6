package expo.modules.pico6.ui.foundation.content

import com.pico.spatial.ui.foundation.content.Source
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord

@OptimizedRecord
data class ModelSourceRecord(@Field val uri: String = "") : Record {
  fun toPico() = if (uri.startsWith("asset://")) {
    Source.assets(uri.removePrefix("asset://"))
  } else {
    Source.file(uri.removePrefix("file://"))
  }
}

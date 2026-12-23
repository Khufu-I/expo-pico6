package expo.modules.pico6

import android.content.Context
import android.net.Uri
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.security.MessageDigest
import java.util.UUID
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.awaitCancellation
import kotlinx.coroutines.ensureActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** Downloads models and images to the app cache. Cancelling the caller aborts the transfer. */
object SpatialAssetCache {
  private const val DIRECTORY = "pico-spatial-assets"
  private const val TIMEOUT_MS = 30_000

  fun directory(context: Context) = File(context.cacheDir, DIRECTORY)

  suspend fun resolve(context: Context, url: String): File = withContext(Dispatchers.IO) {
    val target = File(directory(context), fileName(url))
    if (target.exists()) {
      return@withContext target
    }
    target.parentFile?.mkdirs()
    // Each download has its own temp file, so two views loading one URL can't corrupt it.
    val partial = File(target.parentFile, "${target.name}.${UUID.randomUUID()}.part")
    val connection = URL(url).openConnection() as HttpURLConnection
    connection.connectTimeout = TIMEOUT_MS
    connection.readTimeout = TIMEOUT_MS
    // Blocking reads ignore cancellation; closing the socket interrupts them.
    val watcher = launch {
      try {
        awaitCancellation()
      } finally {
        connection.disconnect()
      }
    }
    try {
      if (connection.responseCode !in 200..299) {
        throw IOException("HTTP ${connection.responseCode} for $url")
      }
      connection.inputStream.use { input ->
        partial.outputStream().use { output ->
          val buffer = ByteArray(DEFAULT_BUFFER_SIZE)
          while (true) {
            ensureActive()
            val read = input.read(buffer)
            if (read < 0) break
            output.write(buffer, 0, read)
          }
        }
      }
      if (!partial.renameTo(target) && !target.exists()) {
        throw IOException("Could not store $url")
      }
      target
    } finally {
      watcher.cancel()
      partial.delete()
    }
  }

  fun clear(context: Context) {
    directory(context).deleteRecursively()
  }

  /** Hash of the URL, keeping the extension because the loader infers the format from it. */
  internal fun fileName(url: String): String {
    val digest = MessageDigest.getInstance("SHA-256").digest(url.toByteArray())
    val hash = digest.joinToString("") { "%02x".format(it) }
    val extension = Uri.parse(url).lastPathSegment?.substringAfterLast('.', "").orEmpty()
    return if (extension.matches(Regex("[A-Za-z0-9]{1,8}"))) "$hash.$extension" else hash
  }
}

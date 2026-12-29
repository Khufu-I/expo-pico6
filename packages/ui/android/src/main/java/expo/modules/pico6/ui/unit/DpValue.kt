package expo.modules.pico6.ui.unit

import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import expo.modules.kotlin.types.Either
import expo.modules.kotlin.types.Enumerable

enum class DpKeyword(val value: String) : Enumerable {
  UNSPECIFIED("Unspecified")
}

/**
 * A number in dp, or `Dp.Unspecified` in TypeScript. `Double` because numbers in modifiers aren't
 * converted to `Float` inside an `Either`.
 */
typealias DpValue = Either<Double, DpKeyword>

fun DpValue.toDp(): Dp = if (`is`(Double::class)) get(Double::class).dp else Dp.Unspecified

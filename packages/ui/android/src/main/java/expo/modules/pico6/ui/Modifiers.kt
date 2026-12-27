package expo.modules.pico6.ui

import androidx.compose.runtime.Composable
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.kotlin.views.FunctionalComposableScope
import expo.modules.ui.ModifierList
import expo.modules.ui.ModifierRegistry

@Composable
internal fun FunctionalComposableScope.modifierOf(modifiers: ModifierList) =
  ModifierRegistry.applyModifiers(modifiers, appContext, composableScope, globalEventDispatcher)

@OptimizedRecord
data class ErrorEvent(
  @Field val message: String = ""
) : Record

package expo.modules.pico6.ui.design.windows

import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import com.pico.spatial.ui.design.Icon
import com.pico.spatial.ui.design.NumberBadge
import com.pico.spatial.ui.design.Text
import com.pico.spatial.ui.design.windows.TabBar
import expo.modules.kotlin.modules.ModuleDefinitionBuilder
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.types.OptimizedRecord
import expo.modules.kotlin.views.ComposeProps
import expo.modules.kotlin.views.OptimizedComposeProps
import expo.modules.pico6.ui.platform.ViewPointName
import expo.modules.pico6.ui.platform.toViewPoints
import expo.modules.ui.ExpoUIView

@OptimizedRecord
data class TabBarItemRecord(
  @Field val key: String = "",
  @Field val title: String = "",
  /** Name of an Android drawable resource. */
  @Field val icon: String? = null,
  @Field val badge: Int? = null
) : Record

@OptimizedRecord
data class TabSelectedEvent(@Field val key: String = "") : Record

@OptimizedComposeProps
data class TabBarProps(
  val items: List<TabBarItemRecord> = emptyList(),
  val selectedKey: String? = null,
  val followViewpoints: List<ViewPointName>? = null,
  val focusable: Boolean = true
) : ComposeProps

@Composable
fun TabBarContent(props: TabBarProps, onSelect: (TabSelectedEvent) -> Unit) {
  val context = LocalContext.current
  TabBar(followViewpoints = props.followViewpoints.toViewPoints(), focusable = props.focusable) {
    props.items.forEach { tab ->
      val icon = tab.icon
        ?.let { context.resources.getIdentifier(it, "drawable", context.packageName) }
        ?.takeIf { it != 0 }
      item(
        selected = tab.key == props.selectedKey,
        onClick = { onSelect(TabSelectedEvent(tab.key)) },
        mainContent = {
          if (icon != null) {
            Icon(painterResource(icon), contentDescription = tab.title)
          } else {
            Text(tab.title)
          }
        },
        badge = tab.badge?.let { count -> { NumberBadge(number = count) } },
        supportContent = if (icon != null) ({ Text(tab.title) }) else null
      )
    }
  }
}

internal fun ModuleDefinitionBuilder.tabBarView() {
  ExpoUIView<TabBarProps>("TabBar") {
    val onSelect by Event<TabSelectedEvent>()
    Content { props -> TabBarContent(props) { onSelect(it) } }
  }
}

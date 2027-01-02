package expo.modules.pico6.ui.graphics.colorspace

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.colorspace.ColorSpace
import androidx.compose.ui.graphics.colorspace.ColorSpaces
import expo.modules.kotlin.types.Enumerable

enum class ColorSpaceName(val value: String) : Enumerable {
  SRGB("Srgb"),
  LINEAR_SRGB("LinearSrgb"),
  EXTENDED_SRGB("ExtendedSrgb"),
  LINEAR_EXTENDED_SRGB("LinearExtendedSrgb"),
  BT709("Bt709"),
  BT2020("Bt2020"),
  DCI_P3("DciP3"),
  DISPLAY_P3("DisplayP3"),
  NTSC1953("Ntsc1953"),
  SMPTE_C("SmpteC"),
  ADOBE_RGB("AdobeRgb"),
  PRO_PHOTO_RGB("ProPhotoRgb"),
  ACES("Aces"),
  ACESCG("Acescg"),
  CIE_XYZ("CieXyz"),
  CIE_LAB("CieLab"),
  BT2020_HLG("Bt2020Hlg"),
  BT2020_PQ("Bt2020Pq"),
  OKLAB("Oklab"),

  /** Only `Color.Unspecified` has it. Compose keeps it `internal`, so TypeScript doesn't export it. */
  UNSPECIFIED("Unspecified");

  fun toCompose(): ColorSpace = when (this) {
    SRGB -> ColorSpaces.Srgb
    LINEAR_SRGB -> ColorSpaces.LinearSrgb
    EXTENDED_SRGB -> ColorSpaces.ExtendedSrgb
    LINEAR_EXTENDED_SRGB -> ColorSpaces.LinearExtendedSrgb
    BT709 -> ColorSpaces.Bt709
    BT2020 -> ColorSpaces.Bt2020
    DCI_P3 -> ColorSpaces.DciP3
    DISPLAY_P3 -> ColorSpaces.DisplayP3
    NTSC1953 -> ColorSpaces.Ntsc1953
    SMPTE_C -> ColorSpaces.SmpteC
    ADOBE_RGB -> ColorSpaces.AdobeRgb
    PRO_PHOTO_RGB -> ColorSpaces.ProPhotoRgb
    ACES -> ColorSpaces.Aces
    ACESCG -> ColorSpaces.Acescg
    CIE_XYZ -> ColorSpaces.CieXyz
    CIE_LAB -> ColorSpaces.CieLab
    BT2020_HLG -> ColorSpaces.Bt2020Hlg
    BT2020_PQ -> ColorSpaces.Bt2020Pq
    OKLAB -> ColorSpaces.Oklab
    UNSPECIFIED -> Color.Unspecified.colorSpace
  }
}

fun ColorSpace.toName() = ColorSpaceName.entries.first { it.toCompose() == this }

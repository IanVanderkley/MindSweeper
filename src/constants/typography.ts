import { Platform, StyleSheet } from "react-native";
import { colours } from "./colours";

// Android's built-in condensed font approximates the planned Roboto Condensed
// heading style. Other platforms use their default font for this first batch.
const headingFont = Platform.OS === "android" ? "sans-serif-condensed" : undefined;

export const typography = StyleSheet.create({
  title: {
    color: colours.text,
    fontFamily: headingFont,
    fontSize: 27,
    fontWeight: "700",
  },
  feature: {
    color: colours.text,
    fontFamily: headingFont,
    fontSize: 24,
    fontWeight: "700",
  },
  section: {
    color: colours.text,
    fontSize: 16,
    fontWeight: "700",
  },
  body: {
    color: colours.secondaryText,
    fontSize: 14,
    lineHeight: 20,
  },
  caption: {
    color: colours.secondaryText,
    fontSize: 12,
    lineHeight: 17,
  },
});

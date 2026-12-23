import type { ColorValue } from "react-native";
import Svg, { Path } from "react-native-svg";
import { withUniwind } from "uniwind";

const ThemedPath = withUniwind(Path);

export function SlashWordmark(props: {
  readonly height: number;
  readonly color?: ColorValue;
  readonly colorClassName?: string;
}) {
  const aspectRatio = 61.13 / 56.96;
  return (
    <Svg
      accessibilityLabel="Slash"
      height={props.height}
      width={props.height * aspectRatio}
      viewBox="32.17 37 61.13 56.96"
    >
      <ThemedPath
        d="M59.26 37.00L75.23 37.00L48.14 93.96L32.17 93.96ZM68.63 80.76L93.29 80.76L93.29 93.96L62.38 93.96Z"
        color={props.color}
        colorClassName={props.colorClassName}
        fill="currentColor"
      />
    </Svg>
  );
}

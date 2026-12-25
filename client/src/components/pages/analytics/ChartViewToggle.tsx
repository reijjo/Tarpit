import sharedStyles from "./AnalyticsContent.module.css";
import styles from "./AnalyticsPanel.module.css";

export type ChartView = "line" | "bar";

type ChartViewToggleProps = {
  label: string;
  view: ChartView;
  onChange: (view: ChartView) => void;
};

export default function ChartViewToggle({
  label,
  view,
  onChange,
}: ChartViewToggleProps) {
  return (
    <div className={styles.view_toggle} role="group" aria-label={label}>
      <button
        type="button"
        className={sharedStyles.chip}
        aria-pressed={view === "line"}
        onClick={() => onChange("line")}
      >
        Line
      </button>
      <button
        type="button"
        className={sharedStyles.chip}
        aria-pressed={view === "bar"}
        onClick={() => onChange("bar")}
      >
        Bar
      </button>
    </div>
  );
}

import sharedStyles from "./AnalyticsContent.module.css";
import styles from "./AnalyticsFilters.module.css";

import Select from "@/components/ui/inputs/Select";
import { ANALYTICS_RANGES, type AnalyticsRange } from "@/lib/utils/analytics";

type AnalyticsFiltersProps = {
  range: AnalyticsRange;
  onRangeChange: (range: AnalyticsRange) => void;
  allCategories: string[];
  selectedCategories: string[];
  onToggleCategory: (category: string) => void;
  onClearCategories: () => void;
  onReset: () => void;
};

export default function AnalyticsFilters({
  range,
  onRangeChange,
  allCategories,
  selectedCategories,
  onToggleCategory,
  onClearCategories,
  onReset,
}: AnalyticsFiltersProps) {
  return (
    <div className={styles.filters}>
      <Select<AnalyticsRange>
        aria-label="Date range"
        inputSize="sm"
        options={ANALYTICS_RANGES}
        value={range}
        onChange={onRangeChange}
      />

      {allCategories.length > 0 && (
        <div className={styles.choices} role="group" aria-label="Categories">
          <button
            type="button"
            className={sharedStyles.chip}
            aria-pressed={selectedCategories.length === 0}
            onClick={onClearCategories}
          >
            All
          </button>
          {allCategories.map((category) => (
            <button
              key={category}
              type="button"
              className={sharedStyles.chip}
              aria-pressed={selectedCategories.includes(category)}
              onClick={() => onToggleCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      <button type="button" className={styles.reset} onClick={onReset}>
        Reset
      </button>
    </div>
  );
}

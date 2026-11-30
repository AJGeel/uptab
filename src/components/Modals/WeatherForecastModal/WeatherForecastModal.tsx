import { CaretDownIcon } from "@phosphor-icons/react";
import { lazy, ReactNode, Suspense, useEffect, useMemo, useState } from "react";

import { useLocationAndWeather } from "@/src/hooks/queries/useLocationAndWeather";
import { Modals, useModalStore } from "@/src/hooks/stores/useModalStore";
import { useSettings } from "@/src/hooks/useSettings";
import { completeTip } from "@/src/services/tips/completeTip";
import { DEFAULT_EXTRA_FORECAST_DAYS } from "@/src/services/weather/constants";
import { cn } from "@/src/utils";

import { getForecastMood, pickCloseLabel } from "./closeLabel";
import DailySummaries from "./DailySummaries";
import { DailySummary } from "./forecastChartData";
import ForecastContextMenu from "./ForecastContextMenu";
import ForecastLayout from "./ForecastLayout";
import { loadForecastChart } from "./loadForecastChart";
import AnimatedHeight from "../../ui/AnimatedHeight";
import Button, { inlineLinkStyles } from "../../ui/Button";
import Modal from "../../ui/Modal";
import Spinner from "../../ui/Spinner";
import QuickSettings from "../SettingsModal/partials/QuickSettings";

const ForecastChart = lazy(loadForecastChart);

/** The preferences that shape the forecast, in the order they read best. */
const FORECAST_SETTING_IDS = [
  "weather.temperature",
  "weather.wind",
  "time.timeFormat",
  "time.forecastDays",
];

const placeholderSummaries = (days: number): DailySummary[] =>
  Array.from({ length: days }, (_, index) => ({
    dayKey: String(index),
    // A non-breaking space keeps the line's height, like a real day name.
    dayLabel: "\u00a0",
    high: 0,
    low: 0,
    precipitation: 0,
    weather: undefined,
  }));

/**
 * Takes the chart's place (an invisible summary row, then its box), so the
 * modal keeps its size when the chart loads.
 */
const Placeholder = ({
  days,
  children,
}: {
  days: number;
  children: ReactNode;
}) => (
  <ForecastLayout
    summaries={
      <div className="invisible" aria-hidden>
        <DailySummaries summaries={placeholderSummaries(days)} />
      </div>
    }
  >
    <div className="flex size-full items-center justify-center">{children}</div>
  </ForecastLayout>
);

const WeatherForecastModal = () => {
  const activeModal = useModalStore((state) => state.activeModal);
  const closeModal = useModalStore((state) => state.closeModal);
  const openSettingsSection = useModalStore(
    (state) => state.openSettingsSection,
  );
  const { data: settings } = useSettings();
  const days =
    (settings?.dateTime.forecastDays ?? DEFAULT_EXTRA_FORECAST_DAYS) + 1;
  const [isTweaking, setIsTweaking] = useState(false);

  const {
    status,
    data: { weatherData, locationData },
  } = useLocationAndWeather();

  const isPending = status === "loading";
  const isError = status === "locationError" || status === "weatherError";
  const isVisible = activeModal === Modals.weather_forecast;

  useEffect(() => {
    if (isVisible) {
      completeTip("forecast");
    }
  }, [isVisible]);

  const mood =
    isVisible && weatherData ? getForecastMood(weatherData.hourly) : undefined;
  // A fresh pick each time the modal opens, then stable while it's open.
  const closeLabel = useMemo(() => pickCloseLabel(mood), [mood]);

  return (
    <Modal
      isVisible={isVisible}
      onClose={closeModal}
      title="Weather Forecast"
      subtitle={
        locationData?.area
          ? `Here's what to expect in ${locationData.area}.`
          : undefined
      }
      className="max-w-4xl"
      footer={
        <div>
          <AnimatedHeight>
            {isTweaking && (
              <QuickSettings
                ids={FORECAST_SETTING_IDS}
                onOpenAll={() => openSettingsSection("weather")}
              />
            )}
          </AnimatedHeight>

          <div className="flex items-center justify-between gap-2">
            <button
              aria-expanded={isTweaking}
              className={cn(inlineLinkStyles, "flex items-center gap-1")}
              onClick={() => setIsTweaking((current) => !current)}
            >
              Tweak this forecast
              <CaretDownIcon
                weight="bold"
                className={cn(
                  "size-3.5 duration-200",
                  isTweaking && "rotate-180",
                )}
              />
            </button>
            <Button label={closeLabel} onClick={closeModal} />
          </div>
        </div>
      }
    >
      <ForecastContextMenu settingIds={FORECAST_SETTING_IDS}>
        {isError && (
          <Placeholder days={days}>
            <p className="text-sm text-red-500">
              Couldn&apos;t fetch the weather. Check your connection?
            </p>
          </Placeholder>
        )}

        {!isError && isPending && (
          <Placeholder days={days}>
            <Spinner className="size-8" />
          </Placeholder>
        )}

        {!isError && !isPending && weatherData && (
          <Suspense
            fallback={
              <Placeholder days={days}>
                <Spinner className="size-8" />
              </Placeholder>
            }
          >
            <ForecastChart hourly={weatherData.hourly} />
          </Suspense>
        )}
      </ForecastContextMenu>
    </Modal>
  );
};

export default WeatherForecastModal;

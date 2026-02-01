import type { RefObject } from "react";
import { useCallback, useEffect, useRef } from "react";

export const useChart = (symbol: string) => {
  const chartRef = useRef<HTMLDivElement>(null as unknown as HTMLDivElement);

  const initChart = useCallback(() => {
    if (!chartRef.current) {
      return;
    }
    chartRef.current.innerHTML = "";
    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol,
      interval: "60",
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "en",
      allow_symbol_change: false,
      hide_top_toolbar: false,
      hide_legend: false,
      withdateranges: true,
      support_host: "https://www.tradingview.com"
    });
    chartRef.current.appendChild(script);
  }, [symbol]);

  useEffect(() => {
    initChart();
  }, [initChart]);

  return { chartRef } as { chartRef: RefObject<HTMLDivElement> };
};

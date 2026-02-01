import type { RefObject } from "react";

type ChartCardProps = {
  chartRef: RefObject<HTMLDivElement>;
  symbol: string;
};

export const ChartCard = ({ chartRef }: ChartCardProps) => {
  return <div ref={chartRef} style={{ height: "100%", minHeight: "420px", width: "100%" }} />;
};

import React, { useRef, useCallback, useMemo } from "react";
import ReactECharts from "echarts-for-react";

/**
 * GraphCard - A reusable chart component for data visualization
 *
 * @param {object} props
 * @param {string} props.title - Chart title
 * @param {string} props.yLabel - Y-axis label
 * @param {string} props.xLabel - X-axis label
 * @param {Array} props.series - Array of series data objects
 * @param {string} props.className - Additional CSS classes
 * @param {number} props.minHeight - Minimum height of the chart (default: 300)
 * @param {boolean} props.showToolbox - Whether to show the toolbox (default: true)
 * @param {boolean} props.showLegend - Whether to show the legend (default: true)
 * @param {string} props.legendPosition - Legend position: 'right' | 'bottom' | 'top' (default: 'right')
 */
const GraphCard = ({
  title,
  yLabel,
  xLabel,
  series = [],
  className = "",
  minHeight = 300,
  showToolbox = true,
  showLegend = true,
  legendPosition = "right",
}) => {
  const chartRef = useRef(null);

  // Memoize legend configuration based on position
  const legendConfig = useMemo(() => {
    if (!showLegend) return { show: false };

    const baseConfig = {
      show: true,
      type: "scroll",
      itemWidth: 14,
      itemHeight: 14,
      itemGap: 8,
      textStyle: {
        fontSize: 11,
        color: "#374151",
      },
      pageIconSize: 10,
      pageTextStyle: {
        fontSize: 10,
      },
      selector: false,
      data: series?.map((s) => ({
        name: s.name,
        icon: "roundRect",
        itemStyle: {
          color: s.color,
        },
      })) || [],
    };

    switch (legendPosition) {
      case "bottom":
        return {
          ...baseConfig,
          orient: "horizontal",
          left: "center",
          bottom: 10,
          top: "auto",
        };
      case "top":
        return {
          ...baseConfig,
          orient: "horizontal",
          left: "center",
          top: 40,
          bottom: "auto",
        };
      case "right":
      default:
        return {
          ...baseConfig,
          orient: "vertical",
          right: 10,
          top: 50,
          bottom: 50,
        };
    }
  }, [showLegend, legendPosition, series]);

  // Memoize grid configuration based on legend position
  const gridConfig = useMemo(() => {
    const baseGrid = {
      left: 60,
      top: 50,
      containLabel: false,
    };

    if (!showLegend) {
      return { ...baseGrid, right: 20, bottom: 50 };
    }

    switch (legendPosition) {
      case "bottom":
        return { ...baseGrid, right: 20, bottom: 80 };
      case "top":
        return { ...baseGrid, right: 20, bottom: 50, top: 80 };
      case "right":
      default:
        return { ...baseGrid, right: 140, bottom: 50 };
    }
  }, [showLegend, legendPosition]);

  // Memoize toolbox position
  const toolboxRight = useMemo(() => {
    if (!showLegend || legendPosition !== "right") return 20;
    return 140;
  }, [showLegend, legendPosition]);

  // Get chart options
  const getOption = useCallback(() => ({
    title: {
      text: title,
      left: "center",
      top: 10,
      textStyle: {
        fontSize: 14,
        fontWeight: 600,
        color: "#1f2937",
      },
    },
    legend: legendConfig,
    tooltip: {
      trigger: "axis",
      backgroundColor: "rgba(0, 0, 0, 0.8)",
      borderColor: "transparent",
      textStyle: {
        color: "#fff",
        fontSize: 12,
      },
      axisPointer: {
        type: "cross",
        lineStyle: {
          color: "#6b7280",
          opacity: 0.5,
        },
      },
      confine: true,
    },
    grid: gridConfig,
    toolbox: showToolbox ? {
      right: toolboxRight,
      top: 5,
      feature: {
        dataZoom: {
          yAxisIndex: "none",
          title: { zoom: "Zoom", back: "Reset" },
        },
        restore: { title: "Reset" },
        saveAsImage: { title: "Save", pixelRatio: 2 },
      },
      iconStyle: {
        borderColor: "#6b7280",
      },
      emphasis: {
        iconStyle: {
          borderColor: "#E83F24",
        },
      },
    } : { show: false },
    dataZoom: [
      {
        type: "inside",
        start: 0,
        end: 100,
        zoomOnMouseWheel: true,
        moveOnMouseMove: true,
      },
    ],
    xAxis: {
      type: "category",
      name: xLabel,
      nameLocation: "middle",
      nameGap: 30,
      nameTextStyle: {
        color: "#6b7280",
        fontSize: 12,
      },
      data: series?.[0]?.data?.x || [],
      axisLine: {
        lineStyle: { color: "#9ca3af" },
      },
      axisTick: {
        lineStyle: { color: "#9ca3af" },
      },
      axisLabel: {
        color: "#6b7280",
        fontSize: 11,
        hideOverlap: true,
      },
      splitLine: {
        show: true,
        lineStyle: {
          color: "#e5e7eb",
          type: "dashed",
        },
      },
    },
    yAxis: {
      type: "value",
      name: yLabel,
      nameLocation: "middle",
      nameGap: 45,
      nameTextStyle: {
        color: "#6b7280",
        fontSize: 12,
      },
      axisLine: {
        show: true,
        lineStyle: { color: "#9ca3af" },
      },
      axisTick: {
        show: true,
        lineStyle: { color: "#9ca3af" },
      },
      axisLabel: {
        color: "#6b7280",
        fontSize: 11,
      },
      splitLine: {
        lineStyle: {
          color: "#e5e7eb",
          type: "dashed",
        },
      },
    },
    series: series?.map((s) => ({
      name: s.name,
      type: s.type === "scatter" ? "scatter" : "line",
      data: s.data?.y || [],
      smooth: s.type !== "scatter",
      symbol: s.type === "scatter" ? "circle" : "none",
      symbolSize: s.type === "scatter" ? 6 : 4,
      itemStyle: {
        color: s.color,
      },
      lineStyle: s.type !== "scatter" ? {
        color: s.color,
        width: 2,
      } : undefined,
      areaStyle: s.showArea
        ? {
            color: {
              type: "linear",
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: `${s.color}30` },
                { offset: 1, color: `${s.color}05` },
              ],
            },
          }
        : undefined,
      emphasis: {
        focus: "series",
        lineStyle: {
          width: 3,
        },
      },
    })) || [],
    animation: true,
    animationDuration: 500,
    animationEasing: "cubicOut",
  }), [title, yLabel, xLabel, series, legendConfig, gridConfig, showToolbox, toolboxRight]);

  // Handle chart resize
  const handleChartReady = useCallback((chart) => {
    const handleResize = () => {
      chart?.resize();
    };

    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className={`bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col ${className}`}>
      <div className="flex-1" style={{ minHeight }}>
        <ReactECharts
          ref={chartRef}
          option={getOption()}
          style={{ height: "100%", width: "100%" }}
          opts={{ renderer: "canvas" }}
          notMerge={true}
          lazyUpdate={true}
          onChartReady={handleChartReady}
        />
      </div>
    </div>
  );
};

export default GraphCard;

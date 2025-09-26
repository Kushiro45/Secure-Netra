import React, { useMemo } from "react";
import PropTypes from "prop-types";
import { ComposableMap, Geographies, Geography, ZoomableGroup } from "react-simple-maps";
import { scaleLinear } from "d3-scale";
import { Card, Tooltip } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Path to your downloaded world map data
const geoUrl = "/world-110m.json";

function GeoThreatMap({ data }) {
  // Find the max value in the data to set the color scale domain
  const maxValue = useMemo(() => {
    const values = Object.values(data);
    return values.length > 0 ? Math.max(...values) : 0;
  }, [data]);

  // Create a color scale from light blue to red
  const colorScale = useMemo(
    () =>
      scaleLinear()
        .domain([0, maxValue > 0 ? maxValue : 1])
        .range(["#cce5ff", "#ff4d4d"]),
    [maxValue]
  );

  return (
    <Card sx={{ height: "100%" }}>
      <MDBox p={2}>
        <MDTypography variant="h6">Geographical Threat Origins</MDTypography>
      </MDBox>
      <MDBox sx={{ height: "100%", minHeight: "350px", overflow: "hidden" }}>
        <ComposableMap projectionConfig={{ scale: 147 }}>
          <ZoomableGroup center={[0, 20]}>
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const countryCode = geo.properties.ISO_A2;
                  const countryData = data[countryCode] || 0;
                  return (
                    <Tooltip
                      key={geo.rsmKey}
                      title={`${geo.properties.NAME}: ${countryData} alerts`}
                      placement="top"
                      arrow
                    >
                      <Geography
                        geography={geo}
                        fill={countryData > 0 ? colorScale(countryData) : "#F5F4F6"}
                        stroke="#FFF"
                        style={{
                          default: { outline: "none" },
                          hover: { outline: "none", fill: "#3B82F6" },
                          pressed: { outline: "none" },
                        }}
                      />
                    </Tooltip>
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>
      </MDBox>
    </Card>
  );
}

GeoThreatMap.propTypes = {
  data: PropTypes.objectOf(PropTypes.number).isRequired,
};

export default GeoThreatMap;

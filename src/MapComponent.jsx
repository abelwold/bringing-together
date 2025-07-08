import React from 'react';
import { ComposableMap, Geographies, Geography } from 'react-simple-maps';

const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
const highlightedCountries = ["CHN", "JPN"];

function MapComponent() {
  return (
    <div className="card p-4">
      <h5 className="mb-3">Map Debug Test</h5>
      <div style={{ width: '100%', height: '400px' }}>
        <ComposableMap
          projectionConfig={{ scale: 120 }}
          width={800}
          height={400}
        >
          <Geographies geography={geoUrl}>
            {({ geographies }) =>
              geographies.map((geo) => {
                const isHighlighted = highlightedCountries.includes(geo.properties.ISO_A3);
                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    style={{
                      default: {
                        fill: isHighlighted ? "#28a745" : "#dcdcdc",
                        outline: "none"
                      },
                      hover: {
                        fill: isHighlighted ? "#218838" : "#ccc",
                        outline: "none"
                      },
                      pressed: {
                        fill: "#2c3e50",
                        outline: "none"
                      }
                    }}
                  />
                );
              })
            }
          </Geographies>
        </ComposableMap>
      </div>
    </div>
  );
}

export default MapComponent;

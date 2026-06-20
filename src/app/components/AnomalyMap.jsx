"use client";
import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Circle, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './AnomalyMap.css'; // Import the pulsing animation

// --- Helper component to smoothly move the Leaflet camera ---
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center[0] && center[1]) {
      map.flyTo(center, 14, { animate: true, duration: 1.5 });
    }
  }, [center, map]);
  return null;
}
// -------------------------------------------------------------------

export default function AnomalyMap({ predictionData, currentLat, currentLng }) {
  // // Mock API Response integrating Astram dataset parameters
  // const eventData = {
  //   latitude: 12.936586,
  //   longitude: 77.512674,
  //   event_cause: "vehicle_breakdown", // Mapping to dataset causes
  //   priority: "High",                 // Mapping to dataset priorities
  //   severity_score: 92,
  //   impact_radius_meters: 1500,
  //   estimated_duration_hours: 4.5,
  //   ai_recommendation: "Deploy 1 heavy towing truck and 4 traffic wardens to divert traffic from Mysore Road. Establish barricades at Jnana Bharathi."
  // };

  // DYNAMIC DATA WIRING: Use backend data if available, otherwise use defaults
  const eventData = predictionData ? {
    latitude: currentLat,
    longitude: currentLng,
    event_cause: predictionData.event_cause || "anomaly",
    priority: predictionData.priority || "Medium",
    severity_score: predictionData.severity_score ? Math.round(predictionData.severity_score*100) : 0,
    impact_radius_meters: predictionData.impact_radius_meters || 500,
    estimated_duration_hours: predictionData.estimated_duration_minutes ? (predictionData.estimated_duration_minutes / 60).toFixed(1) : 0,
    ai_recommendation: predictionData.ai_recommendation || "Awaiting strategy..."
  } : {
    // Default state before user hits submit
    latitude: currentLat || 12.9716, 
    longitude: currentLng || 77.5946,
    event_cause: "Awaiting Input",
    priority: "Pending",
    severity_score: 0,
    impact_radius_meters: 100,
    estimated_duration_hours: 0,
    ai_recommendation: "Submit an incident to deploy ATLAS AI."
  };

  // Feature 1: Dynamic Colors Based on Severity
  const getSeverityColor = (score) => {
    if (score >= 80) return '#ff0044'; // Neon Red
    if (score >= 50) return '#ffaa00'; // Neon Orange
    return '#ffea00';                  // Neon Yellow
  };

  const themeColor = getSeverityColor(eventData.severity_score);

  // Feature 2: Custom SVG Icons based on Dataset event_cause
  const getIconSvg = (cause) => {
    switch(cause) {
      case 'water_logging':
        return `<svg fill="${themeColor}" viewBox="0 0 24 24"><path d="M12 21.5c-3.03 0-5.5-2.47-5.5-5.5 0-2.8 3.53-7.85 4.88-9.64.33-.44.91-.44 1.24 0 1.35 1.79 4.88 6.84 4.88 9.64 0 3.03-2.47 5.5-5.5 5.5z"/></svg>`;
      case 'pot_holes':
        return `<svg fill="${themeColor}" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 15h2v2h-2v-2zm0-10h2v8h-2V7z"/></svg>`;
      case 'accident':
        return `<svg fill="${themeColor}" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm1 14h-2v-2h2v2zm0-4h-2V7h2v5z"/></svg>`;
      case 'vehicle_breakdown':
      default:
        return `<svg fill="${themeColor}" viewBox="0 0 24 24"><path d="M19.14,12.94c0.04-0.3,0.06-0.61,0.06-0.94c0-0.32-0.02-0.64-0.06-0.94l2.03-1.58c0.18-0.14,0.23-0.41,0.12-0.61 l-1.92-3.32c-0.12-0.22-0.37-0.29-0.59-0.22l-2.39,0.96c-0.5-0.38-1.03-0.7-1.62-0.94L14.4,2.81c-0.04-0.24-0.24-0.41-0.48-0.41 h-3.84c-0.24,0-0.43,0.17-0.47,0.41L9.25,5.35C8.66,5.59,8.12,5.92,7.63,6.29L5.24,5.33c-0.22-0.08-0.47,0-0.59,0.22L2.73,8.87 C2.62,9.08,2.66,9.34,2.86,9.48l2.03,1.58C4.84,11.36,4.8,11.69,4.8,12s0.02,0.64,0.06,0.94l-2.03,1.58 c-0.18,0.14-0.23,0.41-0.12,0.61l1.92,3.32c0.12,0.22,0.37,0.29,0.59,0.22l2.39-0.96c0.5,0.38,1.03,0.7,1.62,0.94l0.36,2.54 c0.05,0.24,0.24,0.41,0.48,0.41h3.84c0.24,0,0.43-0.17,0.47-0.41l0.36-2.54c0.59-0.24,1.13-0.56,1.62-0.94l2.39,0.96 c0.22,0.08,0.47,0,0.59-0.22l1.92-3.32c0.12-0.22,0.07-0.49-0.12-0.61L19.14,12.94z M12,15.6c-1.98,0-3.6-1.62-3.6-3.6 s1.62-3.6,3.6-3.6s3.6,1.62,3.6,3.6S13.98,15.6,12,15.6z"/></svg>`;
    }
  };

  // Feature 1 & 2 Combined: Attach SVG and Pulse Class to Leaflet Icon
  const customMarker = L.divIcon({
    className: 'custom-leaflet-icon',
    html: `<div class="radar-pulse ${eventData.priority === 'High' ? 'high-priority-pulse' : ''}" style="background-color: ${themeColor}33;">
             <div style="width: 24px; height: 24px;">
               ${getIconSvg(eventData.event_cause)}
             </div>
           </div>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });

  return (
    <MapContainer 
      center={[eventData.latitude, eventData.longitude]} 
      zoom={14} 
      style={{ height: "100%", width: "100%", borderRadius: "12px", background: "#1a1a1a" }}
    >
      <TileLayer
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        attribution='&copy; CARTO'
      />
      
      {/* This invisible component moves the camera when lat/lng changes */}
      <MapUpdater center={[eventData.latitude, eventData.longitude]} />

      {/* Feature 3: Interactive Data Popups */}
      <Marker position={[eventData.latitude, eventData.longitude]} icon={customMarker}>
        <Popup className="dark-popup">
          <div style={{ color: '#333', minWidth: '200px' }}>
            <h3 style={{ margin: '0 0 8px 0', borderBottom: '1px solid #ccc', paddingBottom: '4px', textTransform: 'capitalize' }}>
              🚨 {eventData.event_cause.replace('_', ' ')}
            </h3>
            <p style={{ margin: '4px 0' }}><strong>Priority:</strong> {eventData.priority}</p>
            <p style={{ margin: '4px 0' }}><strong>Severity:</strong> {eventData.severity_score}/100</p>
            <p style={{ margin: '4px 0' }}><strong>Duration:</strong> ~{eventData.estimated_duration_hours} Hrs</p>
            <div style={{ marginTop: '10px', padding: '8px', background: '#f5f5f5', borderRadius: '4px', fontSize: '12px' }}>
              <strong>AI Strategy:</strong> {eventData.ai_recommendation}
            </div>
          </div>
        </Popup>
      </Marker>

      {/* Feature 4 & 5: Concentric Impact Zones + Faked Gradient Heat Signature */}
      {/* Core Gridlock Zone (Intense, small radius) */}
      <Circle 
        center={[eventData.latitude, eventData.longitude]}
        radius={eventData.impact_radius_meters * 0.25}
        pathOptions={{ color: themeColor, fillColor: themeColor, fillOpacity: 0.6, weight: 0 }}
      />
      {/* Secondary Slowdown Zone (Medium intensity, medium radius) */}
      <Circle 
        center={[eventData.latitude, eventData.longitude]}
        radius={eventData.impact_radius_meters * 0.60}
        pathOptions={{ color: themeColor, fillColor: themeColor, fillOpacity: 0.3, weight: 0 }}
      />
      {/* Outer Ripple Effect (Low intensity, full radius) */}
      <Circle 
        center={[eventData.latitude, eventData.longitude]}
        radius={eventData.impact_radius_meters}
        pathOptions={{ color: themeColor, fillColor: themeColor, fillOpacity: 0.1, weight: 1, dashArray: '4, 4' }}
      />
    </MapContainer>
  );
}

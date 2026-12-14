import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed } from 'lucide-react';

const HQ_COORDS = [41.5227, -90.5152]; // 710 River Dr, Bettendorf, IA

function createPinIcon(job, isSelected) {
  const color =
    job.status === 'Scheduled'
      ? '#2563EB'
      : job.status === 'Completed'
      ? '#15803D'
      : '#E87722';

  const ring = isSelected ? 'box-shadow:0 0 0 3px rgba(232,119,34,0.35), 0 3px 8px rgba(0,0,0,0.28);' : 'box-shadow:0 2px 6px rgba(0,0,0,0.25);';

  return L.divIcon({
    className: 'ads-map-pin',
    iconSize: [70, 32],
    iconAnchor: [35, 32],
    html: `
      <div style="display:flex;flex-direction:column;align-items:center;pointer-events:auto;cursor:pointer;">
        <div style="background:${color};color:#fff;font-family:Inter,sans-serif;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;border:2px solid #fff;white-space:nowrap;${ring}">
          #${job.id}
        </div>
        <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid ${color};margin-top:-1px;"></div>
      </div>
    `,
  });
}

export function QuadCitiesMap({
  mode = 'dispatch',
  jobs = [],
  selectedJobId,
  onSelectJob,
  height = 195,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerGroupRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: HQ_COORDS,
      zoom: 12,
      zoomControl: false,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    if (mode === 'route') {
      const targetJob = jobs[0];
      const dest = targetJob?.coords ? [targetJob.coords.lat, targetJob.coords.lng] : [41.5245, -90.5157];
      const routePoints = [
        HQ_COORDS,
        [(HQ_COORDS[0] + dest[0]) / 2 + 0.004, (HQ_COORDS[1] + dest[1]) / 2 - 0.003],
        dest,
      ];

      L.polyline(routePoints, {
        color: '#2563EB',
        weight: 5,
        opacity: 0.9,
      }).addTo(group);

      L.circleMarker(HQ_COORDS, {
        radius: 6,
        color: '#FFFFFF',
        weight: 2,
        fillColor: '#2563EB',
        fillOpacity: 1,
      }).addTo(group);

      if (targetJob) {
        L.marker(dest, { icon: createPinIcon(targetJob, true) }).addTo(group);
      }

      map.fitBounds(L.latLngBounds(routePoints), { padding: [32, 32], maxZoom: 14 });
      return;
    }

    // Dispatch mode: plot deduplicated jobs with readable non-overlapping pins
    const validJobs = jobs.filter((j) => j.coords);
    if (validJobs.length > 0) {
      const bounds = [];
      validJobs.forEach((job) => {
        const pos = [job.coords.lat, job.coords.lng];
        bounds.push(pos);
        const marker = L.marker(pos, {
          icon: createPinIcon(job, job.id === selectedJobId),
        }).addTo(group);

        marker.on('click', () => {
          if (onSelectJob) onSelectJob(job);
        });
      });

      if (bounds.length === 1) {
        map.setView(bounds[0], 13);
      } else {
        map.fitBounds(L.latLngBounds(bounds), { padding: [36, 36], maxZoom: 13 });
      }
    } else {
      map.setView(HQ_COORDS, 12);
    }
  }, [mode, jobs, selectedJobId, onSelectJob]);

  const handleRecenter = () => {
    const map = mapRef.current;
    if (!map) return;
    const validJobs = jobs.filter((j) => j.coords);
    if (validJobs.length > 1) {
      map.fitBounds(
        L.latLngBounds(validJobs.map((j) => [j.coords.lat, j.coords.lng])),
        { padding: [36, 36], maxZoom: 13 }
      );
    } else {
      map.setView(HQ_COORDS, 12);
    }
  };

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height,
        borderRadius: mode === 'route' ? 'var(--radius-md)' : 0,
        overflow: 'hidden',
        border: mode === 'route' ? '1px solid var(--border-light)' : 'none',
        background: 'var(--bg-subtle)',
      }}
    >
      <div ref={containerRef} style={{ width: '100%', height: '100%', zIndex: 1 }} />

      {mode === 'dispatch' && (
        <button
          type="button"
          onClick={handleRecenter}
          aria-label="Center map on Quad Cities"
          style={{
            position: 'absolute',
            right: 12,
            bottom: 12,
            width: 40,
            height: 40,
            borderRadius: '50%',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-card)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--text-primary)',
            cursor: 'pointer',
            zIndex: 500,
          }}
        >
          <LocateFixed size={18} />
        </button>
      )}
    </div>
  );
}

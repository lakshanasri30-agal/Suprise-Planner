import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import {
  MapPin,
  Clock,
  Car,
  Star,
  Sparkles,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  Navigation,
  Check,
  Building,
  Utensils,
  Cake,
  Palette,
  Flower2,
  Compass,
  Filter,
} from 'lucide-react';
import { Recommendation } from '../types';

interface InteractiveVenueMapProps {
  origin: {
    name: string;
    lat: number;
    lng: number;
  };
  venues: Recommendation[];
  selectedVenueId?: string;
  onSelectVenue: (venue: Recommendation) => void;
  title?: string;
}

const GOOGLE_MAPS_API_KEY =
  (import.meta as any).env?.VITE_GOOGLE_MAPS_API_KEY ||
  'AIzaSyALQxbvZv2mp5TY03mj7es47EabUdjuLAk';

// Helper to determine cluster zones by travel time
type TravelTimeZone = 'all' | 'under15' | 'under30' | 'under45';

export const InteractiveVenueMap: React.FC<InteractiveVenueMapProps> = ({
  origin,
  venues,
  selectedVenueId,
  onSelectVenue,
  title = 'Venue Locations & Travel Intelligence',
}) => {
  const [selectedPin, setSelectedPin] = useState<Recommendation | null>(() => {
    return venues.find((v) => v.id === selectedVenueId) || null;
  });

  const [activeTravelZone, setActiveTravelZone] = useState<TravelTimeZone>('all');
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string>('all');
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [mapError, setMapError] = useState<boolean>(false);
  const [mapZoom, setMapZoom] = useState<number>(13);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({
    lat: origin.lat || 19.076,
    lng: origin.lng || 72.8777,
  });

  // Keep mapCenter synced when origin changes
  useEffect(() => {
    if (origin.lat && origin.lng) {
      setMapCenter({ lat: origin.lat, lng: origin.lng });
    }
  }, [origin.lat, origin.lng]);

  // Sync selected pin when prop changes
  useEffect(() => {
    if (selectedVenueId) {
      const found = venues.find((v) => v.id === selectedVenueId);
      if (found) {
        setSelectedPin(found);
      }
    }
  }, [selectedVenueId, venues]);

  // Filter venues based on selected travel time zone and category
  const filteredVenues = useMemo(() => {
    return venues.filter((v) => {
      // Travel time filter
      if (activeTravelZone === 'under15' && v.travelTimeMin > 15) return false;
      if (activeTravelZone === 'under30' && v.travelTimeMin > 30) return false;
      if (activeTravelZone === 'under45' && v.travelTimeMin > 45) return false;

      // Category filter
      if (activeCategoryFilter !== 'all') {
        if (activeCategoryFilter === 'venue' && v.category !== 'venue' && v.category !== 'restaurant') {
          return false;
        }
        if (activeCategoryFilter !== 'venue' && v.category !== activeCategoryFilter) {
          return false;
        }
      }

      return true;
    });
  }, [venues, activeTravelZone, activeCategoryFilter]);

  // Clustering analysis: group by neighborhood / vicinity
  const clusters = useMemo(() => {
    const groups: Record<string, { count: number; avgTime: number; venues: Recommendation[] }> = {};
    venues.forEach((v) => {
      // Derive cluster tag from address or name
      const parts = v.address.split(',');
      const area = parts.length > 1 ? parts[parts.length - 2].trim() : 'Central Hub';
      if (!groups[area]) {
        groups[area] = { count: 0, avgTime: 0, venues: [] };
      }
      groups[area].count += 1;
      groups[area].avgTime += v.travelTimeMin;
      groups[area].venues.push(v);
    });

    Object.keys(groups).forEach((key) => {
      groups[key].avgTime = Math.round(groups[key].avgTime / groups[key].count);
    });

    return groups;
  }, [venues]);

  const handleFocusOrigin = () => {
    setMapCenter({ lat: origin.lat, lng: origin.lng });
    setMapZoom(13);
  };

  const handleFocusVenue = (v: Recommendation) => {
    setSelectedPin(v);
    setMapCenter({ lat: v.lat, lng: v.lng });
    setMapZoom(15);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'venue':
        return <Building className="w-3.5 h-3.5" />;
      case 'restaurant':
        return <Utensils className="w-3.5 h-3.5" />;
      case 'cake':
        return <Cake className="w-3.5 h-3.5" />;
      case 'decor':
        return <Palette className="w-3.5 h-3.5" />;
      case 'flowers':
        return <Flower2 className="w-3.5 h-3.5" />;
      default:
        return <MapPin className="w-3.5 h-3.5" />;
    }
  };

  const getPinColor = (venue: Recommendation, isSelected: boolean) => {
    if (isSelected) return { bg: '#9333ea', border: '#581c87', glyph: '#ffffff' };
    if (venue.category === 'venue') return { bg: '#7c3aed', border: '#4c1d95', glyph: '#ffffff' };
    if (venue.category === 'restaurant') return { bg: '#ec4899', border: '#9d174d', glyph: '#ffffff' };
    if (venue.category === 'cake') return { bg: '#f59e0b', border: '#b45309', glyph: '#ffffff' };
    if (venue.category === 'decor') return { bg: '#10b981', border: '#047857', glyph: '#ffffff' };
    return { bg: '#6366f1', border: '#3730a3', glyph: '#ffffff' };
  };

  return (
    <div
      className={`bg-white rounded-3xl border border-purple-200/90 shadow-sm overflow-hidden flex flex-col transition-all duration-300 ${
        isExpanded ? 'fixed inset-4 z-50 shadow-2xl' : 'relative w-full'
      }`}
    >
      {/* Map Control Header */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-slate-900 via-purple-950 to-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300 font-mono">
              Live Location Intelligence
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight flex items-center gap-2 mt-0.5">
            <Navigation className="w-4 h-4 text-pink-400" />
            {title}
          </h3>
          <p className="text-xs text-purple-200/80 mt-0.5">
            Origin: <strong>{origin.name}</strong> · {filteredVenues.length} Pinned Destinations
          </p>
        </div>

        {/* Travel Time & Filter Controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Quick Zone Filter */}
          <div className="flex items-center bg-white/10 p-1 rounded-xl border border-white/10 backdrop-blur-xs">
            <button
              onClick={() => setActiveTravelZone('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                activeTravelZone === 'all'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-purple-200 hover:text-white'
              }`}
            >
              All Zones
            </button>
            <button
              onClick={() => setActiveTravelZone('under15')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                activeTravelZone === 'under15'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-purple-200 hover:text-white'
              }`}
              title="Within 15 minutes travel time"
            >
              ⚡ &lt;15 min
            </button>
            <button
              onClick={() => setActiveTravelZone('under30')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                activeTravelZone === 'under30'
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'text-purple-200 hover:text-white'
              }`}
              title="Within 30 minutes travel time"
            >
              🚗 &lt;30 min
            </button>
          </div>

          {/* Reset View Button */}
          <button
            onClick={handleFocusOrigin}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-colors"
            title="Center Map on Host Origin"
          >
            <Compass className="w-4 h-4" />
          </button>

          {/* Expand / Minimize Fullscreen Button */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/10 transition-colors"
            title={isExpanded ? 'Minimize View' : 'Expand Fullscreen Map'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Cluster Summary Strip */}
      <div className="bg-slate-50 px-4 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-slate-600 overflow-x-auto no-scrollbar py-0.5">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider shrink-0 flex items-center gap-1">
            <Layers className="w-3 h-3 text-purple-600" />
            Clusters:
          </span>
          {Object.entries(clusters).map(([area, info]) => (
            <button
              key={area}
              onClick={() => {
                if (info.venues[0]) {
                  handleFocusVenue(info.venues[0]);
                }
              }}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200/90 text-slate-700 hover:border-purple-400 text-[11px] font-medium shrink-0 transition-colors flex items-center gap-1.5 active:scale-95 shadow-2xs"
            >
              <span>{area}</span>
              <span className="text-[10px] bg-purple-100 text-purple-800 px-1.5 py-0.2 rounded-full font-bold">
                {info.count} ({info.avgTime}m)
              </span>
            </button>
          ))}
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setActiveCategoryFilter('all')}
            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
              activeCategoryFilter === 'all'
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            All Pins
          </button>
          <button
            onClick={() => setActiveCategoryFilter('venue')}
            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
              activeCategoryFilter === 'venue'
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            Venues Only
          </button>
        </div>
      </div>

      {/* Main Map Container */}
      <div
        className={`w-full relative bg-slate-100 ${
          isExpanded ? 'h-[calc(100vh-140px)]' : 'h-[440px] sm:h-[480px]'
        }`}
      >
        {!mapError ? (
          <APIProvider
            apiKey={GOOGLE_MAPS_API_KEY}
            libraries={['marker']}
            onLoad={() => setMapError(false)}
          >
            <Map
              mapId="bf51a910020fa25a"
              center={mapCenter}
              zoom={mapZoom}
              gestureHandling="greedy"
              disableDefaultUI={false}
              className="w-full h-full"
              internalUsageAttributionIds={['gmp_git_agentskills_v1']}
            >
              {/* Host Origin Marker */}
              <AdvancedMarker
                position={{ lat: origin.lat, lng: origin.lng }}
                title={`Host Origin: ${origin.name}`}
                zIndex={100}
              >
                <div className="relative group cursor-pointer">
                  <div className="w-10 h-10 rounded-full bg-slate-900 text-white p-2 shadow-xl border-2 border-amber-400 flex items-center justify-center animate-bounce [animation-duration:2s]">
                    <MapPin className="w-5 h-5 text-amber-300" />
                  </div>
                  <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-amber-300 px-2 py-0.5 rounded-md text-[10px] font-extrabold shadow-md border border-amber-400/50">
                    Host Origin
                  </div>
                </div>
              </AdvancedMarker>

              {/* Destination Venue Pins */}
              {filteredVenues.map((v) => {
                const isSelected = v.id === selectedVenueId;
                const pinColors = getPinColor(v, isSelected);

                return (
                  <AdvancedMarker
                    key={v.id}
                    position={{ lat: v.lat, lng: v.lng }}
                    title={`${v.name} · ${v.travelTimeMin} min away`}
                    onClick={() => setSelectedPin(v)}
                    zIndex={isSelected ? 90 : 50}
                  >
                    <div
                      className={`relative group cursor-pointer transition-transform duration-200 ${
                        isSelected ? 'scale-125' : 'hover:scale-115'
                      }`}
                    >
                      <Pin
                        background={pinColors.bg}
                        borderColor={pinColors.border}
                        glyphColor={pinColors.glyph}
                        scale={isSelected ? 1.4 : 1.15}
                      >
                        {getCategoryIcon(v.category)}
                      </Pin>

                      {/* Travel time pill floating badge */}
                      <div
                        className={`absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 rounded-full text-[9px] font-extrabold font-mono shadow-md border flex items-center gap-1 ${
                          isSelected
                            ? 'bg-purple-900 text-amber-300 border-amber-400'
                            : 'bg-white text-slate-800 border-slate-300'
                        }`}
                      >
                        <Car className="w-2.5 h-2.5 text-pink-500" />
                        <span>{v.travelTimeMin}m</span>
                      </div>
                    </div>
                  </AdvancedMarker>
                );
              })}

              {/* Info Window for Selected Pin */}
              {selectedPin && (
                <InfoWindow
                  position={{ lat: selectedPin.lat, lng: selectedPin.lng }}
                  onCloseClick={() => setSelectedPin(null)}
                  maxWidth={320}
                  headerContent={
                    <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900">
                      <span className="w-2 h-2 rounded-full bg-purple-600" />
                      <span className="truncate">{selectedPin.name}</span>
                    </div>
                  }
                >
                  <div className="p-1 space-y-2 text-xs">
                    <p className="text-[11px] text-slate-500 truncate">
                      {selectedPin.address}
                    </p>

                    {/* Travel Time & Distance Badge */}
                    <div className="bg-purple-50 rounded-xl p-2.5 flex items-center justify-between text-purple-950 font-mono">
                      <div className="flex items-center gap-1.5">
                        <Car className="w-4 h-4 text-purple-600" />
                        <span className="font-extrabold">{selectedPin.travelTimeMin} min drive</span>
                      </div>
                      <span className="text-[11px] font-semibold text-purple-700">
                        {selectedPin.distanceKm} km
                      </span>
                    </div>

                    {/* Rating, Price, Match Score */}
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <div className="flex items-center gap-1 text-amber-600 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{selectedPin.rating}</span>
                        <span className="text-slate-400 font-normal">({selectedPin.reviewsCount})</span>
                      </div>
                      <span className="font-bold text-slate-900 font-mono">
                        ₹{selectedPin.estimatedCost.toLocaleString()}
                      </span>
                    </div>

                    {/* Features */}
                    <div className="flex flex-wrap gap-1 pt-1">
                      {selectedPin.features.slice(0, 3).map((feat, idx) => (
                        <span
                          key={idx}
                          className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded"
                        >
                          {feat}
                        </span>
                      ))}
                    </div>

                    {/* Action Button */}
                    <div className="pt-2">
                      <button
                        onClick={() => {
                          onSelectVenue(selectedPin);
                        }}
                        className={`w-full py-1.5 px-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                          selectedPin.id === selectedVenueId
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'bg-purple-600 hover:bg-purple-700 text-white shadow-xs'
                        }`}
                      >
                        {selectedPin.id === selectedVenueId ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Selected Venue (Locked)
                          </>
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Choose This Venue
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </InfoWindow>
              )}
            </Map>
          </APIProvider>
        ) : (
          /* Fallback Vector Map Canvas if Google Maps script encounters issues */
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-950 text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#9333ea_1px,transparent_1px)] [background-size:16px_16px]" />
            <div className="relative z-10 max-w-md space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-purple-600/30 border border-purple-500/50 flex items-center justify-center mx-auto text-purple-300">
                <Navigation className="w-6 h-6 animate-pulse" />
              </div>
              <h4 className="text-base font-bold text-white">
                Interactive Radar & Travel Visualization
              </h4>
              <p className="text-xs text-slate-400">
                Displaying {filteredVenues.length} options relative to {origin.name}.
              </p>
              <div className="grid grid-cols-2 gap-2 text-left text-xs">
                {filteredVenues.slice(0, 4).map((v) => (
                  <div
                    key={v.id}
                    onClick={() => handleFocusVenue(v)}
                    className="p-2.5 rounded-xl bg-white/10 border border-white/10 hover:border-purple-400 cursor-pointer"
                  >
                    <div className="font-bold text-white truncate">{v.name}</div>
                    <div className="text-[10px] text-purple-300">
                      🚗 {v.travelTimeMin} min · {v.distanceKm} km
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Floating Quick Legend */}
        <div className="absolute bottom-4 left-4 z-10 bg-white/95 backdrop-blur-md rounded-2xl p-2.5 shadow-lg border border-slate-200/90 text-xs hidden sm:flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-slate-700">
            <span className="w-3 h-3 rounded-full bg-slate-900 border border-amber-400" />
            <span className="text-[11px] font-medium">Origin</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-700">
            <span className="w-3 h-3 rounded-full bg-purple-600" />
            <span className="text-[11px] font-medium">Venue</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-700">
            <span className="w-3 h-3 rounded-full bg-pink-500" />
            <span className="text-[11px] font-medium">Dining</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-700">
            <span className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-medium">Decor/Add-ons</span>
          </div>
        </div>

        {/* Floating Quick Zoom / Recenter Controls */}
        <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5">
          <button
            onClick={() => setMapZoom((prev) => Math.min(prev + 1, 18))}
            className="w-8 h-8 rounded-xl bg-white/95 hover:bg-white text-slate-800 shadow-md border border-slate-200 flex items-center justify-center transition-all active:scale-95"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMapZoom((prev) => Math.max(prev - 1, 9))}
            className="w-8 h-8 rounded-xl bg-white/95 hover:bg-white text-slate-800 shadow-md border border-slate-200 flex items-center justify-center transition-all active:scale-95"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Selected Venue Preview Bar at bottom of map */}
      {selectedPin && (
        <div className="p-3.5 bg-purple-50/90 border-t border-purple-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-purple-600 text-white flex items-center justify-center shrink-0">
              {getCategoryIcon(selectedPin.category)}
            </div>
            <div>
              <div className="font-bold text-slate-900">{selectedPin.name}</div>
              <div className="text-[11px] text-slate-500 font-mono">
                {selectedPin.address} · 🚗 {selectedPin.travelTimeMin} min ({selectedPin.distanceKm} km from origin)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="font-bold text-slate-900 font-mono text-sm mr-2">
              ₹{selectedPin.estimatedCost.toLocaleString()}
            </span>
            <button
              onClick={() => onSelectVenue(selectedPin)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                selectedPin.id === selectedVenueId
                  ? 'bg-emerald-600 text-white'
                  : 'bg-purple-600 hover:bg-purple-700 text-white active:scale-95'
              }`}
            >
              <Check className="w-3.5 h-3.5" />
              {selectedPin.id === selectedVenueId ? 'Selected Venue' : 'Lock Venue'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import { useCallback, useEffect, useState } from 'react';
import { AppShell } from './components/layout/AppShell';
import { DEMO_HOSPITALS } from './data/demoData';
import { useArogyaStore } from './hooks/useArogyaStore';
import { DashboardPage } from './pages/DashboardPage';
import { EmergencyContactsPage } from './pages/EmergencyContactsPage';
import { EmergencySosPage } from './pages/EmergencySosPage';
import { FirstAidPage } from './pages/FirstAidPage';
import { HealthProfilePage } from './pages/HealthProfilePage';
import { HealthReadingsPage } from './pages/HealthReadingsPage';
import { HospitalDetailsPage } from './pages/HospitalDetailsPage';
import { HospitalFinderPage } from './pages/HospitalFinderPage';
import { SettingsPage } from './pages/SettingsPage';
import {
  fetchNearbyOsmHospitals,
  geocodeAreaQuery,
} from './services/hospitalService';
import type { AppPage, HospitalFacility } from './types/health';

export function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('dashboard');
  const {
    state,
    location,
    requestLocation,
    updateProfile,
    addReading,
    updateReading,
    deleteReading,
    addContact,
    updateContact,
    deleteContact,
    setPrimaryContact,
    logEmergencyEvent,
    updateSettings,
    resetDemo,
  } = useArogyaStore();

  const navigateTo = useCallback((page: AppPage) => {
    setCurrentPage(page);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const [hospitals, setHospitals] = useState<HospitalFacility[]>([]);
  const [hospitalMode, setHospitalMode] = useState<'idle' | 'openstreetmap' | 'demo'>('idle');
  const [hospitalLoading, setHospitalLoading] = useState(false);
  const [hospitalError, setHospitalError] = useState<string | null>(null);
  const [hospitalAreaLabel, setHospitalAreaLabel] = useState<string | null>(null);
  const [hospitalFetchedAt, setHospitalFetchedAt] = useState<string | null>(null);
  const [hospitalMapCenter, setHospitalMapCenter] = useState<
    { lat: number; lon: number } | undefined
  >(undefined);
  const [selectedHospital, setSelectedHospital] = useState<HospitalFacility | null>(null);
  const [hospitalBackPage, setHospitalBackPage] = useState<'hospitals' | 'sos'>('hospitals');

  const searchAroundGps = useCallback(
    async (bypassCache = false) => {
      if (
        location.status !== 'granted' ||
        typeof location.latitude !== 'number' ||
        typeof location.longitude !== 'number'
      ) {
        return;
      }

      setHospitalLoading(true);
      setHospitalError(null);
      try {
        const result = await fetchNearbyOsmHospitals({
          latitude: location.latitude,
          longitude: location.longitude,
          bypassCache,
        });
        setHospitals(result.hospitals);
        setHospitalMode('openstreetmap');
        setHospitalAreaLabel(null);
        setHospitalFetchedAt(result.fetchedAt);
        setHospitalMapCenter({ lat: result.center.lat, lon: result.center.lon });
      } catch (err) {
        setHospitalError(
          err instanceof Error ? err.message : 'Unable to fetch nearby hospitals.'
        );
      } finally {
        setHospitalLoading(false);
      }
    },
    [location.status, location.latitude, location.longitude]
  );

  const searchAreaByName = useCallback(async (areaQuery: string) => {
    setHospitalLoading(true);
    setHospitalError(null);
    try {
      const geo = await geocodeAreaQuery(areaQuery);
      if (!geo) {
        setHospitals([]);
        setHospitalMode('openstreetmap');
        setHospitalAreaLabel(areaQuery);
        setHospitalFetchedAt(new Date().toISOString());
        return;
      }

      const result = await fetchNearbyOsmHospitals({
        latitude: geo.lat,
        longitude: geo.lon,
        areaLabel: areaQuery,
      });
      setHospitals(result.hospitals);
      setHospitalMode('openstreetmap');
      setHospitalAreaLabel(areaQuery);
      setHospitalFetchedAt(result.fetchedAt);
      setHospitalMapCenter({ lat: geo.lat, lon: geo.lon });
    } catch (err) {
      setHospitalError(
        err instanceof Error ? err.message : 'Unable to search this area on OpenStreetMap.'
      );
    } finally {
      setHospitalLoading(false);
    }
  }, []);

  const loadDemoHospitals = useCallback(() => {
    setHospitals(DEMO_HOSPITALS);
    setHospitalMode('demo');
    setHospitalError(null);
    setHospitalAreaLabel('Bengaluru (Demo)');
    setHospitalFetchedAt(null);
    setHospitalMapCenter({ lat: 12.9716, lon: 77.5946 });
  }, []);

  useEffect(() => {
    if (
      (currentPage === 'hospitals' || currentPage === 'sos') &&
      location.status === 'granted' &&
      hospitalMode === 'idle' &&
      state.settings.useOpenStreetMapLive &&
      !hospitalLoading
    ) {
      void searchAroundGps(false);
    }
  }, [
    currentPage,
    location.status,
    hospitalMode,
    state.settings.useOpenStreetMapLive,
    hospitalLoading,
    searchAroundGps,
  ]);

  const handleOpenHospitalDetails = (
    hospital: HospitalFacility,
    fromPage: 'hospitals' | 'sos' = 'hospitals'
  ) => {
    setSelectedHospital(hospital);
    setHospitalBackPage(fromPage);
    navigateTo('hospital-details');
  };

  return (
    <AppShell
      currentPage={currentPage}
      onNavigate={navigateTo}
      location={location}
      onRequestLocation={requestLocation}
    >
      {currentPage === 'dashboard' && (
        <DashboardPage
          profile={state.profile}
          readings={state.readings}
          contacts={state.contacts}
          location={location}
          onRequestLocation={requestLocation}
          onNavigate={navigateTo}
        />
      )}

      {currentPage === 'profile' && (
        <HealthProfilePage
          profile={state.profile}
          onSaveProfile={updateProfile}
        />
      )}

      {currentPage === 'readings' && (
        <HealthReadingsPage
          readings={state.readings}
          onAddReading={addReading}
          onUpdateReading={updateReading}
          onDeleteReading={deleteReading}
        />
      )}

      {currentPage === 'contacts' && (
        <EmergencyContactsPage
          contacts={state.contacts}
          profile={state.profile}
          location={location}
          includeMedicalSummary={state.settings.includeMedicalSummaryInSOS}
          onAddContact={addContact}
          onUpdateContact={updateContact}
          onDeleteContact={deleteContact}
          onSetPrimary={setPrimaryContact}
        />
      )}

      {currentPage === 'sos' && (
        <EmergencySosPage
          profile={state.profile}
          contacts={state.contacts}
          settings={state.settings}
          location={location}
          hospitals={hospitals}
          hospitalMode={hospitalMode}
          hospitalLoading={hospitalLoading}
          hospitalError={hospitalError}
          onRequestLocation={requestLocation}
          onUpdateSettings={updateSettings}
          onLogEmergencyEvent={logEmergencyEvent}
          onRetryHospitals={() => void searchAroundGps(true)}
          onSelectHospital={(h) => handleOpenHospitalDetails(h, 'sos')}
          onNavigate={navigateTo}
        />
      )}

      {currentPage === 'hospitals' && (
        <HospitalFinderPage
          hospitals={hospitals}
          dataMode={hospitalMode}
          loading={hospitalLoading}
          error={hospitalError}
          areaLabel={hospitalAreaLabel}
          fetchedAt={hospitalFetchedAt}
          mapCenter={hospitalMapCenter}
          location={location}
          onRequestLocation={requestLocation}
          onSearchAroundGps={searchAroundGps}
          onSearchArea={searchAreaByName}
          onLoadDemoFallback={loadDemoHospitals}
          onSelectHospital={(h) => handleOpenHospitalDetails(h, 'hospitals')}
        />
      )}

      {currentPage === 'hospital-details' && (
        <HospitalDetailsPage
          hospital={selectedHospital}
          location={location}
          onBackToResults={() => navigateTo(hospitalBackPage)}
        />
      )}

      {currentPage === 'first-aid' && <FirstAidPage />}

      {currentPage === 'settings' && (
        <SettingsPage
          state={state}
          location={location}
          onUpdateSettings={updateSettings}
          onRequestLocation={requestLocation}
          onResetDemo={resetDemo}
        />
      )}
    </AppShell>
  );
}

export default App;

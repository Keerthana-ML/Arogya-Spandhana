import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AppSettings,
  ArogyaPersistedState,
  EmergencyContact,
  EmergencyEventLog,
  HealthReading,
  LocationState,
  UserProfile,
} from '../types/health';
import {
  loadPersistedState,
  resetToDemoState,
  savePersistedState,
} from '../utils/storage';

export function useArogyaStore() {
  const [state, setState] = useState<ArogyaPersistedState>(() => loadPersistedState());
  const stateRef = useRef(state);
  stateRef.current = state;
  const [location, setLocation] = useState<LocationState>({ status: 'idle' });

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  const commitState = useCallback(
    (updater: (prev: ArogyaPersistedState) => ArogyaPersistedState): boolean => {
      const next = updater(stateRef.current);
      const saved = savePersistedState(next);
      if (saved) {
        stateRef.current = next;
        setState(next);
      }
      return saved;
    },
    []
  );

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setLocation({
        status: 'unavailable',
        errorMessage: 'Geolocation is not supported by this browser.',
      });
      return;
    }

    setLocation((prev) => ({ ...prev, status: 'loading', errorMessage: undefined }));

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          status: 'granted',
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracyMeters: Math.round(pos.coords.accuracy),
          updatedAt: new Date().toISOString(),
        });
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setLocation({
            status: 'denied',
            errorMessage: 'Location permission was denied. Enable GPS access in browser settings.',
          });
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setLocation({
            status: 'unavailable',
            errorMessage: 'Location signal is currently unavailable.',
          });
        } else {
          setLocation({
            status: 'error',
            errorMessage: err.message || 'Unable to retrieve current location.',
          });
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  }, []);

  const updateProfile = useCallback(
    (profile: Omit<UserProfile, 'updatedAt' | 'isDemo'>): boolean => {
      return commitState((prev) => ({
        ...prev,
        profile: {
          ...profile,
          updatedAt: new Date().toISOString(),
          isDemo: false,
        },
      }));
    },
    [commitState]
  );

  const addReading = useCallback(
    (reading: Omit<HealthReading, 'id'>): boolean => {
      const newReading: HealthReading = {
        ...reading,
        id: `reading-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        isDemo: false,
      };
      return commitState((prev) => ({
        ...prev,
        readings: [newReading, ...prev.readings].sort(
          (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
        ),
      }));
    },
    [commitState]
  );

  const updateReading = useCallback(
    (updated: HealthReading): boolean => {
      return commitState((prev) => ({
        ...prev,
        readings: prev.readings
          .map((r) => (r.id === updated.id ? { ...updated, isDemo: false } : r))
          .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()),
      }));
    },
    [commitState]
  );

  const deleteReading = useCallback(
    (id: string): boolean => {
      return commitState((prev) => ({
        ...prev,
        readings: prev.readings.filter((r) => r.id !== id),
      }));
    },
    [commitState]
  );

  const addContact = useCallback(
    (contact: Omit<EmergencyContact, 'id'>): boolean => {
      const newContact: EmergencyContact = {
        ...contact,
        id: `contact-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        isDemo: false,
      };
      return commitState((prev) => {
        const shouldMakePrimary = prev.contacts.length === 0 ? true : contact.isPrimary;
        const updated = shouldMakePrimary
          ? prev.contacts.map((c) => ({ ...c, isPrimary: false }))
          : prev.contacts;
        return {
          ...prev,
          contacts: [{ ...newContact, isPrimary: shouldMakePrimary }, ...updated],
        };
      });
    },
    [commitState]
  );

  const updateContact = useCallback(
    (updatedContact: EmergencyContact): boolean => {
      return commitState((prev) => ({
        ...prev,
        contacts: prev.contacts.map((c) => {
          if (c.id === updatedContact.id) {
            return { ...updatedContact, isDemo: false };
          }
          return updatedContact.isPrimary ? { ...c, isPrimary: false } : c;
        }),
      }));
    },
    [commitState]
  );

  const deleteContact = useCallback(
    (id: string): boolean => {
      return commitState((prev) => {
        const deletedWasPrimary = prev.contacts.find((c) => c.id === id)?.isPrimary ?? false;
        const remaining = prev.contacts.filter((c) => c.id !== id);
        if (deletedWasPrimary && remaining.length > 0 && !remaining.some((c) => c.isPrimary)) {
          remaining[0] = { ...remaining[0], isPrimary: true };
        }
        return {
          ...prev,
          contacts: remaining,
        };
      });
    },
    [commitState]
  );

  const setPrimaryContact = useCallback(
    (id: string): boolean => {
      return commitState((prev) => ({
        ...prev,
        contacts: prev.contacts.map((c) => ({
          ...c,
          isPrimary: c.id === id,
        })),
      }));
    },
    [commitState]
  );

  const logEmergencyEvent = useCallback(
    (entry: Omit<EmergencyEventLog, 'id' | 'timestamp'>): boolean => {
      const log: EmergencyEventLog = {
        ...entry,
        id: `sos-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
      };
      return commitState((prev) => ({
        ...prev,
        emergencyHistory: [log, ...prev.emergencyHistory].slice(0, 25),
      }));
    },
    [commitState]
  );

  const updateSettings = useCallback(
    (partial: Partial<AppSettings>): boolean => {
      return commitState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...partial,
        },
      }));
    },
    [commitState]
  );

  const resetDemo = useCallback((): boolean => {
    const fresh = resetToDemoState();
    stateRef.current = fresh;
    setState(fresh);
    return true;
  }, []);

  return {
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
  };
}

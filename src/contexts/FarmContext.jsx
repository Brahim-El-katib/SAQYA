import { createContext, useContext, useState, useCallback } from 'react';
import storageService from '../services/storageService';

const FarmContext = createContext();

export function useFarm() {
  return useContext(FarmContext);
}

export function FarmProvider({ children }) {
  const [farm, setFarm] = useState(() => storageService.getFarm());

  const saveFarm = useCallback((farmData) => {
    storageService.saveFarm(farmData);
    setFarm(farmData);
    storageService.addActivity({
      type: farm ? 'farmUpdated' : 'farmCreated',
      farmId: farmData.id,
      farmName: farmData.name,
    });
  }, [farm]);

  const deleteFarm = useCallback(() => {
    storageService.deleteFarm();
    storageService.clearMeasurements();
    storageService.addActivity({ type: 'farmDeleted' });
    setFarm(null);
  }, []);

  const reloadFarm = useCallback(() => {
    setFarm(storageService.getFarm());
  }, []);

  return (
    <FarmContext.Provider value={{ farm, saveFarm, deleteFarm, reloadFarm }}>
      {children}
    </FarmContext.Provider>
  );
}

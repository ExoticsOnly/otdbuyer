"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";

interface ZipCodeContextType {
  zipCode: string;
  setZipCode: (zip: string) => void;
  userCoordinates: { lat: number; lon: number } | null;
}

const ZipCodeContext = createContext<ZipCodeContextType | null>(null);

async function getCoordinatesFromZip(zipCode: string): Promise<{ lat: number; lon: number } | null> {
  try {
    const response = await fetch(`https://api.zippopotam.us/us/${zipCode}`);
    if (!response.ok) return null;

    const data = await response.json();
    if (data.places && data.places.length > 0) {
      return {
        lat: parseFloat(data.places[0].latitude),
        lon: parseFloat(data.places[0].longitude)
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching coordinates:', error);
    return null;
  }
}

async function getZipFromIP(): Promise<string | null> {
  try {
    const response = await fetch('https://ip-api.com/json/');
    const data = await response.json();
    return data.zip || null;
  } catch (error) {
    console.error('Failed to fetch zip code:', error);
    return null;
  }
}

export function ZipCodeProvider({ children }: { children: ReactNode }) {
  const [zipCode, setZipCodeState] = useState("");
  const [userCoordinates, setUserCoordinates] = useState<{ lat: number; lon: number } | null>(null);

  // Load zip code from localStorage and fetch coordinates
  useEffect(() => {
    const fetchAndSaveZipCode = async () => {
      const savedZipCode = localStorage.getItem('userZipCode');
      
      if (savedZipCode) {
        setZipCodeState(savedZipCode);
        const coords = await getCoordinatesFromZip(savedZipCode);
        setUserCoordinates(coords);
      } else {
        const zip = await getZipFromIP();
        if (zip) {
          setZipCodeState(zip);
          localStorage.setItem('userZipCode', zip);
          const coords = await getCoordinatesFromZip(zip);
          setUserCoordinates(coords);
        }
      }
    };

    fetchAndSaveZipCode();
  }, []);

  // Update coordinates when zip code changes
  const setZipCode = useCallback(async (zip: string) => {
    setZipCodeState(zip);
    if (zip.trim()) {
      localStorage.setItem('userZipCode', zip.trim());
      const coords = await getCoordinatesFromZip(zip.trim());
      setUserCoordinates(coords);
    }
  }, []);

  return (
    <ZipCodeContext.Provider value={{ zipCode, setZipCode, userCoordinates }}>
      {children}
    </ZipCodeContext.Provider>
  );
}

export function useZipCode() {
  const context = useContext(ZipCodeContext);
  if (!context) {
    throw new Error("useZipCode must be used within a ZipCodeProvider");
  }
  return context;
}

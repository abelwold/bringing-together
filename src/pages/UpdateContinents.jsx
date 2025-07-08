// src/pages/UpdateContinents.jsx

import React from 'react';
import { getFirestore, collection, getDocs, updateDoc, doc } from 'firebase/firestore';

const isoToContinent = {
  AF: "Asia", AL: "Europe", DZ: "Africa", AS: "Oceania", AD: "Europe", AO: "Africa",
  AG: "North America", AR: "South America", AM: "Asia", AU: "Oceania", AT: "Europe", AZ: "Asia",
  BS: "North America", BH: "Asia", BD: "Asia", BB: "North America", BY: "Europe", BE: "Europe",
  BZ: "North America", BJ: "Africa", BT: "Asia", BO: "South America", BA: "Europe", BW: "Africa",
  BR: "South America", BN: "Asia", BG: "Europe", BF: "Africa", BI: "Africa", KH: "Asia", CM: "Africa",
  CA: "North America", CV: "Africa", CF: "Africa", TD: "Africa", CL: "South America", CN: "Asia",
  CO: "South America", KM: "Africa", CD: "Africa", CG: "Africa", CR: "North America", HR: "Europe",
  CU: "North America", CY: "Asia", CZ: "Europe", DK: "Europe", DJ: "Africa", DM: "North America",
  DO: "North America", EC: "South America", EG: "Africa", SV: "North America", GQ: "Africa",
  ER: "Africa", EE: "Europe", ET: "Africa", FJ: "Oceania", FI: "Europe", FR: "Europe", GA: "Africa",
  GM: "Africa", GE: "Asia", DE: "Europe", GH: "Africa", GR: "Europe", GD: "North America", GT: "North America",
  GN: "Africa", GW: "Africa", GY: "South America", HT: "North America", HN: "North America",
  HU: "Europe", IS: "Europe", IN: "Asia", ID: "Asia", IR: "Asia", IQ: "Asia", IE: "Europe",
  IL: "Asia", IT: "Europe", JM: "North America", JP: "Asia", JO: "Asia", KZ: "Asia", KE: "Africa",
  KI: "Oceania", KR: "Asia", KW: "Asia", KG: "Asia", LA: "Asia", LV: "Europe", LB: "Asia", LS: "Africa",
  LR: "Africa", LY: "Africa", LT: "Europe", LU: "Europe", MG: "Africa", MW: "Africa", MY: "Asia",
  MV: "Asia", ML: "Africa", MT: "Europe", MH: "Oceania", MR: "Africa", MU: "Africa", MX: "North America",
  FM: "Oceania", MD: "Europe", MC: "Europe", MN: "Asia", ME: "Europe", MA: "Africa", MZ: "Africa",
  MM: "Asia", NA: "Africa", NR: "Oceania", NP: "Asia", NL: "Europe", NZ: "Oceania", NI: "North America",
  NE: "Africa", NG: "Africa", MK: "Europe", NO: "Europe", OM: "Asia", PK: "Asia", PW: "Oceania",
  PA: "North America", PG: "Oceania", PY: "South America", PE: "South America", PH: "Asia",
  PL: "Europe", PT: "Europe", QA: "Asia", RO: "Europe", RU: "Europe", RW: "Africa", KN: "North America",
  LC: "North America", VC: "North America", WS: "Oceania", SM: "Europe", ST: "Africa", SA: "Asia",
  SN: "Africa", RS: "Europe", SC: "Africa", SL: "Africa", SG: "Asia", SK: "Europe", SI: "Europe",
  SB: "Oceania", SO: "Africa", ZA: "Africa", SS: "Africa", ES: "Europe", LK: "Asia", SD: "Africa",
  SR: "South America", SZ: "Africa", SE: "Europe", CH: "Europe", SY: "Asia", TJ: "Asia", TZ: "Africa",
  TH: "Asia", TL: "Asia", TG: "Africa", TO: "Oceania", TT: "North America", TN: "Africa", TR: "Asia",
  TM: "Asia", TV: "Oceania", UG: "Africa", UA: "Europe", AE: "Asia", GB: "Europe", US: "North America",
  UY: "South America", UZ: "Asia", VU: "Oceania", VE: "South America", VN: "Asia", YE: "Asia",
  ZM: "Africa", ZW: "Africa"
};

const UpdateContinents = () => {
  const db = getFirestore();

  const handleUpdate = async () => {
    const snapshot = await getDocs(collection(db, 'travels'));

    for (const travelDoc of snapshot.docs) {
      const data = travelDoc.data();
      const isoCode = data.countryCode ; // Adjust this if your field is named differently

      const continent = isoToContinent[isoCode] || 'Unknown';

      try {
        await updateDoc(doc(db, 'travels', travelDoc.id), {
          continent: continent
        });
        console.log(`✅ Updated ${travelDoc.id} with continent: ${continent}`);
      } catch (error) {
        console.error(`❌ Error updating ${travelDoc.id}:`, error);
      }
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h2>🌍 Update Continents for Travels</h2>
      <button onClick={handleUpdate}>Run Update</button>
    </div>
  );
};

export default UpdateContinents;

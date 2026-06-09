const http = require('http');

const data = [
  { division: 'DAND', fecha: '2026-06-01', periodo: 'junio-2026', sonda: 'S-101', litros: 1500, tiempo_minutos: 60, medicion_l_min: 25.0, dias: 30, volumen_total_m3: 1080.0, acumulado_total_m3: 1080.0 },
  { division: 'DAND', fecha: '2026-06-02', periodo: 'junio-2026', sonda: 'S-102', litros: 2000, tiempo_minutos: 60, medicion_l_min: 33.33, dias: 30, volumen_total_m3: 1440.0, acumulado_total_m3: 2520.0 },
  { division: 'DCHU', fecha: '2026-06-03', periodo: 'junio-2026', sonda: 'S-201', litros: 1200, tiempo_minutos: 45, medicion_l_min: 26.67, dias: 15, volumen_total_m3: 576.0, acumulado_total_m3: 3096.0 },
  { division: 'DET', fecha: '2026-06-04', periodo: 'junio-2026', sonda: 'S-305', litros: 3000, tiempo_minutos: 120, medicion_l_min: 25.0, dias: 10, volumen_total_m3: 360.0, acumulado_total_m3: 3456.0 },
  { division: 'DMH', fecha: '2026-06-05', periodo: 'junio-2026', sonda: 'S-401', litros: 800, tiempo_minutos: 30, medicion_l_min: 26.67, dias: 5, volumen_total_m3: 192.0, acumulado_total_m3: 3648.0 },
  { division: 'DAND', fecha: '2026-06-06', periodo: 'junio-2026', sonda: 'S-103', litros: 2500, tiempo_minutos: 90, medicion_l_min: 27.78, dias: 20, volumen_total_m3: 800.0, acumulado_total_m3: 4448.0 },
  { division: 'DCHU', fecha: '2026-06-07', periodo: 'junio-2026', sonda: 'S-202', litros: 5000, tiempo_minutos: 150, medicion_l_min: 33.33, dias: 30, volumen_total_m3: 1440.0, acumulado_total_m3: 5888.0 },
  { division: 'DET', fecha: '2026-06-08', periodo: 'junio-2026', sonda: 'S-306', litros: 1000, tiempo_minutos: 40, medicion_l_min: 25.0, dias: 8, volumen_total_m3: 288.0, acumulado_total_m3: 6176.0 },
  { division: 'DMH', fecha: '2026-06-09', periodo: 'junio-2026', sonda: 'S-402', litros: 4500, tiempo_minutos: 120, medicion_l_min: 37.5, dias: 15, volumen_total_m3: 810.0, acumulado_total_m3: 6986.0 },
  { division: 'DAND', fecha: '2026-06-10', periodo: 'junio-2026', sonda: 'S-104', litros: 3200, tiempo_minutos: 80, medicion_l_min: 40.0, dias: 30, volumen_total_m3: 1728.0, acumulado_total_m3: 8714.0 },
];

const postData = (payload) => {
  return new Promise((resolve, reject) => {
    const dataString = JSON.stringify(payload);
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: '/flujo-caudal',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(dataString)
      }
    };

    const req = http.request(options, (res) => {
      let responseBody = '';
      res.on('data', (chunk) => { responseBody += chunk; });
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve();
        } else {
            reject(new Error(`Status ${res.statusCode}: ${responseBody}`));
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    req.write(dataString);
    req.end();
  });
};

async function seed() {
  for (const item of data) {
    try {
        await postData(item);
        console.log('Inserted:', item.sonda);
    } catch (err) {
        console.error('Failed to insert:', item.sonda, err.message);
    }
  }
  console.log('Done!');
}

seed();

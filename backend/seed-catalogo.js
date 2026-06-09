const http = require('http');

const data = [
  { numero_pozo: '123123', norte: '123123,423', este: '321321,453', collar: '242,59', ubicacion: 'Chancador oxido', profundidad_1: '155,58', profundidad_2: '12312321,45', material: 'pvc' },
  { numero_pozo: '456456', norte: '456789,123', este: '987654,321', collar: '150,00', ubicacion: 'Mina Sur', profundidad_1: '200,00', profundidad_2: '9999999,99', material: 'acero' },
  { numero_pozo: '789789', norte: '111111,111', este: '222222,222', collar: '300,50', ubicacion: 'Planta de Flotación', profundidad_1: '350,25', profundidad_2: '8888888,88', material: 'hdp' },
];

const postData = (payload) => {
  return new Promise((resolve, reject) => {
    const dataString = JSON.stringify(payload);
    const options = {
      hostname: 'localhost',
      port: 3001,
      path: '/catalogo-pozos',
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
        console.log('Inserted Catalogo:', item.numero_pozo);
    } catch (err) {
        console.error('Failed to insert:', item.numero_pozo, err.message);
    }
  }
  console.log('Done!');
}

setTimeout(seed, 2000); // give time for Nest to restart

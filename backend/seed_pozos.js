const http = require('http');

const data = [];
for(let i = 1; i <= 10; i++) {
  data.push({
    numero_pozo: `P-${i.toString().padStart(2, '0')}`,
    division: i % 2 === 0 ? "División Norte" : "División Sur",
    periodo: "junio-2026",
    fecha: new Date(new Date().getTime() - i * 86400000).toISOString().split('.')[0],
    nivel: (10 + i * 1.5).toFixed(2),
    nivel_freat: (5 + i * 0.8).toFixed(2)
  });
}

function postData(record) {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify(record);

    const options = {
      hostname: 'localhost',
      port: 3001,
      path: '/pozos',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(body);
        } else {
          reject(new Error(`Status: ${res.statusCode}`));
        }
      });
    });

    req.on('error', (e) => reject(e));
    req.write(postData);
    req.end();
  });
}

async function run() {
  for(let i = 0; i < data.length; i++) {
    try {
      await postData(data[i]);
      console.log(`Record ${i+1} inserted.`);
    } catch(e) {
      console.error(`Error inserting record ${i+1}:`, e.message);
    }
  }
}

run();

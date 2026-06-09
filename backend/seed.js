const BASE_URL = 'http://localhost:3001';

const postData = async (endpoint, data) => {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`HTTP error! status: ${res.status} - ${errorText}`);
  }
  return res.json();
};

const seedData = async () => {
  try {
    console.log('Seeding Flujo Caudal...');
    for (let i = 1; i <= 6; i++) {
      await postData('/flujo-caudal', {
        fecha: new Date().toISOString(),
        caudal: 10 + (i * 1.5),
        ubicacion: `Estación ${i}`,
        sensor: `SN-00${i}`,
        observaciones: i % 2 === 0 ? 'Operando normalmente' : 'Revisión preventiva requerida'
      });
      console.log(`- Flujo Caudal ${i} creado`);
    }

    console.log('\nSeeding Pozos...');
    for (let i = 1; i <= 6; i++) {
      await postData('/pozos', {
        id_pozo: `PZ-10${i}`,
        fecha_inspeccion: new Date().toISOString(),
        profundidad: 100 + (i * 5),
        nivel_agua: 20 + (i * 2),
        estado: i % 3 === 0 ? 'En Revisión' : 'Activo',
        comentarios_pozo: `Pozo ${i} inspeccionado. Estado normal.`
      });
      console.log(`- Pozo ${i} creado`);
    }

    console.log('\nSeeding Riesgo Corporativo...');
    const niveles = ['Verde', 'Amarillo', 'Naranja', 'Rojo'];
    const sectores = ['Talud Este', 'Talud Norte', 'Talud Sur', 'Talud Oeste'];
    
    for (let i = 1; i <= 6; i++) {
      const alertado = i % 2 !== 0;
      await postData('/riesgo-corporativo', {
        id_registro: `RC-00${i}`,
        division: 'División Norte',
        periodo: 'junio-2026',
        fase: `Fase ${i}`,
        sector: sectores[i % 4],
        fecha: new Date().toISOString(),
        causa: `Detección de grietas menores en el sector de trabajo - Incidencia #${i}`,
        alertado: alertado,
        nivel_alerta: alertado ? niveles[i % 4] : 'No Alertado',
        vel_desplazamiento: 1.2 + (i * 0.1),
        tiempo_activacion: i * 2,
        despl_acumulado: 3.0 + i,
        vel_real: 1.1 + (i * 0.1),
        coord_este: -70.120 + i,
        coord_norte: -33.450 + i,
        coord_cota: 1200 + i * 10,
        ubicacion_geo: i,
        impacto_vol: 500 + i * 50,
        impacto_alt: 10 + i,
        impacto_long: 20 + i * 2,
        medidas_control: 'Monitoreo continuo mediante radar.',
        medidas_mitigacion: 'Evacuación preventiva del área.',
        porc_mitigacion: 50 + (i * 10 > 100 ? 50 : i * 10),
        produjo_desprendimiento: i === 6,
        toneladas: i === 6 ? 150 : null,
        comentarios_databricks: `[Databricks]: Análisis automático del sector. Alerta detectada con probabilidad ${(i*15)}%`
      });
      console.log(`- Riesgo Corporativo ${i} creado`);
    }

    console.log('\nSeed completed successfully!');
  } catch (error) {
    console.error('Seed failed:', error.message);
  }
};

seedData();

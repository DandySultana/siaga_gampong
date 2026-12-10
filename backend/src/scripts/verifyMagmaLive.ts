import { env } from '../config/env';
import { magmaClient } from '../services/magmaClient';

async function main() {
  console.log('hasRealMagmaCredentials =', env.hasRealMagmaCredentials);
  console.log('MAGMA_API_BASE_URL =', env.MAGMA_API_BASE_URL);

  const cities = await magmaClient.getAcehCities('11');
  console.log('=== ACEH CITIES (matching 4 target regions) ===');
  for (const c of cities?.data || []) {
    if (/BANDA ACEH|ACEH BESAR|ACEH TENGAH|BENER MERIAH/i.test(c.name)) {
      console.log(`  ${c.id} - ${c.name}`);
    }
  }
  console.log('Total Aceh cities returned:', cities?.data?.length ?? 0);

  const vols = await magmaClient.getVolcanoList();
  console.log('=== ACEH VOLCANOES ===');
  for (const v of (vols || []).filter((x) => /aceh/i.test(x.ga_prov_gapi || ''))) {
    console.log(
      `  ${v.ga_code} | ${v.ga_nama_gapi} | kab: ${v.ga_kab_gapi} | status: ${v.ga_status} | since: ${v.since?.date}`
    );
  }

  const vars = await magmaClient.getVolcanoVarList();
  console.log('=== ACEH VAR ===');
  for (const x of (vars || []).filter((v) => /aceh/i.test(v.gunung_api?.deskripsi || ''))) {
    console.log(
      `  ${x.gunung_api.code} | ${x.gunung_api.nama} | status: ${x.gunung_api.status} | tgl: ${x.laporan_terakhir.tanggal}`
    );
  }

  const gmAceh = await magmaClient.getGroundMovementByCity('11', '');
  console.log('=== ACEH GROUND MOVEMENT (top 5) ===');
  for (const g of (gmAceh?.data || []).slice(0, 5)) {
    console.log(`  ${g.local_datetime} | ${g.kabupaten_kota} | ${g.judul}`);
  }

  const eqs = await magmaClient.getEarthquakesBySearch('Aceh');
  console.log('=== ACEH EARTHQUAKES (top 3) ===');
  for (const e of (eqs?.data || []).slice(0, 3)) {
    console.log(`  ${e.local_datetime} | M ${e.magnitude} | tsunami=${e.berpotensi_tsunami} | ${e.judul}`);
  }
}

main().catch((err) => {
  console.error('VERIFY ERROR:', err);
  process.exit(1);
});

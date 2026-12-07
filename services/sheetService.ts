
import Papa from 'papaparse';
import { MemberData } from '../types';

const SPREADSHEET_ID = '1nAzooiRHVk9cLEpMeicqvhXWYo3HBk056eeHdkUBurg';
const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/gviz/tq?tqx=out:csv&gid=0`;

export const fetchMemberData = async (): Promise<any[]> => {
  try {
    const response = await fetch(SHEET_URL, {
      method: 'GET',
      mode: 'cors',
      cache: 'no-cache'
    });
    
    if (!response.ok) {
      throw new Error(`Google Sheets error: ${response.status}`);
    }

    const csvText = await response.text();
    
    if (csvText.trim().startsWith('<!DOCTYPE') || csvText.trim().startsWith('<html')) {
      throw new Error("Akses Spreadsheet ditolak. Pastikan akses diatur ke 'Anyone with the link'.");
    }

    return new Promise((resolve, reject) => {
      Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        complete: (results) => {
          if (results.data && results.data.length > 0) {
            resolve(results.data);
          } else {
            reject(new Error("Data tidak ditemukan di Spreadsheet."));
          }
        },
        error: (error) => {
          reject(new Error("Gagal mengurai CSV: " + error.message));
        }
      });
    });
  } catch (error: any) {
    console.error("Fetch Error:", error);
    throw error;
  }
};

export const validateLogin = async (noAnggota: string, password: string): Promise<MemberData | null> => {
  try {
    const data = await fetchMemberData();
    
    const targetNo = String(noAnggota || '').trim().toLowerCase();
    const targetPass = String(password || '').trim();

    const getVal = (row: any, keys: string[]) => {
      const rowKeys = Object.keys(row);
      for (const k of keys) {
        const match = rowKeys.find(rk => rk.toLowerCase().trim() === k.toLowerCase().trim());
        if (match) return row[match];
      }
      return null;
    };

    const memberRow = data.find(row => {
      const rowNo = String(getVal(row, ['Nomor Anggota', 'No Anggota', 'No_Anggota']) || '').trim().toLowerCase();
      const rowPass = String(getVal(row, ['Password', 'Sandi']) || '').trim();
      return rowNo === targetNo && rowPass === targetPass;
    });

    if (memberRow) {
      const parseCurrency = (val: any) => {
        if (typeof val === 'number') return isNaN(val) ? 0 : val;
        if (!val) return 0;
        const clean = String(val)
          .replace(/Rp/g, '')
          .replace(/\./g, '')
          .replace(/ /g, '')
          .replace(',', '.');
        const parsed = parseFloat(clean);
        return isNaN(parsed) ? 0 : parsed;
      };

      const parseNumber = (val: any) => {
        if (typeof val === 'number') return isNaN(val) ? 0 : val;
        if (!val) return 0;
        const parsed = parseInt(String(val).replace(/\D/g, ''));
        return isNaN(parsed) ? 0 : parsed;
      };

      const simpananPokok = parseCurrency(getVal(memberRow, ['Simpanan Pokok']));
      const simpananWajib = parseCurrency(getVal(memberRow, ['Simpanan Wajib']));
      const tabunganRencana = parseCurrency(getVal(memberRow, ['Tabungan Rencana Pegawai']));
      const simpananBerjangka = parseCurrency(getVal(memberRow, ['Simpanan Berjangka']));
      const tabunganAlHikmah = parseCurrency(getVal(memberRow, ['Tabungan Al Hikmah']));
      
      const simpananSukarela = tabunganRencana + simpananBerjangka + tabunganAlHikmah;
      const sisaPokok = parseCurrency(getVal(memberRow, ['Sisa Pokok Pinjaman']));
      const plafon = parseCurrency(getVal(memberRow, ['Plafon Pinjaman']));
      
      const statusPinjamanRaw = String(getVal(memberRow, ['Status Pinjaman', 'Status']) || '').trim();
      const statusPinjaman = (!statusPinjamanRaw || statusPinjamanRaw === '0') 
        ? (sisaPokok > 0 ? 'AKTIF' : 'TIDAK ADA') 
        : statusPinjamanRaw;

      return {
        'Nomor Anggota': String(getVal(memberRow, ['Nomor Anggota']) || '').trim(),
        'NIP': String(getVal(memberRow, ['NIP']) || '-').trim(),
        'Nama': String(getVal(memberRow, ['Nama Anggota', 'Nama', 'NAMA']) || 'Anggota').trim(),
        'Simpanan Pokok': simpananPokok,
        'Simpanan Wajib': simpananWajib,
        'Simpanan Sukarela': simpananSukarela,
        'Tabungan Rencana Pegawai': tabunganRencana,
        'Simpanan Berjangka': simpananBerjangka,
        'Tabungan Al Hikmah': tabunganAlHikmah,
        'Total Saldo': simpananPokok + simpananWajib + simpananSukarela,
        'Status Pinjaman': statusPinjaman,
        'Terakhir Update': new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }),
        'Informasi': String(getVal(memberRow, ['Informasi', 'Keterangan']) || 'Selamat datang di portal KSP Al Hikmah.').trim(),
        'Plafon Pinjaman': plafon,
        'Jangka Waktu': parseNumber(getVal(memberRow, ['Jangka Waktu'])),
        'Tanggal Pencairan': String(getVal(memberRow, ['Tanggal Pencairan']) || '-').trim(),
        'Sisa Pokok Pinjaman': sisaPokok,
        'Angsuran Perbulan': parseCurrency(getVal(memberRow, ['Angsuran Perbulan'])),
        'Jasa Simpanan Perbulan': parseCurrency(getVal(memberRow, ['Jasa Simpanan Perbulan'])),
        'Sisa Jangka Waktu Angsuran': parseNumber(getVal(memberRow, ['Sisa Jangka Waktu Angsuran'])),
        'Tanggal Jatuh Tempo': String(getVal(memberRow, ['Tanggal Jatuh Tempo']) || '-').trim(),
        'Tagihan Pokok Pinjaman Bulan Berikutnya': parseCurrency(getVal(memberRow, ['Tagihan Pokok Pinjaman Bulan Berikutnya'])),
        'Tagihan Jasa Pinjaman Bulan Berikutnya': parseCurrency(getVal(memberRow, ['Tagihan Jasa Pinjaman Bulan Berikutnya']))
      };
    }
    return null;
  } catch (error: any) {
    console.error("Login Validation Error:", error);
    throw new Error(error.message || "Gagal login.");
  }
};

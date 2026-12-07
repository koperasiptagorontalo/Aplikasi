
export interface MemberData {
  'Nomor Anggota': string;
  'NIP': string;
  'Nama': string;
  'Simpanan Pokok': number;
  'Simpanan Wajib': number;
  'Simpanan Sukarela': number;
  // Sub-categories for Sukarela
  'Tabungan Rencana Pegawai': number;
  'Simpanan Berjangka': number;
  'Tabungan Al Hikmah': number;
  
  'Total Saldo': number;
  'Status Pinjaman': string;
  'Terakhir Update': string;
  'Informasi': string; // New field for broadcast messages/info
  
  // Field Pinjaman
  'Plafon Pinjaman': number;
  'Jangka Waktu': number;
  'Tanggal Pencairan': string;
  'Sisa Pokok Pinjaman': number;
  'Angsuran Perbulan': number;
  'Jasa Simpanan Perbulan': number;
  'Sisa Jangka Waktu Angsuran': number;
  'Tanggal Jatuh Tempo': string;
  'Tagihan Pokok Pinjaman Bulan Berikutnya': number;
  'Tagihan Jasa Pinjaman Bulan Berikutnya': number;
}

export interface AuthState {
  isLoggedIn: boolean;
  member: MemberData | null;
  loading: boolean;
  error: string | null;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}
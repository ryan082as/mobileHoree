import { formatSupabaseError, supabase } from "@/lib/supabase";
import {
  KategoriKuliner,
  MenuPopulerItem,
  SkorAspekKuliner,
  StatusKelayakan,
  UMKMKulinerData,
} from "@/types/umkm";
import { UlasanKuliner, PesanThread } from "@/types/ulasan";
import {
  generateVirtualMenuItem,
  getVirtualExtraMenuCount,
  searchVirtualMenus,
} from "@/utils/virtualMenuCatalog";

const DEFAULT_STORE_PHOTO =
  "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=600&q=80";

const STARTER_LOCAL_PHOTOS: Record<string, { asset: any; seedFotoUrl: string }> = {
  "11111111-1111-4111-8111-111111111101": {
    asset: require("@/assets/images/Kontainer Cafe UMM.jpg"),
    seedFotoUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=500&q=80",
  },
  "11111111-1111-4111-8111-111111111102": {
    asset: require("@/assets/images/ALMEERA WARTEG.jpg"),
    seedFotoUrl: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80",
  },
  "11111111-1111-4111-8111-111111111103": {
    asset: require("@/assets/images/BAKSO MALANG CAK CULL.jpg"),
    seedFotoUrl: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=500&q=80",
  },
};

function mapMenuRow(row: any): MenuPopulerItem {
  return {
    id: row.id,
    nama: row.nama,
    deskripsi: row.deskripsi,
    harga: Number(row.harga) || 0,
    isFavorit: Boolean(row.is_favorit),
    fotoUrl: row.foto_url || undefined,
  };
}

function mapUMKMRow(row: any): UMKMKulinerData {
  const menuRows = Array.isArray(row.menu_populer) ? row.menu_populer : [];
  const starterPhoto = STARTER_LOCAL_PHOTOS[row.id];
  const usesStarterPhoto = Boolean(
    starterPhoto && (!row.foto_url || row.foto_url === starterPhoto.seedFotoUrl)
  );
  const skorAspek: SkorAspekKuliner = {
    higieneSanitasi: Number(row.skor_higiene) || 75,
    keuanganHPP: Number(row.skor_keuangan) || 75,
    pemasaranDigital: Number(row.skor_pemasaran) || 75,
    operasionalDapur: Number(row.skor_operasional) || 75,
  };

  return {
    id: row.id,
    userId: row.user_id || undefined,
    isSeed: Boolean(row.is_seed),
    namaUsaha: row.nama_usaha,
    namaPemilik: row.nama_pemilik,
    kategori: (row.kategori || "Makanan Berat") as Exclude<KategoriKuliner, "Semua">,
    lokasiKota: row.lokasi_kota,
    tahunBerdiri: Number(row.tahun_berdiri) || 2020,
    fotoUrl: row.foto_url || DEFAULT_STORE_PHOTO,
    fotoLocal: usesStarterPhoto ? starterPhoto?.asset : undefined,
    menuPopuler: menuRows.map(mapMenuRow),
    omzetBulanan: Number(row.omzet_bulanan) || 0,
    labaBersih: Number(row.laba_bersih) || 0,
    kapasitasPorsiHarian: Number(row.kapasitas_porsi_harian) || 0,
    jumlahKaryawan: Number(row.jumlah_karyawan) || 1,
    pencatatanKeuangan: row.pencatatan_keuangan || "Buku Kas Sederhana",
    sertifikatHalal: Boolean(row.sertifikat_halal),
    izinPIRT_BPOM: Boolean(row.izin_pirt_bpom),
    terdaftarOnlineFood: Boolean(row.terdaftar_online_food),
    adopsiQRIS: Boolean(row.adopsi_qris),
    skorTotal: Number(row.skor_total) || 75,
    statusKelayakan: (row.status_kelayakan || "Cukup Layak") as StatusKelayakan,
    skorAspek,
    rekomendasiAsesor:
      row.rekomendasi_asesor ||
      "Pertahankan konsistensi mutu sajian, higienitas dapur, dan pencatatan kas harian.",
    isBuka: row.is_buka === undefined || row.is_buka === null ? true : Boolean(row.is_buka),
    jamBuka: typeof row.jam_buka === "string" && row.jam_buka.trim() ? row.jam_buka.trim() : "08:00",
    jamTutup: typeof row.jam_tutup === "string" && row.jam_tutup.trim() ? row.jam_tutup.trim() : "21:00",
  };
}

function mapUlasanRow(row: any): UlasanKuliner {
  return {
    id: row.id,
    geraiId: row.gerai_id,
    userId: row.user_id || undefined,
    emailPengulas: row.email_pengulas,
    namaPengulas: row.nama_pengulas,
    ratingBintang: Number(row.rating_bintang) || 5,
    isiUlasan: row.isi_ulasan,
    tanggalUlasan: row.tanggal_ulasan,
    threadBalasan: Array.isArray(row.thread_balasan) ? row.thread_balasan : [],
  };
}

export async function getDaftarUMKM(): Promise<UMKMKulinerData[]> {
  const { data, error } = await supabase
    .from("umkm_gerai")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw formatSupabaseError(error, "Gagal mengambil daftar gerai dari Supabase.");
  }

  return (data || []).map(mapUMKMRow);
}

export async function getUMKMMilikUser(userId: string): Promise<UMKMKulinerData[]> {
  const { data, error } = await supabase
    .from("umkm_gerai")
    .select("*")
    .eq("user_id", userId)
    .eq("is_seed", false)
    .order("created_at", { ascending: false });

  if (error) {
    throw formatSupabaseError(error, "Gagal mengambil daftar gerai milik akun Anda.");
  }

  return (data || []).map(mapUMKMRow);
}

export async function getUMKMById(id: string): Promise<UMKMKulinerData> {
  if (!id || id.trim() === "") {
    throw new Error("ID gerai kuliner tidak valid.");
  }

  const { data, error } = await supabase
    .from("umkm_gerai")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) {
    throw formatSupabaseError(error, "Detail gerai tidak ditemukan di database Supabase.");
  }

  return mapUMKMRow(data);
}

export interface PaginatedMenusResult {
  items: MenuPopulerItem[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/**
 * Fetches paginated menu items for a store using hybrid real Supabase rows +
 * deterministic virtual catalog up to 123,456,789 menus per store with instant search.
 */
export async function getMenusByGeraiId(
  geraiId: string,
  options?: { page?: number; pageSize?: number; search?: string }
): Promise<PaginatedMenusResult> {
  const pageSize = Math.max(1, options?.pageSize ?? 25);
  const page = Math.max(0, options?.page ?? 0);
  const from = page * pageSize;
  const to = from + pageSize - 1;
  const cleanSearch = options?.search?.trim() || "";

  // Count real DB menus for this store first (fast HEAD query)
  let countQuery = supabase
    .from("menu_populer")
    .select("id", { count: "exact", head: true })
    .eq("gerai_id", geraiId);
  if (cleanSearch) {
    countQuery = countQuery.ilike("nama", `%${cleanSearch}%`);
  }

  const [{ count: matchedDbCount, error: countErr }, { count: allDbCount }] = await Promise.all([
    countQuery,
    cleanSearch
      ? supabase
          .from("menu_populer")
          .select("id", { count: "exact", head: true })
          .eq("gerai_id", geraiId)
      : Promise.resolve({ count: null }),
  ]);

  if (countErr) {
    throw formatSupabaseError(countErr, "Gagal memuat jumlah menu gerai.");
  }

  const dbMatchingTotal = matchedDbCount ?? 0;
  const dbStoreTotal = cleanSearch ? (allDbCount ?? dbMatchingTotal) : dbMatchingTotal;
  const maxVirtualCount = getVirtualExtraMenuCount(dbStoreTotal);

  // Fetch real Supabase rows only when requested page overlaps [0 .. dbMatchingTotal - 1]
  let dbItems: MenuPopulerItem[] = [];
  if (from < dbMatchingTotal) {
    const dbTo = Math.min(to, dbMatchingTotal - 1);
    let dataQuery = supabase
      .from("menu_populer")
      .select("*")
      .eq("gerai_id", geraiId)
      .order("created_at", { ascending: false })
      .order("is_favorit", { ascending: false })
      .order("id", { ascending: true })
      .range(from, dbTo);

    if (cleanSearch) {
      dataQuery = dataQuery.ilike("nama", `%${cleanSearch}%`);
    }

    const { data, error } = await dataQuery;
    if (error) {
      throw formatSupabaseError(error, "Gagal memuat daftar menu gerai.");
    }
    dbItems = (data || []).map(mapMenuRow);
  }

  const remainingSlots = Math.max(0, pageSize - dbItems.length);
  const virtualOffset = Math.max(0, from - dbMatchingTotal);

  if (cleanSearch) {
    const virtualRes = searchVirtualMenus(
      geraiId,
      cleanSearch,
      virtualOffset,
      remainingSlots,
      maxVirtualCount
    );
    const totalCount = dbMatchingTotal + virtualRes.totalMatches;
    return {
      items: [...dbItems, ...virtualRes.items],
      totalCount,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
    };
  }

  const totalCount = dbMatchingTotal + maxVirtualCount;
  const virtualItems: MenuPopulerItem[] = [];
  if (remainingSlots > 0 && virtualOffset < maxVirtualCount) {
    const virtualToGenerate = Math.min(remainingSlots, maxVirtualCount - virtualOffset);
    for (let i = 0; i < virtualToGenerate; i++) {
      virtualItems.push(generateVirtualMenuItem(geraiId, virtualOffset + i));
    }
  }

  return {
    items: [...dbItems, ...virtualItems],
    totalCount,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(totalCount / pageSize)),
  };
}

export async function getUlasanByGeraiId(geraiId: string): Promise<UlasanKuliner[]> {
  const { data, error } = await supabase
    .from("ulasan_kuliner")
    .select("*")
    .eq("gerai_id", geraiId)
    .order("created_at", { ascending: false });

  if (error) {
    throw formatSupabaseError(error, "Gagal memuat ulasan gerai.");
  }

  return (data || []).map(mapUlasanRow);
}

export interface CreateMenuInput {
  nama: string;
  deskripsi: string;
  harga: number;
  isFavorit?: boolean;
}

export interface UpdateUMKMInput {
  namaUsaha: string;
  namaPemilik: string;
  kategori: Exclude<KategoriKuliner, "Semua">;
  lokasiKota: string;
  tahunBerdiri: number;
  fotoUrl?: string;
  jamBuka?: string;
  jamTutup?: string;
}

/**
 * Updates store profile fields for the authenticated store owner only.
 * Audit scores and ownership columns remain locked by Supabase RLS & DB trigger.
 */
export async function updateUMKM(
  id: string,
  userId: string,
  input: UpdateUMKMInput
): Promise<UMKMKulinerData> {
  const cleanYear = Math.max(
    1900,
    Math.min(new Date().getFullYear(), Math.round(input.tahunBerdiri) || 2020)
  );
  const payload: Record<string, any> = {
    nama_usaha: input.namaUsaha.trim(),
    nama_pemilik: input.namaPemilik.trim(),
    kategori: input.kategori,
    lokasi_kota: input.lokasiKota.trim(),
    tahun_berdiri: cleanYear,
  };

  if (input.fotoUrl !== undefined) {
    const cleanFoto = input.fotoUrl.trim();
    payload.foto_url = cleanFoto || null;
  }
  if (input.jamBuka !== undefined && input.jamBuka.trim()) {
    payload.jam_buka = input.jamBuka.trim();
  }
  if (input.jamTutup !== undefined && input.jamTutup.trim()) {
    payload.jam_tutup = input.jamTutup.trim();
  }

  const { data, error } = await supabase
    .from("umkm_gerai")
    .update(payload)
    .eq("id", id)
    .eq("user_id", userId)
    .eq("is_seed", false)
    .select("*")
    .single();

  if (error || !data) {
    throw formatSupabaseError(
      error,
      "Gagal memperbarui profil toko. Pastikan Anda login dengan akun pemilik gerai ini."
    );
  }

  return mapUMKMRow(data);
}

/**
 * Updates only the store photo URL/data URI for the authenticated store owner.
 */
export async function updateUMKMPhoto(
  id: string,
  userId: string,
  fotoUrl: string
): Promise<UMKMKulinerData> {
  const cleanFoto = fotoUrl.trim();
  if (!cleanFoto) {
    throw new Error("Foto warung/restoran belum dipilih.");
  }

  const { data, error } = await supabase
    .from("umkm_gerai")
    .update({ foto_url: cleanFoto })
    .eq("id", id)
    .eq("user_id", userId)
    .eq("is_seed", false)
    .select("*")
    .single();

  if (error || !data) {
    throw formatSupabaseError(
      error,
      "Gagal memperbarui foto toko. Pastikan Anda login dengan akun pemilik gerai ini."
    );
  }

  return mapUMKMRow(data);
}

export interface CreateUlasanInput {
  geraiId: string;
  userId: string;
  emailPengulas: string;
  namaPengulas: string;
  ratingBintang: number;
  isiUlasan: string;
}

export async function createUlasan(input: CreateUlasanInput): Promise<UlasanKuliner> {
  const today = new Date().toISOString().split("T")[0];

  const { data, error } = await supabase
    .from("ulasan_kuliner")
    .insert([
      {
        gerai_id: input.geraiId,
        user_id: input.userId,
        email_pengulas: input.emailPengulas,
        nama_pengulas: input.namaPengulas.trim() || input.emailPengulas.split("@")[0],
        rating_bintang: Math.max(1, Math.min(5, input.ratingBintang)),
        isi_ulasan: input.isiUlasan.trim(),
        tanggal_ulasan: today,
        thread_balasan: [],
      },
    ])
    .select("*")
    .single();

  if (error || !data) {
    throw formatSupabaseError(error, "Gagal mengirim ulasan ke Supabase.");
  }

  return mapUlasanRow(data);
}

export async function deleteUlasan(id: string): Promise<void> {
  const { error } = await supabase.from("ulasan_kuliner").delete().eq("id", id);

  if (error) {
    throw formatSupabaseError(error, "Gagal menghapus ulasan.");
  }
}

export interface ReplyUlasanInput {
  reviewId: string;
  pengirimEmail: string;
  pengirimNama: string;
  teksPesan: string;
  role?: "konsumen" | "pemilik_gerai";
}

export async function replyToUlasan(input: ReplyUlasanInput): Promise<UlasanKuliner> {
  const cleanReply = input.teksPesan.trim();
  if (!cleanReply) {
    throw new Error("Teks balasan tidak boleh kosong.");
  }

  const {
    data: { user: authUser },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !authUser) {
    throw new Error("Hanya pemilik toko yang dapat membalas ulasan.");
  }

  const { data: existing, error: fetchError } = await supabase
    .from("ulasan_kuliner")
    .select("gerai_id, thread_balasan")
    .eq("id", input.reviewId)
    .single();

  if (fetchError || !existing) {
    throw formatSupabaseError(fetchError, "Ulasan tidak ditemukan.");
  }

  const { data: ownedStore, error: ownerError } = await supabase
    .from("umkm_gerai")
    .select("id")
    .eq("id", existing.gerai_id)
    .eq("user_id", authUser.id)
    .eq("is_seed", false)
    .maybeSingle();

  if (ownerError || !ownedStore) {
    throw new Error("Hanya pemilik toko yang dapat membalas ulasan.");
  }

  const currentThread: PesanThread[] = Array.isArray(existing.thread_balasan)
    ? existing.thread_balasan
    : [];

  const newReply: PesanThread = {
    id: `reply-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    pengirimEmail: input.pengirimEmail,
    pengirimNama: input.pengirimNama,
    role: "pemilik_gerai",
    teksPesan: cleanReply,
    waktuKirim: new Date().toLocaleString("id-ID", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }),
  };

  const { data, error } = await supabase
    .from("ulasan_kuliner")
    .update({ thread_balasan: [...currentThread, newReply] })
    .eq("id", input.reviewId)
    .select("*")
    .maybeSingle();

  if (error) {
    throw formatSupabaseError(error, "Gagal mengirim balasan ulasan.");
  }

  if (!data) {
    throw new Error(
      "Gagal mengirim balasan ulasan. Pastikan Anda login dengan akun pemilik gerai ini."
    );
  }

  return mapUlasanRow(data);
}

export async function addMenuToUMKM(
  geraiId: string,
  userId: string,
  menu: CreateMenuInput
): Promise<MenuPopulerItem> {
  const { data, error } = await supabase
    .from("menu_populer")
    .insert([
      {
        gerai_id: geraiId,
        user_id: userId,
        nama: menu.nama.trim(),
        deskripsi: menu.deskripsi.trim() || "Menu pilihan dari gerai UMKM.",
        harga: Number(menu.harga) || 15000,
        is_favorit: Boolean(menu.isFavorit),
      },
    ])
    .select("*")
    .single();

  if (error || !data) {
    throw formatSupabaseError(error, "Gagal menambahkan menu ke toko Anda.");
  }

  return mapMenuRow(data);
}

export interface UpdateMenuInput {
  nama: string;
  deskripsi: string;
  harga: number;
  isFavorit?: boolean;
}

export async function updateMenuInUMKM(
  menuId: string,
  menu: UpdateMenuInput
): Promise<MenuPopulerItem> {
  const payload: Record<string, any> = {
    nama: menu.nama.trim(),
    deskripsi: menu.deskripsi.trim() || "Menu pilihan dari gerai UMKM.",
    harga: Number(menu.harga) || 15000,
  };
  if (menu.isFavorit !== undefined) {
    payload.is_favorit = Boolean(menu.isFavorit);
  }

  const { data, error } = await supabase
    .from("menu_populer")
    .update(payload)
    .eq("id", menuId)
    .select("*")
    .single();

  if (error || !data) {
    throw formatSupabaseError(error, "Gagal memperbarui menu pada toko Anda.");
  }

  return mapMenuRow(data);
}

export async function deleteMenuFromUMKM(menuId: string): Promise<void> {
  const { error } = await supabase.from("menu_populer").delete().eq("id", menuId);

  if (error) {
    throw formatSupabaseError(error, "Gagal menghapus menu.");
  }
}

function isMissingSchemaError(error: any): boolean {
  const code = String(error?.code || "");
  const msg = String(error?.message || "").toLowerCase();
  return (
    code === "42P01" ||
    code === "42703" ||
    code === "PGRST204" ||
    code === "PGRST205" ||
    msg.includes("does not exist") ||
    msg.includes("could not find the table") ||
    msg.includes("could not find the function")
  );
}

/**
 * Updates store open/closed status (BUKA / TUTUP) for the authenticated store owner.
 */
export async function updateUMKMOpenStatus(
  id: string,
  userId: string,
  isBuka: boolean
): Promise<UMKMKulinerData> {
  const { data, error } = await supabase
    .from("umkm_gerai")
    .update({ is_buka: isBuka })
    .eq("id", id)
    .eq("user_id", userId)
    .eq("is_seed", false)
    .select("*")
    .single();

  if (error || !data) {
    if (isMissingSchemaError(error)) {
      throw new Error(
        "Kolom status buka/tutup belum tersedia di Supabase. Jalankan skrip 001_create_tables_and_rls.sql terlebih dahulu."
      );
    }
    throw formatSupabaseError(
      error,
      "Gagal mengubah status buka/tutup gerai. Pastikan Anda pemilik gerai ini."
    );
  }

  return mapUMKMRow(data);
}

/**
 * Returns list of gerai IDs followed by the logged-in user.
 */
export async function getFollowedGeraiIds(userId: string): Promise<string[]> {
  if (!userId) return [];
  const { data, error } = await supabase
    .from("umkm_followers")
    .select("gerai_id")
    .eq("user_id", userId);

  if (error) {
    if (isMissingSchemaError(error)) return [];
    throw formatSupabaseError(error, "Gagal memuat daftar gerai yang diikuti.");
  }

  return (data || []).map((row: any) => String(row.gerai_id));
}

export async function isFollowingGerai(geraiId: string, userId: string): Promise<boolean> {
  if (!geraiId || !userId) return false;
  const { data, error } = await supabase
    .from("umkm_followers")
    .select("id")
    .eq("gerai_id", geraiId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    if (isMissingSchemaError(error)) return false;
    return false;
  }

  return Boolean(data?.id);
}

export async function getFollowerCountByGerai(geraiId: string): Promise<number> {
  if (!geraiId) return 0;
  const { count, error } = await supabase
    .from("umkm_followers")
    .select("id", { count: "exact", head: true })
    .eq("gerai_id", geraiId);

  if (error) {
    if (isMissingSchemaError(error)) return 0;
    return 0;
  }

  return count ?? 0;
}

export async function followGerai(geraiId: string, userId: string): Promise<void> {
  const { error } = await supabase.from("umkm_followers").upsert(
    [
      {
        gerai_id: geraiId,
        user_id: userId,
      },
    ],
    { onConflict: "gerai_id,user_id" }
  );

  if (error) {
    if (isMissingSchemaError(error)) {
      throw new Error(
        "Tabel umkm_followers belum ada di Supabase. Jalankan skrip 001_create_tables_and_rls.sql terlebih dahulu."
      );
    }
    throw formatSupabaseError(error, "Gagal mengikuti gerai.");
  }
}

export async function unfollowGerai(geraiId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from("umkm_followers")
    .delete()
    .eq("gerai_id", geraiId)
    .eq("user_id", userId);

  if (error) {
    if (isMissingSchemaError(error)) return;
    throw formatSupabaseError(error, "Gagal berhenti mengikuti gerai.");
  }
}

export async function saveUserPushToken(
  userId: string,
  role: "pengguna" | "pemilik_umkm",
  expoPushToken: string,
  platform: string
): Promise<void> {
  const cleanToken = expoPushToken.trim();
  if (!userId || !cleanToken) return;

  const { error } = await supabase.from("user_push_tokens").upsert(
    [
      {
        user_id: userId,
        role,
        expo_push_token: cleanToken,
        platform,
        updated_at: new Date().toISOString(),
      },
    ],
    { onConflict: "user_id" }
  );

  if (error) {
    if (isMissingSchemaError(error)) {
      throw new Error(
        "Tabel user_push_tokens belum ada di Supabase. Jalankan skrip 001_create_tables_and_rls.sql terlebih dahulu."
      );
    }
    throw formatSupabaseError(error, "Gagal menyimpan Expo Push Token ke Supabase.");
  }
}

export async function getSavedUserPushToken(userId: string): Promise<string | null> {
  if (!userId) return null;
  const { data, error } = await supabase
    .from("user_push_tokens")
    .select("expo_push_token")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    if (isMissingSchemaError(error)) return null;
    return null;
  }

  return data?.expo_push_token || null;
}

/**
 * Fetches Expo Push Tokens of followers for a store via secure RPC (owner-only).
 */
export async function getFollowerPushTokens(geraiId: string): Promise<string[]> {
  if (!geraiId) return [];
  const { data, error } = await supabase.rpc("get_follower_push_tokens", {
    p_gerai_id: geraiId,
  });

  if (error) {
    if (isMissingSchemaError(error)) return [];
    console.warn("Gagal mengambil token pengikut:", error.message);
    return [];
  }

  if (!Array.isArray(data)) return [];
  return data
    .map((row: any) => String(row.expo_push_token || "").trim())
    .filter((token: string) => token.length > 0);
}

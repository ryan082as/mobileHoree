import { MenuPopulerItem } from "@/types/umkm";

export const TARGET_MENUS_PER_GERAI = 123_456_789;
const STARTER_DB_MENU_BASELINE = 9;

interface AxisOption {
  label: string;
  delta: number;
  favorit?: boolean;
}

interface StoreCatalogBlueprint {
  bases: AxisOption[];
  styles: AxisOption[];
  sizes: AxisOption[];
  modifiers: AxisOption[];
  extras: AxisOption[];
  accompaniments: AxisOption[];
  servings: AxisOption[];
}

const KONTAINER_CAFE_BLUEPRINT: StoreCatalogBlueprint = {
  bases: [
    { label: "Kopi Susu Aren", delta: 16000, favorit: true },
    { label: "Caffe Latte", delta: 19000, favorit: true },
    { label: "Cappuccino", delta: 19000 },
    { label: "Americano", delta: 14000 },
    { label: "Caramel Macchiato", delta: 21000, favorit: true },
    { label: "Hazelnut Latte", delta: 21000 },
    { label: "Vanilla Latte", delta: 20000 },
    { label: "Butterscotch Latte", delta: 22000, favorit: true },
    { label: "Salted Caramel Kopi", delta: 21000 },
    { label: "Kopi Pandan", delta: 19000 },
    { label: "Kopi Mocha", delta: 20000 },
    { label: "Cold Brew", delta: 18000 },
    { label: "Matcha Latte", delta: 20000, favorit: true },
    { label: "Hojicha Latte", delta: 21000 },
    { label: "Cokelat Klasik", delta: 17000 },
    { label: "Dark Chocolate", delta: 19000 },
    { label: "Red Velvet Milk", delta: 19000 },
    { label: "Taro Latte", delta: 18000 },
    { label: "Thai Tea", delta: 15000 },
    { label: "Green Tea Susu", delta: 16000 },
    { label: "Lychee Tea", delta: 14000 },
    { label: "Peach Tea", delta: 15000 },
    { label: "Lemon Tea", delta: 13000 },
    { label: "Strawberry Milk", delta: 18000 },
    { label: "Mango Yakult", delta: 17000 },
    { label: "Avocado Coffee", delta: 23000, favorit: true },
    { label: "Kopi Tubruk Susu", delta: 14000 },
    { label: "Espresso Tonic", delta: 19000 },
    { label: "Choco Hazelnut", delta: 20000 },
  ],
  styles: [
    { label: "House Blend", delta: 0 },
    { label: "Arabika Gayo", delta: 2000 },
    { label: "Arabika Ijen", delta: 2000 },
    { label: "Arabika Flores", delta: 2500 },
    { label: "Arabika Kintamani", delta: 2500 },
    { label: "Arabika Toraja", delta: 2500 },
    { label: "Robusta Dampit", delta: 1000 },
    { label: "Susu Segar", delta: 1000 },
    { label: "Oatmilk", delta: 4000 },
    { label: "Susu Almond", delta: 4500 },
    { label: "Susu Rendah Lemak", delta: 1500 },
    { label: "Susu Kedelai", delta: 2000 },
    { label: "Creamy Milk", delta: 1500 },
    { label: "Klasik", delta: 0 },
    { label: "Signature", delta: 2000 },
    { label: "Extra Creamy", delta: 2000 },
    { label: "Bold", delta: 1500 },
    { label: "Smooth", delta: 1000 },
    { label: "Light", delta: 0 },
  ],
  sizes: [
    { label: "Dingin Reguler", delta: 0 },
    { label: "Dingin Large", delta: 3000 },
    { label: "Dingin Jumbo", delta: 5000 },
    { label: "Panas Reguler", delta: 0 },
    { label: "Panas Large", delta: 2500 },
    { label: "Hangat Reguler", delta: 0 },
    { label: "Less Ice Reguler", delta: 0 },
    { label: "Less Ice Large", delta: 3000 },
    { label: "Extra Ice Large", delta: 2500 },
    { label: "Botol 250ml", delta: 2000 },
    { label: "Botol 500ml", delta: 9000 },
    { label: "Botol 1 Liter", delta: 22000 },
    { label: "Gelas Tall", delta: 2000 },
  ],
  modifiers: [
    { label: "Gula normal", delta: 0 },
    { label: "Less sugar", delta: 0 },
    { label: "Tanpa gula", delta: 0 },
    { label: "Manis gula aren", delta: 1000 },
    { label: "Manis gula jawa", delta: 1000 },
    { label: "Tambahan madu murni", delta: 2500 },
    { label: "Aroma sirup vanila", delta: 1500 },
    { label: "Aroma sirup karamel", delta: 1500 },
    { label: "Aroma sirup hazelnut", delta: 2000 },
    { label: "Aroma pandan wangi", delta: 1500 },
    { label: "Aroma kayu manis", delta: 1000 },
    { label: "Seduhan double shot", delta: 3000 },
    { label: "Seduhan single shot", delta: 0 },
    { label: "Tingkat es sedang", delta: 0 },
    { label: "Tingkat es sedikit", delta: 0 },
    { label: "Tekstur foam lembut", delta: 500 },
    { label: "Rasa seimbang", delta: 0 },
  ],
  extras: [
    { label: "tanpa topping", delta: 0 },
    { label: "topping cincau hitam", delta: 2000 },
    { label: "topping boba gula aren", delta: 3000 },
    { label: "topping cheese foam", delta: 3500 },
    { label: "topping sea salt cream", delta: 3500 },
    { label: "topping whipped cream", delta: 2500 },
    { label: "topping jelly kopi", delta: 2500 },
    { label: "topping puding susu", delta: 3000 },
    { label: "topping remah oreo", delta: 2500 },
    { label: "topping remah biscoff", delta: 3500 },
    { label: "topping es krim vanila", delta: 4000 },
    { label: "topping es krim cokelat", delta: 4000 },
    { label: "taburan choco chips", delta: 2000 },
    { label: "taburan kacang almond", delta: 3000 },
    { label: "taburan bubuk cokelat", delta: 1500 },
    { label: "topping nata de coco", delta: 2000 },
    { label: "topping potongan leci", delta: 2500 },
    { label: "topping saus karamel", delta: 2000 },
    { label: "extra espresso shot", delta: 3500 },
  ],
  accompaniments: [
    { label: "porsi minuman saja", delta: 0 },
    { label: "plus croissant mini", delta: 7000 },
    { label: "plus roti bakar keju", delta: 8000 },
    { label: "plus donat gula halus", delta: 5000 },
    { label: "plus kentang goreng mini", delta: 7000 },
    { label: "plus pisang goreng krispi", delta: 7000 },
    { label: "plus brownies potong", delta: 6500 },
    { label: "plus cookies choco chip", delta: 6000 },
    { label: "plus tahu lada garam mini", delta: 7000 },
    { label: "plus cireng bumbu rujak", delta: 6000 },
    { label: "plus pastel ayam", delta: 5500 },
  ],
  servings: [
    { label: "sajian dine-in", delta: 0 },
    { label: "cup takeaway", delta: 0 },
    { label: "paket nugas", delta: 0 },
    { label: "paket pagi", delta: 0 },
    { label: "paket sore", delta: 0 },
    { label: "paket hemat mahasiswa", delta: 0 },
    { label: "kemasan terpisah es", delta: 0 },
  ],
};

const ALMEERA_WARTEG_BLUEPRINT: StoreCatalogBlueprint = {
  bases: [
    { label: "Nasi Ayam Lengkuas", delta: 15000, favorit: true },
    { label: "Nasi Ayam Bakar Kecap", delta: 16000, favorit: true },
    { label: "Nasi Ayam Geprek", delta: 14000, favorit: true },
    { label: "Nasi Ayam Balado", delta: 15000 },
    { label: "Nasi Ayam Semur", delta: 15000 },
    { label: "Nasi Ayam Rica", delta: 16000 },
    { label: "Nasi Cumi Hitam", delta: 18000, favorit: true },
    { label: "Nasi Tongkol Suwir", delta: 13000, favorit: true },
    { label: "Nasi Lele Goreng", delta: 14000 },
    { label: "Nasi Ikan Kembung", delta: 15000 },
    { label: "Nasi Bandeng Presto", delta: 15000 },
    { label: "Nasi Empal Daging", delta: 20000, favorit: true },
    { label: "Nasi Rendang Sapi", delta: 21000 },
    { label: "Nasi Rawon Daging", delta: 19000 },
    { label: "Nasi Kikil Pedas", delta: 16000 },
    { label: "Nasi Usus Krispi", delta: 12000 },
    { label: "Nasi Ati Ampela", delta: 13000 },
    { label: "Nasi Telur Dadar", delta: 10000 },
    { label: "Nasi Telur Balado", delta: 11000 },
    { label: "Nasi Telur Kecap", delta: 11000 },
    { label: "Nasi Udang Balado", delta: 18000 },
    { label: "Nasi Paru Goreng", delta: 19000 },
    { label: "Nasi Orek Tempe", delta: 9000 },
    { label: "Nasi Tahu Tempe Penyet", delta: 10000 },
    { label: "Nasi Pecel Sayur", delta: 11000 },
    { label: "Nasi Campur Warteg", delta: 14000 },
    { label: "Nasi Soto Ayam", delta: 14000 },
    { label: "Nasi Sayur Lodeh", delta: 10000 },
    { label: "Nasi Gudeg Jawa", delta: 15000 },
  ],
  styles: [
    { label: "Sambal Terasi", delta: 0 },
    { label: "Sambal Bawang", delta: 0 },
    { label: "Sambal Ijo", delta: 1000 },
    { label: "Sambal Tomat", delta: 0 },
    { label: "Sambal Korek", delta: 500 },
    { label: "Sambal Matah", delta: 1500 },
    { label: "Sambal Bajak", delta: 500 },
    { label: "Sambal Kecap", delta: 0 },
    { label: "Bumbu Kuning", delta: 500 },
    { label: "Bumbu Rujak", delta: 1000 },
    { label: "Bumbu Bali", delta: 1000 },
    { label: "Bumbu Bacem", delta: 500 },
    { label: "Bumbu Kemangi", delta: 1000 },
    { label: "Bumbu Serundeng", delta: 1000 },
    { label: "Bumbu Mentega", delta: 1500 },
    { label: "Bumbu Lada Hitam", delta: 1500 },
    { label: "Bumbu Asam Manis", delta: 1000 },
    { label: "Bumbu Kalasan", delta: 1000 },
    { label: "Original", delta: 0 },
  ],
  sizes: [
    { label: "Porsi Reguler", delta: 0 },
    { label: "Porsi Jumbo", delta: 3000 },
    { label: "Porsi Hemat", delta: -1000 },
    { label: "Nasi Setengah", delta: -1000 },
    { label: "Nasi Tambah", delta: 2500 },
    { label: "Nasi Uduk", delta: 1500 },
    { label: "Nasi Merah", delta: 2000 },
    { label: "Nasi Kuning", delta: 1500 },
    { label: "Paket Kenyang", delta: 3500 },
    { label: "Paket Komplit", delta: 4000 },
    { label: "Porsi Mahasiswa", delta: 0 },
    { label: "Porsi Lauk Dobel", delta: 6000 },
    { label: "Tanpa Nasi", delta: -2000 },
  ],
  modifiers: [
    { label: "Tidak pedas", delta: 0 },
    { label: "Pedas ringan", delta: 0 },
    { label: "Pedas sedang", delta: 0 },
    { label: "Pedas mantap", delta: 0 },
    { label: "Extra sambal terpisah", delta: 1000 },
    { label: "Kuah sayur dipisah", delta: 0 },
    { label: "Kuah siram langsung", delta: 0 },
    { label: "Dengan lalapan timun & kol", delta: 0 },
    { label: "Dengan lalapan kemangi", delta: 500 },
    { label: "Taburan bawang goreng", delta: 0 },
    { label: "Taburan serundeng kelapa", delta: 500 },
    { label: "Tambahan kecap manis", delta: 0 },
    { label: "Tanpa kol", delta: 0 },
    { label: "Tanpa daun bawang", delta: 0 },
    { label: "Hangat baru matang", delta: 0 },
    { label: "Bumbu meresap", delta: 0 },
    { label: "Rasa gurih rumahan", delta: 0 },
  ],
  extras: [
    { label: "sayur tumis kangkung", delta: 2000 },
    { label: "sayur sop wortel kentang", delta: 2000 },
    { label: "sayur asem segar", delta: 2000 },
    { label: "sayur capcay kuah", delta: 2500 },
    { label: "sayur tumis buncis", delta: 2000 },
    { label: "sayur tumis toge tahu", delta: 2000 },
    { label: "sayur bayam bening", delta: 2000 },
    { label: "sayur lodeh terong", delta: 2000 },
    { label: "sayur daun singkong", delta: 2000 },
    { label: "sayur labu siam", delta: 2000 },
    { label: "sayur tumis pare", delta: 2000 },
    { label: "sayur nangka muda", delta: 2500 },
    { label: "bihun goreng kecap", delta: 2000 },
    { label: "mi goreng jawa", delta: 2000 },
    { label: "kentang mustofa", delta: 2500 },
    { label: "kering tempe kacang", delta: 2000 },
    { label: "sambal goreng kentang", delta: 2500 },
    { label: "orak-arik buncis telur", delta: 2500 },
    { label: "tanpa sayur tambahan", delta: 0 },
  ],
  accompaniments: [
    { label: "tanpa pendamping", delta: 0 },
    { label: "plus tempe mendoan", delta: 2000 },
    { label: "plus tahu goreng", delta: 2000 },
    { label: "plus perkedel kentang", delta: 3000 },
    { label: "plus bakwan jagung", delta: 2500 },
    { label: "plus kerupuk putih", delta: 1500 },
    { label: "plus peyek kacang", delta: 2500 },
    { label: "plus telur asin", delta: 4500 },
    { label: "plus es teh manis", delta: 3500 },
    { label: "plus teh hangat", delta: 3000 },
    { label: "plus es jeruk", delta: 5000 },
  ],
  servings: [
    { label: "makan di tempat", delta: 0 },
    { label: "bungkus kertas nasi", delta: 0 },
    { label: "kotak makan", delta: 1000 },
    { label: "paket sarapan", delta: 0 },
    { label: "paket makan siang", delta: 0 },
    { label: "paket makan malam", delta: 0 },
    { label: "lauk dipisah", delta: 0 },
  ],
};

const BAKSO_CAK_CULL_BLUEPRINT: StoreCatalogBlueprint = {
  bases: [
    { label: "Bakso Campur Spesial", delta: 19000, favorit: true },
    { label: "Bakso Tetelan Mercon", delta: 24000, favorit: true },
    { label: "Bakso Urat Jumbo", delta: 21000, favorit: true },
    { label: "Bakso Halus Polos", delta: 15000 },
    { label: "Bakso Keju Lumer", delta: 21000, favorit: true },
    { label: "Bakso Mercon Cabai", delta: 22000, favorit: true },
    { label: "Bakso Telur Puyuh", delta: 18000 },
    { label: "Bakso Telur Ayam", delta: 21000 },
    { label: "Bakso Beranak Mini", delta: 26000 },
    { label: "Bakso Iga Sapi", delta: 28000, favorit: true },
    { label: "Bakso Cincang Daging", delta: 20000 },
    { label: "Bakso Jamur Kuping", delta: 18000 },
    { label: "Bakso Bakar Kecap", delta: 17000 },
    { label: "Bakso Bakar Pedas", delta: 18000 },
    { label: "Bakso Kikil Sapi", delta: 22000 },
    { label: "Bakso Sumsum Tulang", delta: 27000 },
    { label: "Bakso Mozarella", delta: 23000 },
    { label: "Bakso Aci Malang", delta: 15000 },
    { label: "Bakso Tahu Komplit", delta: 16000 },
    { label: "Bakso Siomay Komplit", delta: 16000 },
    { label: "Bakso Gorengan Komplit", delta: 16000 },
    { label: "Bakso Mie Kuning", delta: 17000 },
    { label: "Bakso Bihun Putih", delta: 17000 },
    { label: "Bakso Soun Segar", delta: 17000 },
    { label: "Bakso Pentol Kecil", delta: 14000 },
    { label: "Bakso Urat Kasar", delta: 19000 },
    { label: "Bakso Daging Sapi Asli", delta: 18000 },
    { label: "Bakso Kuah Rawon", delta: 23000 },
    { label: "Bakso Ceker Lunak", delta: 20000 },
  ],
  styles: [
    { label: "Kuah Kaldu Sapi", delta: 0 },
    { label: "Kuah Sumsum Gurih", delta: 2000 },
    { label: "Kuah Pedas Mercon", delta: 2000 },
    { label: "Kuah Taichan Segar", delta: 1500 },
    { label: "Kuah Bening Asli", delta: 0 },
    { label: "Kuah Bawang Putih", delta: 1000 },
    { label: "Kuah Tetelan", delta: 3000 },
    { label: "Kuah Iga", delta: 4000 },
    { label: "Kuah Seblak Pedas", delta: 2000 },
    { label: "Kuah Asam Pedas", delta: 1500 },
    { label: "Kuah Rempah Malang", delta: 1000 },
    { label: "Kuah Sapi Pekat", delta: 1500 },
    { label: "Kuah Gurih Ringan", delta: 0 },
    { label: "Yamin Manis", delta: 1000 },
    { label: "Yamin Asin", delta: 1000 },
    { label: "Kuah Sambal Ijo", delta: 1500 },
    { label: "Kuah Lada Hitam", delta: 1500 },
    { label: "Kuah Kaldu Tulang", delta: 2000 },
    { label: "Original Cak Cull", delta: 0 },
  ],
  sizes: [
    { label: "Porsi Reguler", delta: 0 },
    { label: "Porsi Jumbo", delta: 4000 },
    { label: "Porsi Hemat", delta: -2000 },
    { label: "Porsi Komplit", delta: 3000 },
    { label: "Porsi Extra Pentol", delta: 4500 },
    { label: "Porsi Double Urat", delta: 5500 },
    { label: "Porsi Tanpa Mie", delta: 0 },
    { label: "Porsi Mie + Bihun", delta: 1000 },
    { label: "Porsi Berdua", delta: 12000 },
    { label: "Porsi Mahasiswa", delta: 0 },
    { label: "Porsi Kenyang", delta: 3500 },
    { label: "Porsi Mangkuk Besar", delta: 5000 },
    { label: "Porsi Ringan", delta: -1500 },
  ],
  modifiers: [
    { label: "Tidak pedas", delta: 0 },
    { label: "Pedas level 1", delta: 0 },
    { label: "Pedas level 2", delta: 0 },
    { label: "Pedas level 3", delta: 500 },
    { label: "Extra sambal rawit", delta: 1000 },
    { label: "Banyak daun bawang & seledri", delta: 0 },
    { label: "Tanpa daun bawang", delta: 0 },
    { label: "Tanpa seledri", delta: 0 },
    { label: "Extra bawang goreng", delta: 500 },
    { label: "Tanpa bawang goreng", delta: 0 },
    { label: "Pakai saus & kecap manis", delta: 0 },
    { label: "Pakai jeruk nipis", delta: 500 },
    { label: "Pakai cuka tipis", delta: 0 },
    { label: "Tanpa saos merah", delta: 0 },
    { label: "Kuah panas terpisah", delta: 0 },
    { label: "Kuah banyak", delta: 0 },
    { label: "Racikan standar warung", delta: 0 },
  ],
  extras: [
    { label: "tambahan tahu putih", delta: 1500 },
    { label: "tambahan tahu coklat", delta: 1500 },
    { label: "tambahan tahu bakso", delta: 2500 },
    { label: "tambahan siomay basah", delta: 2000 },
    { label: "tambahan pangsit basah", delta: 2000 },
    { label: "tambahan pangsit goreng mekar", delta: 2000 },
    { label: "tambahan bakso goreng bulat", delta: 2500 },
    { label: "tambahan gorengan panjang", delta: 2000 },
    { label: "tambahan paru goreng tipis", delta: 4000 },
    { label: "tambahan tetelan lembut", delta: 4000 },
    { label: "tambahan kikil rebus", delta: 3500 },
    { label: "tambahan ceker empuk", delta: 3000 },
    { label: "tambahan gajih gurih", delta: 2000 },
    { label: "tambahan pentol halus 2 pcs", delta: 3000 },
    { label: "tambahan pentol puyuh", delta: 3000 },
    { label: "tambahan mie kuning ekstra", delta: 1500 },
    { label: "tambahan sayur sawi hijau", delta: 1000 },
    { label: "tambahan kubis rebus", delta: 1000 },
    { label: "tanpa tambahan isian", delta: 0 },
  ],
  accompaniments: [
    { label: "tanpa pendamping", delta: 0 },
    { label: "plus lontong potong", delta: 3500 },
    { label: "plus nasi putih", delta: 4000 },
    { label: "plus pangsit goreng 3 pcs", delta: 5000 },
    { label: "plus kerupuk puli", delta: 2000 },
    { label: "plus kerupuk bawang", delta: 2000 },
    { label: "plus es jeruk peras", delta: 6000 },
    { label: "plus es teh manis", delta: 4000 },
    { label: "plus teh tawar hangat", delta: 2500 },
    { label: "plus es degan gelas", delta: 7000 },
    { label: "plus air mineral dingin", delta: 4000 },
  ],
  servings: [
    { label: "mangkuk hangat dine-in", delta: 0 },
    { label: "bungkus kuah terpisah", delta: 0 },
    { label: "mangkuk kertas takeaway", delta: 1000 },
    { label: "paket makan siang", delta: 0 },
    { label: "paket hujan sore", delta: 0 },
    { label: "paket makan malam", delta: 0 },
    { label: "siap santap", delta: 0 },
  ],
};

const STORE_BLUEPRINTS: Record<string, StoreCatalogBlueprint> = {
  "11111111-1111-4111-8111-111111111101": KONTAINER_CAFE_BLUEPRINT,
  "11111111-1111-4111-8111-111111111102": ALMEERA_WARTEG_BLUEPRINT,
  "11111111-1111-4111-8111-111111111103": BAKSO_CAK_CULL_BLUEPRINT,
};

function getBlueprint(geraiId: string): StoreCatalogBlueprint {
  return STORE_BLUEPRINTS[geraiId] || KONTAINER_CAFE_BLUEPRINT;
}

function getAxes(bp: StoreCatalogBlueprint): AxisOption[][] {
  return [
    bp.bases,
    bp.styles,
    bp.sizes,
    bp.modifiers,
    bp.extras,
    bp.accompaniments,
    bp.servings,
  ];
}

function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x;
}

function findCoprimeMultiplier(space: bigint): bigint {
  let candidate = 5_000_011n;
  while (gcdBigInt(candidate, space) !== 1n) {
    candidate += 2n;
  }
  return candidate;
}

function buildMenuFromCoords(
  geraiId: string,
  virtualIndex: number,
  coords: number[],
  axes: AxisOption[][]
): MenuPopulerItem {
  const [bIdx, stIdx, szIdx, mIdx, eIdx, aIdx, svIdx] = coords;
  const base = axes[0][bIdx];
  const style = axes[1][stIdx];
  const size = axes[2][szIdx];
  const modifier = axes[3][mIdx];
  const extra = axes[4][eIdx];
  const accompaniment = axes[5][aIdx];
  const serving = axes[6][svIdx];

  const rawHarga =
    base.delta +
    style.delta +
    size.delta +
    modifier.delta +
    extra.delta +
    accompaniment.delta +
    serving.delta;
  const harga = Math.max(5000, Math.round(rawHarga / 500) * 500);

  return {
    id: `vmenu-${geraiId.slice(-4)}-${virtualIndex}`,
    nama: `${base.label} ${style.label} ${size.label}`,
    deskripsi: `${modifier.label}, ${extra.label}, ${accompaniment.label} (${serving.label}).`,
    harga,
    isFavorit: Boolean(base.favorit && stIdx % 3 === 0 && szIdx % 2 === 0),
    isVirtual: true,
  };
}

/**
 * Computes total virtual menus needed so each store presents 123,456,789 menus by default,
 * while incrementing cleanly when the owner adds new real menus beyond the starter 9.
 */
export function getVirtualExtraMenuCount(dbTotalCount: number): number {
  const baseline = Math.min(dbTotalCount, STARTER_DB_MENU_BASELINE);
  return Math.max(0, TARGET_MENUS_PER_GERAI - baseline);
}

/**
 * Deterministically generates a unique, natural menu item for any virtual index in O(1).
 */
export function generateVirtualMenuItem(
  geraiId: string,
  virtualIndex: number
): MenuPopulerItem {
  const bp = getBlueprint(geraiId);
  const axes = getAxes(bp);
  const lengths = axes.map((a) => BigInt(a.length));
  const totalSpace = lengths.reduce((acc, len) => acc * len, 1n);
  const mult = findCoprimeMultiplier(totalSpace);

  const permuted = (BigInt(virtualIndex) * mult + 104_729n) % totalSpace;
  const coords = new Array<number>(axes.length);
  let rem = permuted;
  for (let i = axes.length - 1; i >= 0; i--) {
    const len = lengths[i];
    coords[i] = Number(rem % len);
    rem = rem / len;
  }

  return buildMenuFromCoords(geraiId, virtualIndex, coords, axes);
}

/**
 * Exact combinatorial search across the virtual menu space in O(axes * 2^tokens).
 * Returns exact match count (capped at maxVirtualCount) and a paginated slice in < 2ms.
 */
export function searchVirtualMenus(
  geraiId: string,
  rawQuery: string,
  offset: number,
  limit: number,
  maxVirtualCount: number
): { items: MenuPopulerItem[]; totalMatches: number } {
  const tokens = rawQuery
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 4);

  if (tokens.length === 0 || maxVirtualCount <= 0) {
    return { items: [], totalMatches: 0 };
  }

  const bp = getBlueprint(geraiId);
  const axes = getAxes(bp);
  const axisCount = axes.length;
  const fullMask = (1 << tokens.length) - 1;

  // Precompute token match bitmask for every option on every axis
  const optionMasks: number[][] = axes.map((axis) =>
    axis.map((opt) => {
      const lower = opt.label.toLowerCase();
      let mask = 0;
      for (let t = 0; t < tokens.length; t++) {
        if (lower.includes(tokens[t])) {
          mask |= 1 << t;
        }
      }
      return mask;
    })
  );

  // dp[i][mask] = number of combinations from axes i..axisCount-1 given `mask` already matched
  const dp: bigint[][] = Array.from({ length: axisCount + 1 }, () =>
    new Array<bigint>(fullMask + 1).fill(0n)
  );
  dp[axisCount][fullMask] = 1n;

  for (let i = axisCount - 1; i >= 0; i--) {
    const masksForAxis = optionMasks[i];
    for (let currentMask = 0; currentMask <= fullMask; currentMask++) {
      let sum = 0n;
      for (let optIdx = 0; optIdx < masksForAxis.length; optIdx++) {
        sum += dp[i + 1][currentMask | masksForAxis[optIdx]];
      }
      dp[i][currentMask] = sum;
    }
  }

  const rawTotalMatches = dp[0][0];
  if (rawTotalMatches === 0n) {
    return { items: [], totalMatches: 0 };
  }

  const cappedTotal =
    rawTotalMatches > BigInt(maxVirtualCount) ? maxVirtualCount : Number(rawTotalMatches);

  if (limit <= 0 || offset >= cappedTotal) {
    return { items: [], totalMatches: cappedTotal };
  }

  const countToReturn = Math.min(limit, cappedTotal - offset);
  const items: MenuPopulerItem[] = [];
  const searchMult = rawTotalMatches > 1n ? findCoprimeMultiplier(rawTotalMatches) : 1n;

  for (let k = 0; k < countToReturn; k++) {
    let rank =
      rawTotalMatches > 1n
        ? (BigInt(offset + k) * searchMult + 17n) % rawTotalMatches
        : 0n;
    let currentMask = 0;
    const coords = new Array<number>(axisCount).fill(0);

    for (let i = 0; i < axisCount; i++) {
      const masksForAxis = optionMasks[i];
      for (let optIdx = 0; optIdx < masksForAxis.length; optIdx++) {
        const ways = dp[i + 1][currentMask | masksForAxis[optIdx]];
        if (rank < ways) {
          coords[i] = optIdx;
          currentMask |= masksForAxis[optIdx];
          break;
        }
        rank -= ways;
      }
    }

    items.push(buildMenuFromCoords(geraiId, offset + k, coords, axes));
  }

  return { items, totalMatches: cappedTotal };
}

export interface NepalProvince {
  id: string;
  name: string;
  nameNe: string;
  baseShippingFee: number;
  estimatedDays: string;
  districts: string[];
}

export const NEPAL_PROVINCES: NepalProvince[] = [
  {
    id: "bagmati",
    name: "Bagmati Province",
    nameNe: "बागमती प्रदेश",
    baseShippingFee: 100,
    estimatedDays: "1-2 business days",
    districts: [
      "Kathmandu",
      "Lalitpur",
      "Bhaktapur",
      "Kavrepalanchok",
      "Makwanpur",
      "Chitwan",
      "Dhading",
      "Nuwakot",
      "Rasuwa",
      "Sindhupalchok",
      "Dolakha",
      "Ramechhap",
      "Sindhuli",
    ],
  },
  {
    id: "gandaki",
    name: "Gandaki Province",
    nameNe: "गण्डकी प्रदेश",
    baseShippingFee: 150,
    estimatedDays: "2-4 business days",
    districts: [
      "Kaski",
      "Gorkha",
      "Lamjung",
      "Tanahun",
      "Syangja",
      "Nawalpur",
      "Baglung",
      "Parbat",
      "Myagdi",
      "Mustang",
      "Manang",
    ],
  },
  {
    id: "koshi",
    name: "Koshi Province",
    nameNe: "कोशी प्रदेश",
    baseShippingFee: 160,
    estimatedDays: "2-4 business days",
    districts: [
      "Morang",
      "Sunsari",
      "Jhapa",
      "Ilam",
      "Dhankuta",
      "Udayapur",
      "Bhojpur",
      "Khotang",
      "Okhaldhunga",
      "Panchthar",
      "Sankhuwasabha",
      "Solukhumbu",
      "Taplejung",
      "Terhathum",
    ],
  },
  {
    id: "madhesh",
    name: "Madhesh Province",
    nameNe: "मधेश प्रदेश",
    baseShippingFee: 150,
    estimatedDays: "2-4 business days",
    districts: [
      "Parsa",
      "Bara",
      "Rautahat",
      "Sarlahi",
      "Mahottari",
      "Dhanusha",
      "Siraha",
      "Saptari",
    ],
  },
  {
    id: "lumbini",
    name: "Lumbini Province",
    nameNe: "लुम्बिनी प्रदेश",
    baseShippingFee: 160,
    estimatedDays: "3-5 business days",
    districts: [
      "Rupandehi",
      "Kapilvastu",
      "Dang",
      "Banke",
      "Bardiya",
      "Palpa",
      "Gulmi",
      "Arghakhanchi",
      "Pyuthan",
      "Rolpa",
      "Rukum East",
      "Parasi",
    ],
  },
  {
    id: "karnali",
    name: "Karnali Province",
    nameNe: "कर्णाली प्रदेश",
    baseShippingFee: 220,
    estimatedDays: "4-7 business days",
    districts: [
      "Surkhet",
      "Dailekh",
      "Jajarkot",
      "Salyan",
      "Rukum West",
      "Kalikot",
      "Jumla",
      "Mugu",
      "Humla",
      "Dolpa",
    ],
  },
  {
    id: "sudurpashchim",
    name: "Sudurpashchim Province",
    nameNe: "सुदूरपश्चिम प्रदेश",
    baseShippingFee: 200,
    estimatedDays: "4-6 business days",
    districts: [
      "Kailali",
      "Kanchanpur",
      "Dadeldhura",
      "Doti",
      "Baitadi",
      "Darchula",
      "Bajhang",
      "Bajura",
      "Achham",
    ],
  },
];

export function getDistrictsByProvince(provinceName: string): string[] {
  const match = NEPAL_PROVINCES.find(
    (p) => p.name.toLowerCase() === provinceName.toLowerCase() || p.id === provinceName
  );
  return match ? match.districts : [];
}

export function calculateProvinceShippingFee(
  provinceName: string,
  subtotal: number,
  freeShippingThreshold = 5000,
  defaultFee = 150
): number {
  if (subtotal >= freeShippingThreshold) return 0;
  const match = NEPAL_PROVINCES.find(
    (p) => p.name.toLowerCase() === provinceName.toLowerCase() || p.id === provinceName
  );
  return match ? match.baseShippingFee : defaultFee;
}

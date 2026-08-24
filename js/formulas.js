// ---------------------------------------------------------
// Knitting Machine — ১০টি সূত্রের ডেটা ও হিসাব ফাংশন
// ---------------------------------------------------------

const FORMULAS = [

  {
    id: "gauge",
    no: 1,
    title: "মেশিন গেজ (Gauge)",
    meaning: "প্রতি ইঞ্চিতে সূঁচের সংখ্যা নির্দেশ করে।",
    plate: "G = N / W",
    inputs: [
      { key: "N", label: "সূঁচের সংখ্যা (N)", unit: "pcs" },
      { key: "W", label: "প্রস্থ (W)", unit: "inch" }
    ],
    compute: ({ N, W }) => (W === 0 ? null : N / W),
    resultLabel: "গেজ (G)",
    resultUnit: "Gauge",
    example: "১২০টি সূঁচ, প্রস্থ ৫ ইঞ্চি হলে → G = 120 / 5 = 24 Gauge",
    showDial: true
  },

  {
    id: "pitch",
    no: 2,
    title: "নিডল পিচ (Needle Pitch)",
    meaning: "পাশাপাশি দুটি নিডলের মধ্যকার দূরত্ব।",
    plate: "P = 1 / G",
    inputs: [
      { key: "G", label: "গেজ (G)", unit: "Gauge" }
    ],
    compute: ({ G }) => (G === 0 ? null : 1 / G),
    resultLabel: "পিচ (P)",
    resultUnit: "inch",
    resultDecimals: 4,
    example: "২৪ গেজ হলে → P = 1 / 24 = 0.0417 inch"
  },

  {
    id: "total-needles",
    no: 3,
    title: "মোট নিডলের সংখ্যা",
    meaning: "মেশিনের ব্যাস ও গেজ থেকে মোট নিডল বের করা হয়।",
    plate: "N = π × D × G",
    inputs: [
      { key: "D", label: "মেশিনের ব্যাস (D)", unit: "inch" },
      { key: "G", label: "গেজ (G)", unit: "Gauge" }
    ],
    compute: ({ D, G }) => Math.PI * D * G,
    resultLabel: "মোট নিডল (N)",
    resultUnit: "pcs",
    resultDecimals: 0,
    example: "ব্যাস ৩০ ইঞ্চি, গেজ ২৪ হলে → N ≈ 2262 নিডেল"
  },

  {
    id: "diameter",
    no: 4,
    title: "মেশিনের ব্যাস (Machine Diameter)",
    meaning: "মোট নিডল ও গেজ জানা থাকলে ব্যাস বের করা যায়।",
    plate: "D = N / (π × G)",
    inputs: [
      { key: "N", label: "মোট নিডল (N)", unit: "pcs" },
      { key: "G", label: "গেজ (G)", unit: "Gauge" }
    ],
    compute: ({ N, G }) => (G === 0 ? null : N / (Math.PI * G)),
    resultLabel: "ব্যাস (D)",
    resultUnit: "inch",
    example: "২২৬২ নিডল, ২৪ গেজ হলে → D ≈ 30 inch"
  },

  {
    id: "wpi",
    no: 5,
    title: "ওয়েলস প্রতি ইঞ্চি (WPI)",
    meaning: "প্রতি ইঞ্চিতে কতটি ওয়েলস আছে তা নির্দেশ করে।",
    plate: "WPI = Total Wales / Fabric Width",
    inputs: [
      { key: "wales", label: "মোট ওয়েলস", unit: "pcs" },
      { key: "width", label: "ফেব্রিক প্রস্থ", unit: "inch" }
    ],
    compute: ({ wales, width }) => (width === 0 ? null : wales / width),
    resultLabel: "WPI",
    resultUnit: "wales/in",
    example: "৩০ ইঞ্চিতে ৯০০ ওয়েলস হলে → WPI = 900 / 30 = 30"
  },

  {
    id: "cpi",
    no: 6,
    title: "কোর্স প্রতি ইঞ্চি (CPI)",
    meaning: "প্রতি ইঞ্চিতে কতটি কোর্স আছে তা নির্দেশ করে।",
    plate: "CPI = Total Courses / Fabric Length",
    inputs: [
      { key: "courses", label: "মোট কোর্স", unit: "pcs" },
      { key: "length", label: "ফেব্রিক দৈর্ঘ্য", unit: "inch" }
    ],
    compute: ({ courses, length }) => (length === 0 ? null : courses / length),
    resultLabel: "CPI",
    resultUnit: "courses/in",
    example: "১২ ইঞ্চিতে ৬০০ কোর্স হলে → CPI = 600 / 12 = 50"
  },

  {
    id: "stitch-density",
    no: 7,
    title: "স্টিচ ডেনসিটি (Stitch Density)",
    meaning: "প্রতি বর্গ ইঞ্চিতে মোট স্টিচের সংখ্যা।",
    plate: "Stitch Density = WPI × CPI",
    inputs: [
      { key: "wpi", label: "WPI", unit: "wales/in" },
      { key: "cpi", label: "CPI", unit: "courses/in" }
    ],
    compute: ({ wpi, cpi }) => wpi * cpi,
    resultLabel: "Stitch Density",
    resultUnit: "stitches/in²",
    resultDecimals: 0,
    example: "WPI = ৩০, CPI = ৫০ হলে → 30 × 50 = 1500 stitches/in²"
  },

  {
    id: "gsm",
    no: 8,
    title: "কাপড়ের GSM (Fabric GSM)",
    meaning: "প্রতি বর্গমিটার কাপড়ের ওজন (গ্রাম)।",
    plate: "GSM = Weight × 10,000 / Area (cm²)",
    inputs: [
      { key: "weight", label: "নমুনার ওজন", unit: "gram" },
      { key: "len", label: "নমুনার দৈর্ঘ্য", unit: "cm" },
      { key: "wid", label: "নমুনার প্রস্থ", unit: "cm" }
    ],
    compute: ({ weight, len, wid }) => {
      const area = len * wid;
      return area === 0 ? null : (weight * 10000) / area;
    },
    resultLabel: "GSM",
    resultUnit: "g/m²",
    example: "২০×২০ cm কাপড়ের ওজন ৭ গ্রাম হলে → Area = 400 cm², GSM = 7×10000/400 = 175"
  },

  {
    id: "fabric-area",
    no: 9,
    title: "কাপড়ের ক্ষেত্রফল (Fabric Area)",
    meaning: "কাপড়ের মোট ক্ষেত্রফল নির্ণয় করা হয়।",
    plate: "Area = Length × Width",
    inputs: [
      { key: "length", label: "দৈর্ঘ্য", unit: "m" },
      { key: "width", label: "প্রস্থ", unit: "m" }
    ],
    compute: ({ length, width }) => length * width,
    resultLabel: "ক্ষেত্রফল",
    resultUnit: "m²",
    example: "দৈর্ঘ্য ২ মিটার, প্রস্থ ১.৫ মিটার হলে → Area = 2 × 1.5 = 3 m²"
  },

  {
    id: "fabric-weight",
    no: 10,
    title: "কাপড়ের ওজন (Fabric Weight)",
    meaning: "GSM ও ক্ষেত্রফল জানা থাকলে কাপড়ের মোট ওজন বের করা যায়।",
    plate: "Weight = GSM × Area",
    inputs: [
      { key: "gsm", label: "GSM", unit: "g/m²" },
      { key: "area", label: "ক্ষেত্রফল", unit: "m²" }
    ],
    compute: ({ gsm, area }) => gsm * area,
    resultLabel: "ওজন",
    resultUnit: "gram",
    example: "GSM = ১৮০, ক্ষেত্রফল = ৫ m² হলে → Weight = 180 × 5 = 900 gram"
  }

];
